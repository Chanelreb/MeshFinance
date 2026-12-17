/* ============================================================================
 * Mesh Finance — Maximum Home Purchase Price calculation engine
 * ----------------------------------------------------------------------------
 * Pure calculation logic, kept separate from the React UI. Runs in the browser
 * (attaches to window.MeshCalc) and under Node (module.exports) so the same
 * code powers the site and the unit tests.
 *
 * Scope: Western Australia, owner-occupied established or newly-built completed
 * homes only. Implements RevenueWA transfer-duty formulas locally — it does NOT
 * call, scrape or depend on any external calculator at runtime.
 *
 * All money is handled as unrounded numbers until the final display stage.
 * "per $100 or part thereof" is implemented with Math.ceil(amount / 100).
 * ==========================================================================*/
(function (root, factory) {
  var api = factory();
  if (typeof module !== "undefined" && module.exports) module.exports = api; // Node / tests
  root.MeshCalc = api; // browser
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";

  /* ==========================================================================
   * DATED CONFIGURATION — single source of truth.
   * Review every value in this block before production. Rates and thresholds
   * use WA rules applying from 7 May 2026.
   * ========================================================================*/

  /* Indicative guide only. Calibrated on 2026-08-05 from Helia's public LMI Fee
   * Estimator (owner-occupied, 30-year term, non-first-home-buyer, premium incl.
   * GST, excl. LMI stamp duty). Premium is a percentage of the base loan that
   * steps by loan-size band and rises with LVR; the rate is flat above ~$600k.
   * These figures are STILL an estimate — the actual premium is set by the
   * insurer at application and must be reviewed by Mesh Finance before
   * production reliance. Rates below are premium ÷ base loan at each captured
   * LVR point. Loan-band boundaries ($300k, $600k) were located by sweeping the
   * estimator; LVR is interpolated between the captured points. */
  var DEFAULT_LMI_TABLE = {
    source: "Helia LMI Fee Estimator (owner-occupied, 30yr, non-FHB, incl GST, excl stamp duty)",
    captured: "2026-08-05",
    lvrPoints: [81, 85, 88, 90, 92, 95], // percent
    lvrFloor: 80, // no LMI at or below this LVR
    lvrCap: 95, // clamp lookups above this LVR to the 95% rate
    // loan-size bands (upper bound inclusive); each row holds the premium rate
    // at each lvrPoint. Boundaries confirmed by sweep: ≤$300k, $300k–$600k, >$600k.
    loanBands: [
      { maxLoan: 300000, rates: [0.0044727, 0.0081068, 0.0097841, 0.0143500, 0.0183568, 0.0234818] },
      { maxLoan: 600000, rates: [0.0052182, 0.0104364, 0.0119273, 0.0182636, 0.0236682, 0.0295386] },
      { maxLoan: Infinity, rates: [0.0082932, 0.0119273, 0.0152818, 0.0232023, 0.0332659, 0.0396955] },
    ],
  };

  var CALC_CONFIG = {
    effectiveDate: "2026-05-07",
    lastReviewed: "2026-08-05",

    // First Home Owner Grant (new/completed homes only)
    fhogAmount: 10000,
    fhogCaps: {
      PERTH_CAPITAL_CITY: 800000,
      OTHER_WA_SOUTH_26: 800000,
      OTHER_WA_NORTH_26: 1000000,
    },

    // Federal deposit-scheme property-price caps
    schemePropertyCaps: {
      PERTH_CAPITAL_CITY: 850000,
      OTHER_WA_SOUTH_26: 600000,
      OTHER_WA_NORTH_26: 600000,
    },

    defaultOtherPurchaseCosts: 5000,
    maxStandardTotalLvr: 0.97,
    hardMaxPrice: 5000000,

    scheme2: { minDeposit: 0.02, maxLoan: 0.98 }, // 2% single-parent scheme
    scheme5: { minDeposit: 0.05, maxLoan: 0.95 }, // 5% first-home-buyer scheme

    // WA transfer duty — brackets are [upTo, base, over, ratePer100].
    // duty = base + ceil((value - over) / 100) * ratePer100 for the first
    // bracket whose upTo >= value.
    duty: {
      general: [
        { upTo: 120000, base: 0, over: 0, ratePer100: 1.9 },
        { upTo: 150000, base: 2280, over: 120000, ratePer100: 2.85 },
        { upTo: 360000, base: 3135, over: 150000, ratePer100: 3.8 },
        { upTo: 725000, base: 11115, over: 360000, ratePer100: 4.75 },
        { upTo: Infinity, base: 28453, over: 725000, ratePer100: 5.15 },
      ],
      // Residential concessional rate — owner-occupied homes not exceeding
      // $200,000. Above $200,000 the general rate applies.
      residentialMaxValue: 200000,
      residential: [
        { upTo: 120000, base: 0, over: 0, ratePer100: 1.5 },
        { upTo: 200000, base: 1800, over: 120000, ratePer100: 4.04 },
      ],
      // First Home Owner rate for homes (from 7 May 2026).
      firstHomeOwner: {
        noDutyUpTo: 600000, // $0 up to $600,000
        concessionUpTo: 800000, // $600,001–$800,000
        concessionRatePer100: 16.15,
        // Above $800,000 the full general rate applies (not a marginal discount).
      },
    },

    lmiTable: DEFAULT_LMI_TABLE,
  };

  /* ==========================================================================
   * Small helpers
   * ========================================================================*/

  function isFiniteNumber(n) {
    return typeof n === "number" && isFinite(n);
  }

  // Number of $100 units, counting any part of $100 as a whole unit.
  function units100(amount) {
    if (amount <= 0) return 0;
    return Math.ceil(amount / 100);
  }

  function clampNonNegative(n) {
    return n > 0 ? n : 0;
  }

  // Whole-dollar currency, e.g. 847000 -> "$847,000".
  function formatCurrency(n) {
    var v = Math.round(isFiniteNumber(n) ? n : 0);
    return "$" + v.toLocaleString("en-AU");
  }

  function dutyFromBrackets(value, brackets) {
    for (var i = 0; i < brackets.length; i++) {
      var b = brackets[i];
      if (value <= b.upTo) {
        return b.base + units100(value - b.over) * b.ratePer100;
      }
    }
    // Fallback (should not happen — last bracket is Infinity).
    var last = brackets[brackets.length - 1];
    return last.base + units100(value - last.over) * last.ratePer100;
  }

  /* ==========================================================================
   * WA TRANSFER DUTY (reusable — see stamp-duty integration notes)
   * ========================================================================*/

  function generalDuty(value, cfg) {
    return dutyFromBrackets(value, cfg.duty.general);
  }

  function residentialDuty(value, cfg) {
    if (value > cfg.duty.residentialMaxValue) return generalDuty(value, cfg);
    return dutyFromBrackets(value, cfg.duty.residential);
  }

  function firstHomeOwnerDuty(value, cfg) {
    var f = cfg.duty.firstHomeOwner;
    if (value <= f.noDutyUpTo) return 0;
    if (value <= f.concessionUpTo) {
      return units100(value - f.noDutyUpTo) * f.concessionRatePer100;
    }
    // Above the concession cap the full general rate applies.
    return generalDuty(value, cfg);
  }

  /**
   * WA transfer duty on a dutiable value. Returns an unrounded number.
   * @param {object} p
   * @param {number} p.dutiableValue
   * @param {boolean} p.firstHomeOwnerRateEligible
   * @param {boolean} [p.ownerOccupied=true]
   * @param {string}  [p.effectiveDate]
   * @param {object}  [p.config]
   */
  function calculateWATransferDuty(p) {
    var cfg = (p && p.config) || CALC_CONFIG;
    var v = p ? p.dutiableValue : 0;
    if (!isFiniteNumber(v) || v <= 0) return 0;
    if (p.firstHomeOwnerRateEligible) return firstHomeOwnerDuty(v, cfg);
    var ownerOccupied = p.ownerOccupied !== false; // default true
    if (ownerOccupied && v <= cfg.duty.residentialMaxValue) {
      return residentialDuty(v, cfg);
    }
    return generalDuty(v, cfg);
  }

  /* ==========================================================================
   * INDICATIVE LMI
   * Indicative guide only. Not a lender or insurer premium schedule; must be
   * reviewed by Mesh Finance before production deployment.
   * ========================================================================*/

  /**
   * Estimate indicative, capitalisable LMI (premium incl. GST). Returns an
   * unrounded number. The rate is banded by loan size and interpolated across
   * the captured LVR points (anchored at 0 for LVR 80%).
   * @param {object} p
   * @param {number} p.baseLoanAmount  base loan before LMI
   * @param {number} p.propertyValue
   * @param {object} [p.table]         override the premium table (injectable)
   */
  function estimateIndicativeLMI(p) {
    var cfg = (p && p.config) || CALC_CONFIG;
    var baseLoanAmount = p.baseLoanAmount;
    var propertyValue = p.propertyValue;
    if (
      !isFiniteNumber(baseLoanAmount) ||
      !isFiniteNumber(propertyValue) ||
      propertyValue <= 0 ||
      baseLoanAmount <= 0
    ) {
      return 0;
    }
    var table = (p && p.table) || cfg.lmiTable;
    var lvrPct = (baseLoanAmount / propertyValue) * 100;
    if (lvrPct <= table.lvrFloor) return 0;
    if (lvrPct > table.lvrCap) lvrPct = table.lvrCap;

    // loan-size band (upper bound inclusive)
    var band = table.loanBands[table.loanBands.length - 1];
    for (var i = 0; i < table.loanBands.length; i++) {
      if (baseLoanAmount <= table.loanBands[i].maxLoan) { band = table.loanBands[i]; break; }
    }

    // interpolate the rate across LVR points, anchored at (lvrFloor -> 0 rate)
    var pts = [table.lvrFloor].concat(table.lvrPoints);
    var rates = [0].concat(band.rates);
    var rate = rates[rates.length - 1];
    for (var j = 1; j < pts.length; j++) {
      if (lvrPct <= pts[j]) {
        var t = (lvrPct - pts[j - 1]) / (pts[j] - pts[j - 1]);
        rate = rates[j - 1] + t * (rates[j] - rates[j - 1]);
        break;
      }
    }
    return baseLoanAmount * rate;
  }

  /* ==========================================================================
   * MAXIMUM PURCHASE PRICE
   * ========================================================================*/

  var PATHWAY = { SCHEME_2: "SCHEME_2", SCHEME_5: "SCHEME_5", STANDARD: "STANDARD" };

  // Federal deposit scheme applicable to a pathway (or null for standard).
  function schemeParams(pathway, cfg) {
    if (pathway === PATHWAY.SCHEME_2) return cfg.scheme2;
    if (pathway === PATHWAY.SCHEME_5) return cfg.scheme5;
    return null;
  }

  function fhogForPrice(price, inputs, cfg) {
    // FHOG only for new/completed homes, only when eligibility === 'yes',
    // only when the price is within the applicable location cap.
    if (inputs.propertyType !== "NEW_COMPLETED_HOME") return 0;
    if (inputs.fhogEligibility !== "yes") return 0;
    var cap = cfg.fhogCaps[inputs.location];
    if (!isFiniteNumber(cap)) return 0;
    if (price > cap) return 0;
    return cfg.fhogAmount;
  }

  // Duty for a candidate price given the client's WA duty selection.
  // 'unsure' is treated as the standard (non first-home) estimate.
  function dutyForPrice(price, inputs, cfg) {
    return calculateWATransferDuty({
      dutiableValue: price,
      firstHomeOwnerRateEligible: inputs.firstHomeDutyEligibility === "yes",
      ownerOccupied: true,
      config: cfg,
    });
  }

  /**
   * Evaluate one candidate property price for a given pathway. Returns a detail
   * object plus feasibility and, when infeasible, the failed constraints.
   */
  function evaluateCandidate(price, pathway, inputs, cfg) {
    var otherCosts = clampNonNegative(inputs.otherPurchaseCosts);
    var cash = clampNonNegative(inputs.totalCash);
    var capacity = clampNonNegative(inputs.borrowingCapacity);

    var duty = dutyForPrice(price, inputs, cfg);
    var fhog = fhogForPrice(price, inputs, cfg);
    var totalFunds = cash + fhog;

    var requiredBaseLoanRaw = price + duty + otherCosts - totalFunds;
    var requiredBaseLoan = clampNonNegative(requiredBaseLoanRaw);

    var reasons = [];
    var scheme = schemeParams(pathway, cfg);

    var lmi = 0;
    var maxSchemeLoan = null;
    var schemeCap = null;

    if (scheme) {
      // --- Federal deposit scheme candidate -------------------------------
      schemeCap = cfg.schemePropertyCaps[inputs.location];
      maxSchemeLoan = price * scheme.maxLoan;
      var minSavedDeposit = price * scheme.minDeposit;

      // The saved-deposit test uses ENTERED CASH only (FHOG must not count).
      if (cash < minSavedDeposit) reasons.push("MIN_SAVED_DEPOSIT");
      if (requiredBaseLoan > capacity) reasons.push("BORROWING_CAPACITY");
      if (requiredBaseLoan > maxSchemeLoan) reasons.push("SCHEME_MAX_LOAN");
      if (price > schemeCap) reasons.push("SCHEME_PRICE_CAP");
      // scheme LMI is always $0
    } else {
      // --- Standard lending candidate -------------------------------------
      // At price 0, a fully cash-funded position (requiredBaseLoan 0) is fine;
      // a positive required loan with nothing to borrow against is not.
      var baseLvr = price > 0 ? requiredBaseLoan / price : (requiredBaseLoan > 0 ? Infinity : 0);
      lmi = baseLvr > 0.8 ? estimateIndicativeLMI({ baseLoanAmount: requiredBaseLoan, propertyValue: price, config: cfg }) : 0;
      var totalLoan = requiredBaseLoan + lmi;
      var totalLvr = price > 0 ? totalLoan / price : (totalLoan > 0 ? Infinity : 0);

      if (!isFiniteNumber(totalLoan) || !isFiniteNumber(totalLvr)) reasons.push("INVALID");
      if (totalLoan > capacity) reasons.push("BORROWING_CAPACITY");
      if (totalLvr > cfg.maxStandardTotalLvr) reasons.push("LVR_CAP");
    }

    // Common: funds must at least cover costs (price=0 edge). If requiredBaseLoan
    // clamped from a negative raw value, funds already exceed everything.
    // A positive base loan that exceeds no cap is fine.

    var baseLvrOut = price > 0 ? requiredBaseLoan / price : 0;
    var totalLoanOut = requiredBaseLoan + lmi;
    var totalLvrOut = price > 0 ? totalLoanOut / price : 0;
    var depositContribution = clampNonNegative(price - requiredBaseLoan); // portion of price funded by cash+fhog
    var remainingCash = totalFunds - (depositContribution + duty + otherCosts);

    return {
      feasible: reasons.length === 0,
      reasons: reasons,
      price: price,
      duty: duty,
      fhog: fhog,
      otherCosts: otherCosts,
      totalFunds: totalFunds,
      requiredBaseLoan: requiredBaseLoan,
      lmi: lmi,
      baseLoan: requiredBaseLoan,
      totalLoan: totalLoanOut,
      baseLvr: baseLvrOut,
      totalLvr: totalLvrOut,
      depositContribution: depositContribution,
      remainingCash: remainingCash,
      schemeCap: schemeCap,
      maxSchemeLoan: maxSchemeLoan,
    };
  }

  // Solve for the maximum feasible price for a pathway via binary search ($1).
  function solvePathway(pathway, inputs, cfg) {
    var cash = clampNonNegative(inputs.totalCash);
    var capacity = clampNonNegative(inputs.borrowingCapacity);

    // Safe strict upper bound: price can never exceed loan + cash + grant.
    var upper = Math.min(cfg.hardMaxPrice, capacity + cash + cfg.fhogAmount + 1000);
    if (!isFiniteNumber(upper) || upper <= 0) {
      var zero = evaluateCandidate(0, pathway, inputs, cfg);
      return { maxPrice: 0, detail: zero };
    }

    // If price 0 is not feasible, there isn't enough cash to cover costs.
    var atZero = evaluateCandidate(0, pathway, inputs, cfg);

    var lo = 0;
    var hi = upper;
    // Ensure hi is infeasible; if the whole range is feasible, hi is the answer.
    var hiEval = evaluateCandidate(hi, pathway, inputs, cfg);
    if (hiEval.feasible) {
      return { maxPrice: hi, detail: hiEval };
    }
    if (!atZero.feasible) {
      return { maxPrice: 0, detail: atZero };
    }

    // Binary search: invariant lo feasible, hi infeasible.
    var guard = 0;
    while (hi - lo > 1 && guard < 200) {
      var mid = Math.floor((lo + hi) / 2);
      if (evaluateCandidate(mid, pathway, inputs, cfg).feasible) lo = mid;
      else hi = mid;
      guard++;
    }
    return { maxPrice: lo, detail: evaluateCandidate(lo, pathway, inputs, cfg) };
  }

  // Human-readable limiting factor from a solved detail (evaluated just past max).
  function limitingFactorFor(pathway, maxPrice, inputs, cfg) {
    if (maxPrice <= 0) return "INSUFFICIENT_FUNDS";
    var justPast = evaluateCandidate(maxPrice + 1, pathway, inputs, cfg);
    if (justPast.feasible) return "UPPER_BOUND"; // hit the safe search ceiling / hard max
    var r = justPast.reasons;
    // Priority order for a clear message.
    var order = ["SCHEME_PRICE_CAP", "MIN_SAVED_DEPOSIT", "BORROWING_CAPACITY", "SCHEME_MAX_LOAN", "LVR_CAP", "INVALID"];
    for (var i = 0; i < order.length; i++) if (r.indexOf(order[i]) !== -1) return order[i];
    return "AVAILABLE_CASH";
  }

  function roundHeadlineDown(price) {
    return Math.floor(price / 1000) * 1000;
  }

  function buildResult(pathway, inputs, cfg) {
    var solved = solvePathway(pathway, inputs, cfg);
    var maxPrice = solved.maxPrice;
    var headline = roundHeadlineDown(maxPrice);
    // Report figures at the headline (rounded-down) price — always feasible.
    var detail = evaluateCandidate(headline > 0 ? headline : 0, pathway, inputs, cfg);
    var limiting = limitingFactorFor(pathway, maxPrice, inputs, cfg);

    return {
      pathway: pathway,
      feasible: maxPrice > 0,
      maxPrice: maxPrice,
      headlinePrice: headline,
      limitingFactor: limiting,
      duty: detail.duty,
      fhog: detail.fhog,
      otherCosts: detail.otherCosts,
      baseLoan: detail.baseLoan,
      lmi: detail.lmi,
      totalLoan: detail.totalLoan,
      baseLvr: detail.baseLvr,
      totalLvr: detail.totalLvr,
      depositContribution: detail.depositContribution,
      remainingCash: clampNonNegative(detail.remainingCash),
      schemeCap: detail.schemeCap,
      totalFunds: detail.totalFunds,
      // Funds / transaction position at the headline price.
      fundsPosition: {
        price: headline,
        duty: detail.duty,
        otherCosts: detail.otherCosts,
        lmiCapitalised: detail.lmi,
        totalPosition: headline + detail.duty + detail.otherCosts + detail.lmi,
        cashFunded: detail.depositContribution + detail.duty + detail.otherCosts,
        loanFundedPrice: detail.baseLoan,
        lmiAddedToLoan: detail.lmi,
      },
    };
  }

  /**
   * Estimate the maximum owner-occupied WA home purchase price.
   * @param {object} inputs
   * @param {number} inputs.borrowingCapacity   hard cap on the total loan (incl. capitalised LMI)
   * @param {number} inputs.totalCash           one total cash figure
   * @param {string} inputs.location            PERTH_CAPITAL_CITY | OTHER_WA_SOUTH_26 | OTHER_WA_NORTH_26
   * @param {string} inputs.propertyType        ESTABLISHED_HOME | NEW_COMPLETED_HOME
   * @param {string} inputs.pathway             SCHEME_2 | SCHEME_5 | STANDARD
   * @param {string} inputs.firstHomeDutyEligibility  'yes' | 'no' | 'unsure'
   * @param {string} inputs.fhogEligibility     'yes' | 'no' | 'unsure'
   * @param {number} [inputs.otherPurchaseCosts]
   * @param {object} [inputs.config]            override CALC_CONFIG (e.g. injected LMI table)
   */
  function calculateMaximumPurchasePrice(inputs) {
    var cfg = (inputs && inputs.config) || CALC_CONFIG;
    var messages = [];

    // ---- Validation -------------------------------------------------------
    var borrowingCapacity = Number(inputs && inputs.borrowingCapacity);
    var totalCash = Number(inputs && inputs.totalCash);
    if (!isFiniteNumber(borrowingCapacity) || borrowingCapacity < 0) borrowingCapacity = 0;
    if (!isFiniteNumber(totalCash) || totalCash < 0) totalCash = 0;

    var otherPurchaseCosts = Number(inputs && inputs.otherPurchaseCosts);
    if (!isFiniteNumber(otherPurchaseCosts) || otherPurchaseCosts < 0) {
      otherPurchaseCosts = cfg.defaultOtherPurchaseCosts;
    }

    var clean = {
      borrowingCapacity: borrowingCapacity,
      totalCash: totalCash,
      location: inputs.location,
      propertyType: inputs.propertyType,
      pathway: inputs.pathway,
      firstHomeDutyEligibility: inputs.firstHomeDutyEligibility || "unsure",
      fhogEligibility: inputs.propertyType === "NEW_COMPLETED_HOME" ? (inputs.fhogEligibility || "unsure") : "no",
      otherPurchaseCosts: otherPurchaseCosts,
      config: cfg,
    };

    if (borrowingCapacity <= 0 && totalCash <= 0) {
      return {
        ok: false,
        reason: "NO_INPUT",
        messages: ["Enter your borrowing capacity and available cash to see an estimate."],
        primary: null,
        secondary: null,
        inputsUsed: clean,
      };
    }

    if (clean.firstHomeDutyEligibility === "unsure") {
      messages.push("We have used the standard duty estimate because eligibility has not been confirmed.");
    }

    // ---- Primary (selected pathway) --------------------------------------
    var primary = buildResult(clean.pathway, clean, cfg);
    var usingScheme = clean.pathway === PATHWAY.SCHEME_2 || clean.pathway === PATHWAY.SCHEME_5;

    // FHOG-cap warning (new home, FHOG=yes, but the result sits above the cap).
    if (clean.propertyType === "NEW_COMPLETED_HOME" && clean.fhogEligibility === "yes") {
      var fhogCap = cfg.fhogCaps[clean.location];
      if (primary.headlinePrice > fhogCap) {
        messages.push(
          "Your estimated price is above the $" +
            fhogCap.toLocaleString("en-AU") +
            " First Home Owner Grant cap for this area, so the $10,000 grant has not been included."
        );
      }
    }

    // ---- Secondary (standard lending) when a scheme is selected ----------
    // Only surface the "without the scheme" comparison when the scheme's
    // property-price cap is what's holding the result back (i.e. the estimate
    // has reached the threshold). Below the cap the comparison is just noise.
    var secondary = null;
    if (usingScheme) {
      var capLimited = primary.limitingFactor === "SCHEME_PRICE_CAP";
      var standardResult = buildResult(PATHWAY.STANDARD, clean, cfg);
      if (capLimited) {
        secondary = standardResult;
        if (standardResult.feasible && standardResult.maxPrice > primary.maxPrice) {
          messages.push(
            "Your estimated buying position may be higher than the government scheme property-price cap. To use the scheme, both the purchase price and the lender-assessed property value must remain within the applicable cap."
          );
        }
      }
      if (!primary.feasible && primary.limitingFactor === "MIN_SAVED_DEPOSIT") {
        messages.push(
          "Your saved cash is below the minimum deposit this scheme requires. The scheme deposit must come from your own funds. The First Home Owner Grant cannot count towards it."
        );
      }
    } else if (!primary.feasible) {
      messages.push(
        "Based on these figures there isn't enough to cover the deposit, duty and costs for a purchase yet. A quick chat with Mesh Finance can help map out the gap."
      );
    }

    return {
      ok: true,
      usingScheme: usingScheme,
      primary: primary,
      secondary: secondary,
      messages: messages,
      inputsUsed: clean,
      config: { effectiveDate: cfg.effectiveDate, lastReviewed: cfg.lastReviewed },
    };
  }

  /* ==========================================================================
   * DEBT CONSOLIDATION
   * Compares keeping debts separate against rolling them into the home loan,
   * three ways: minimum repayments over the remaining home loan term, keeping
   * total repayments unchanged, and a split loan that clears the consolidated
   * debt over a few years. Pure arithmetic on monthly compounding; no lender
   * policy. All inputs are plain numbers; rates are annual percentages.
   * ========================================================================*/
  function monthlyRate(annualPct) { return (+annualPct || 0) / 100 / 12; }

  /* Level monthly repayment that clears principal over months. */
  function levelRepayment(principal, annualPct, months) {
    var r = monthlyRate(annualPct);
    if (!(months > 0)) return principal;
    if (r === 0) return principal / months;
    return principal * r / (1 - Math.pow(1 + r, -months));
  }

  /* Months to clear principal at a fixed monthly payment; Infinity if the
     payment never covers the interest. */
  function monthsToClear(principal, annualPct, payment) {
    var r = monthlyRate(annualPct);
    if (!(principal > 0)) return 0;
    if (!(payment > 0)) return Infinity;
    if (r === 0) return principal / payment;
    if (payment <= principal * r) return Infinity;
    return -Math.log(1 - principal * r / payment) / Math.log(1 + r);
  }

  function consolidateDebts(input) {
    var home = input.home || {};
    var debts = (input.debts || []).filter(function (d) { return d && +d.balance > 0; });
    var costs = Math.max(0, +input.costs || 0);
    var splitYears = +input.splitYears > 0 ? +input.splitYears : 5;
    var remMonths = Math.max(1, Math.round((+home.years || 0) * 12));
    var homeBalance = Math.max(0, +home.balance || 0);
    var homeRate = +home.rate || 0;

    var scheduled = levelRepayment(homeBalance, homeRate, remMonths);
    /* If the household pays more than the scheduled repayment, the before
       path uses what they actually pay (clears sooner, less interest). A
       figure below the scheduled amount falls back to the schedule. */
    var actual = +home.repayment || 0;
    var homeMonths = remMonths, homePay = scheduled, usedActual = false;
    if (actual > scheduled + 0.005) {
      var am = monthsToClear(homeBalance, homeRate, actual);
      if (isFinite(am) && am <= remMonths) { homeMonths = am; homePay = actual; usedActual = true; }
    }
    var homeInterest = homePay * homeMonths - homeBalance;

    var debtRows = debts.map(function (d) {
      var n = monthsToClear(+d.balance, +d.rate, +d.repayment);
      var finite = isFinite(n);
      return { label: d.label || "Debt", balance: +d.balance, rate: +d.rate, repayment: +d.repayment,
        months: n, interest: finite ? (+d.repayment * n - +d.balance) : null, neverClears: !finite };
    });
    var debtTotal = 0, debtPay = 0, debtInterest = 0, longest = 0, anyNeverClears = false;
    debtRows.forEach(function (d) {
      debtTotal += d.balance; debtPay += d.repayment;
      if (d.neverClears) anyNeverClears = true; else { debtInterest += d.interest; if (d.months > longest) longest = d.months; }
    });

    var before = { monthly: homePay + debtPay, interest: homeInterest + debtInterest,
      months: Math.max(homeMonths, longest), anyNeverClears: anyNeverClears };

    var newBalance = homeBalance + debtTotal + costs;

    var minPay = levelRepayment(newBalance, homeRate, remMonths);
    var minimum = { monthly: minPay, interest: minPay * remMonths - newBalance, months: remMonths };

    var sameN = monthsToClear(newBalance, homeRate, before.monthly);
    var same = isFinite(sameN)
      ? { monthly: before.monthly, interest: before.monthly * sameN - newBalance, months: sameN }
      : { monthly: before.monthly, interest: minimum.interest, months: remMonths };
    if (same.months > remMonths) same = { monthly: minimum.monthly, interest: minimum.interest, months: remMonths };

    var splitMonths = Math.round(splitYears * 12);
    var splitPay = levelRepayment(debtTotal + costs, homeRate, splitMonths);
    var split = { monthly: homePay + splitPay, interest: homeInterest + (splitPay * splitMonths - (debtTotal + costs)),
      months: Math.max(homeMonths, splitMonths), years: splitYears };

    return { ok: debtRows.length > 0 && homeBalance > 0, before: before, minimum: minimum, same: same, split: split,
      debts: debtRows, home: { balance: homeBalance, rate: homeRate, months: homeMonths, monthly: homePay, scheduled: scheduled,
        usedActual: usedActual, interest: homeInterest },
      debtTotal: debtTotal, debtRepayments: debtPay, costs: costs, newBalance: newBalance,
      freed: (homePay + debtPay) - minPay };
  }

  /* ==========================================================================
   * INVESTMENT PROPERTY COST (WA, first investment property)
   * Year-one holding cost of a Perth investment property: cash to settle,
   * rent in, every cost out, the weekly gap before tax and after tax under
   * the negative gearing rules that took effect with the May 2026 Budget.
   * All config is dated and sits in INVEST_CONFIG. Pure arithmetic, no lender
   * policy, no growth, no capital gains tax.
   * ========================================================================*/
  var INVEST_CONFIG = {
    lastReviewed: "2026-12-17",
    /* WA land tax general scale (Department of Finance, page dated 20 May 2026).
       Bands are [upTo, base, over, rate]. Tax = base + (value - over) * rate. */
    landTax: {
      threshold: 300000,
      bands: [
        { upTo: 300000, base: 0, over: 0, rate: 0 },
        { upTo: 420000, base: 300, over: 300000, rate: 0 },
        { upTo: 1000000, base: 300, over: 420000, rate: 0.0025 },
        { upTo: 1800000, base: 1750, over: 1000000, rate: 0.009 },
        { upTo: 5000000, base: 8950, over: 1800000, rate: 0.018 },
        { upTo: 11000000, base: 66550, over: 5000000, rate: 0.02 },
        { upTo: Infinity, base: 186550, over: 11000000, rate: 0.0267 },
      ],
      /* Metropolitan Region Improvement Tax, Perth metro only. */
      mrit: { threshold: 300000, rate: 0.0014 },
    },
    /* Resident individual income tax. 2026-27 per ATO (15% rate from 1 July
       2026); 2027-28 drops that rate to 14%. Medicare levy 2% on top. */
    taxBrackets: {
      "2026-27": [[18200, 0], [45000, 0.15], [135000, 0.30], [190000, 0.37], [Infinity, 0.45]],
      "2027-28": [[18200, 0], [45000, 0.14], [135000, 0.30], [190000, 0.37], [Infinity, 0.45]],
    },
    medicareLevy: 0.02,
    /* Negative gearing rules from the 2026-27 Budget, now law. */
    negativeGearing: {
      announcement: "2026-05-12",
      cutover: "2027-07-01",
    },
    /* Editable defaults shown in the calculator (per year unless noted). */
    defaults: {
      house: { councilRates: 1900, water: 1300, insurance: 2100, strata: 0, maintenancePct: 1.0, landValuePct: 0.45 },
      unit: { councilRates: 1500, water: 1100, insurance: 400, strata: 3000, maintenancePct: 0.5, landValuePct: 0.15 },
      managementPct: 9, lettingWeeks: 2, lettingEveryYears: 2, vacancyWeeks: 2,
      conveyancing: 2000, inspections: 600, loanFees: 1000,
      depreciation: { newBuild: 8000, established: 1500 },
      rate: 7.0, ioYears: 5, termYears: 30,
    },
  };

  /* WA land tax plus MRIT on a single holding. Returns a breakdown. */
  function waLandTax(landValue, opts) {
    var cfg = (opts && opts.config) || INVEST_CONFIG;
    var metro = !opts || opts.metro !== false;
    var v = Math.max(0, +landValue || 0);
    var lt = 0;
    for (var i = 0; i < cfg.landTax.bands.length; i++) {
      var b = cfg.landTax.bands[i];
      if (v <= b.upTo) { lt = b.base + (v - b.over) * b.rate; break; }
    }
    var m = cfg.landTax.mrit;
    var mrit = metro && v > m.threshold ? (v - m.threshold) * m.rate : 0;
    return { landTax: lt, mrit: mrit, total: lt + mrit, applies: v > cfg.landTax.threshold };
  }

  /* Marginal rate (including Medicare) on the top dollar of taxable income. */
  function marginalTaxRate(income, year, cfg) {
    cfg = cfg || INVEST_CONFIG;
    var br = cfg.taxBrackets[year] || cfg.taxBrackets["2026-27"];
    var inc = Math.max(0, +income || 0);
    var rate = 0;
    for (var i = 0; i < br.length; i++) { if (inc <= br[i][0]) { rate = br[i][1]; break; } }
    return inc > br[0][0] ? rate + cfg.medicareLevy : 0;
  }

  /* Tax payable on taxable income, used so a deduction is valued across brackets. */
  function incomeTax(income, year, cfg) {
    cfg = cfg || INVEST_CONFIG;
    var br = cfg.taxBrackets[year] || cfg.taxBrackets["2026-27"];
    var inc = Math.max(0, +income || 0), tax = 0, lower = 0;
    for (var i = 0; i < br.length; i++) {
      var upper = br[i][0];
      if (inc > lower) tax += (Math.min(inc, upper) - lower) * br[i][1];
      lower = upper;
      if (inc <= upper) break;
    }
    if (inc > br[0][0]) tax += inc * cfg.medicareLevy;
    return tax;
  }

  /**
   * @param {object} p
   * @param {number}  p.price
   * @param {"house"|"unit"} p.propertyType
   * @param {"established"|"newBuild"} p.build
   * @param {"heldBefore"|"newBuild"|"beforeCutover"|"afterCutover"} p.gearing
   *        heldBefore: owned before 7:30pm 12 May 2026, full negative gearing.
   *        newBuild: full negative gearing.
   *        beforeCutover: established, settling before 1 July 2027; gearing
   *        this year only, losses quarantined from July 2027.
   *        afterCutover: established, settling from 1 July 2027; quarantined.
   * @param {number}  p.weeklyRent
   * @param {number}  p.landValue
   * @param {"savings"|"equity"} p.fundingType
   * @param {number}  [p.deposit]        savings path
   * @param {number}  [p.homeValue]      equity path
   * @param {number}  [p.homeLoan]       equity path
   * @param {number}  p.rate             annual %
   * @param {"IO"|"PI"} p.repayType
   * @param {number}  [p.termYears=30]
   * @param {number}  [p.ioYears=5]
   * @param {object}  p.costs   { councilRates, water, insurance, strata, managementPct,
   *                             lettingWeeks, lettingEveryYears, maintenance, vacancyWeeks,
   *                             includeLandTax, conveyancing, inspections, loanFees }
   * @param {number}  p.taxableIncome   other income, for the marginal rate
   * @param {number}  p.depreciation    per year
   */
  function investmentPropertyCost(p, cfg) {
    cfg = cfg || INVEST_CONFIG;
    var price = Math.max(0, +p.price || 0);
    var rent = Math.max(0, +p.weeklyRent || 0);
    var costs = p.costs || {};
    var termYears = +p.termYears > 0 ? +p.termYears : cfg.defaults.termYears;
    var ioYears = +p.ioYears > 0 ? +p.ioYears : cfg.defaults.ioYears;
    var rate = +p.rate || 0;

    /* ---- one-off costs ---- */
    var duty = calculateWATransferDuty({ dutiableValue: price, firstHomeOwnerRateEligible: false, ownerOccupied: false });
    var conveyancing = Math.max(0, +costs.conveyancing || 0);
    var inspections = Math.max(0, +costs.inspections || 0);
    var loanFees = Math.max(0, +costs.loanFees || 0);
    var otherUpfront = duty + conveyancing + inspections + loanFees;

    /* ---- funding ---- */
    var loan, cash, lmi = 0, usableEquity = 0, shortfall = 0, lvr = 0;
    if (p.fundingType === "equity") {
      var hv = Math.max(0, +p.homeValue || 0), hl = Math.max(0, +p.homeLoan || 0);
      usableEquity = Math.max(0, hv * 0.8 - hl);
      var need = price + otherUpfront;
      /* Borrow 80% against the new property, the rest comes from equity. */
      var newLoan80 = price * 0.8;
      var fromEquity = Math.min(usableEquity, need - newLoan80);
      shortfall = Math.max(0, need - newLoan80 - fromEquity);
      loan = newLoan80 + fromEquity;
      cash = shortfall;
      lvr = 0.8;
    } else {
      var deposit = Math.max(0, Math.min(price, +p.deposit || 0));
      loan = price - deposit;
      lvr = price > 0 ? loan / price : 0;
      if (lvr > 0.8) lmi = estimateIndicativeLMI({ baseLoanAmount: loan, propertyValue: price });
      cash = deposit + otherUpfront;
      loan += lmi; /* LMI capitalised */
    }

    /* ---- loan repayments, year one ---- */
    var months = Math.round(termYears * 12);
    var piMonthly = levelRepayment(loan, rate, months);
    var ioMonthly = loan * rate / 100 / 12;
    var isIO = p.repayType !== "PI";
    var repayMonthly = isIO ? ioMonthly : piMonthly;
    var interestYear1 = isIO ? ioMonthly * 12 : (function () {
      var bal = loan, r = rate / 100 / 12, int = 0;
      for (var i = 0; i < 12; i++) { var it = bal * r; int += it; bal -= (piMonthly - it); }
      return int;
    })();
    var principalYear1 = repayMonthly * 12 - interestYear1;
    var piAfterIO = isIO ? levelRepayment(loan, rate, Math.max(1, months - Math.round(ioYears * 12))) : piMonthly;

    /* ---- rent ---- */
    var vacancyWeeks = Math.max(0, +costs.vacancyWeeks || 0);
    var grossRent = rent * 52;
    var rentReceived = rent * Math.max(0, 52 - vacancyWeeks);
    var management = rentReceived * (Math.max(0, +costs.managementPct || 0) / 100);
    var letting = rent * Math.max(0, +costs.lettingWeeks || 0) / Math.max(1, +costs.lettingEveryYears || 1);

    /* ---- holding costs ---- */
    var lt = costs.includeLandTax === false ? { landTax: 0, mrit: 0, total: 0, applies: false } : waLandTax(p.landValue, { config: cfg });
    var lines = [
      { key: "interest", label: isIO ? "Loan repayments (interest only)" : "Loan interest", amount: interestYear1, deductible: true },
      { key: "principal", label: "Loan principal", amount: principalYear1, deductible: false },
      { key: "management", label: "Property management", amount: management, deductible: true },
      { key: "letting", label: "Letting fee", amount: letting, deductible: true },
      { key: "councilRates", label: "Council rates", amount: Math.max(0, +costs.councilRates || 0), deductible: true },
      { key: "water", label: "Water service charges", amount: Math.max(0, +costs.water || 0), deductible: true },
      { key: "insurance", label: "Landlord insurance", amount: Math.max(0, +costs.insurance || 0), deductible: true },
      { key: "strata", label: "Strata levies", amount: Math.max(0, +costs.strata || 0), deductible: true },
      { key: "maintenance", label: "Repairs and maintenance", amount: Math.max(0, +costs.maintenance || 0), deductible: true },
      { key: "landTax", label: "Land tax and MRIT", amount: lt.total, deductible: true },
    ].filter(function (l) { return l.amount > 0 || l.key === "interest"; });
    var cashOut = lines.reduce(function (s, l) { return s + l.amount; }, 0);
    var deductibleOut = lines.reduce(function (s, l) { return s + (l.deductible ? l.amount : 0); }, 0);
    var vacancyCost = grossRent - rentReceived;

    var cashGap = rentReceived - cashOut; /* negative = out of pocket */
    var depreciation = Math.max(0, +p.depreciation || 0);
    var taxableResult = rentReceived - deductibleOut - depreciation; /* negative = rental loss */

    /* ---- tax value of a rental loss, by rule ---- */
    var income = Math.max(0, +p.taxableIncome || 0);
    function benefit(year) {
      if (taxableResult >= 0) return -(incomeTax(income + taxableResult, year, cfg) - incomeTax(income, year, cfg)); /* tax payable on a profit */
      return incomeTax(income, year, cfg) - incomeTax(Math.max(0, income + taxableResult), year, cfg);
    }
    var fullNow = benefit("2026-27"), fullLater = benefit("2027-28");
    var rule = p.gearing || "afterCutover";
    var geared, taxNow, taxLater, carried;
    if (rule === "heldBefore" || rule === "newBuild") { geared = true; taxNow = fullNow; taxLater = fullLater; carried = 0; }
    else if (rule === "beforeCutover") { geared = false; taxNow = fullNow; taxLater = taxableResult < 0 ? 0 : fullLater; carried = taxableResult < 0 ? -taxableResult : 0; }
    else { geared = false; taxNow = taxableResult < 0 ? 0 : fullNow; taxLater = taxNow === 0 && taxableResult < 0 ? 0 : fullLater; carried = taxableResult < 0 ? -taxableResult : 0; }
    /* Headline uses the rule they will live with. */
    var taxBenefit = taxLater;
    var afterTaxGap = cashGap + taxBenefit;

    var grossYield = price > 0 ? grossRent / price : 0;
    var netYield = price > 0 ? (rentReceived - (cashOut - interestYear1 - principalYear1)) / price : 0;
    /* Weekly rent at which cash in equals cash out, before tax. Management
       scales with rent, so solve rent * (52 - vac) * (1 - m) = fixed costs + letting share. */
    var mgmtFrac = Math.max(0, +costs.managementPct || 0) / 100;
    var fixedOut = cashOut - management - letting;
    var weeksPaid = Math.max(1, 52 - vacancyWeeks);
    var lettingFrac = Math.max(0, +costs.lettingWeeks || 0) / Math.max(1, +costs.lettingEveryYears || 1);
    var breakEvenRent = fixedOut / (weeksPaid * (1 - mgmtFrac) - lettingFrac);

    return {
      ok: price > 0 && loan > 0,
      price: price, loan: loan, lvr: price > 0 ? loan / price : 0, lmi: lmi,
      upfront: { duty: duty, conveyancing: conveyancing, inspections: inspections, loanFees: loanFees, lmi: lmi,
        total: otherUpfront + lmi, cash: cash, deposit: p.fundingType === "equity" ? 0 : Math.max(0, Math.min(price, +p.deposit || 0)) },
      equity: { usable: usableEquity, shortfall: shortfall },
      repay: { monthly: repayMonthly, weekly: repayMonthly * 12 / 52, isIO: isIO, piMonthly: piMonthly, ioMonthly: ioMonthly, piAfterIO: piAfterIO, ioYears: ioYears },
      rent: { weekly: rent, gross: grossRent, received: rentReceived, vacancyCost: vacancyCost, vacancyWeeks: vacancyWeeks },
      lines: lines, cashOut: cashOut, deductibleOut: deductibleOut, depreciation: depreciation,
      landTax: lt,
      cashGap: cashGap, cashGapWeekly: cashGap / 52,
      taxableResult: taxableResult,
      tax: { rule: rule, geared: geared, benefitNow: taxNow, benefitLater: taxLater, benefitFull: fullLater, carriedForward: carried,
        marginalNow: marginalTaxRate(income, "2026-27", cfg), marginalLater: marginalTaxRate(income, "2027-28", cfg) },
      afterTaxGap: afterTaxGap, afterTaxGapWeekly: afterTaxGap / 52,
      grossYield: grossYield, netYield: netYield, breakEvenRent: breakEvenRent,
      buffer: Math.max(0, -cashGap) / 12 * 3,
    };
  }

  /* ==========================================================================
   * Public API
   * ========================================================================*/
  return {
    investmentPropertyCost: investmentPropertyCost,
    waLandTax: waLandTax,
    marginalTaxRate: marginalTaxRate,
    incomeTax: incomeTax,
    INVEST_CONFIG: INVEST_CONFIG,
    consolidateDebts: consolidateDebts,
    levelRepayment: levelRepayment,
    monthsToClear: monthsToClear,
    CALC_CONFIG: CALC_CONFIG,
    DEFAULT_LMI_TABLE: DEFAULT_LMI_TABLE,
    PATHWAY: PATHWAY,
    calculateWATransferDuty: calculateWATransferDuty,
    estimateIndicativeLMI: estimateIndicativeLMI,
    calculateMaximumPurchasePrice: calculateMaximumPurchasePrice,
    formatCurrency: formatCurrency,
    // exposed for reuse / testing
    _internal: {
      generalDuty: function (v) { return generalDuty(v, CALC_CONFIG); },
      residentialDuty: function (v) { return residentialDuty(v, CALC_CONFIG); },
      firstHomeOwnerDuty: function (v) { return firstHomeOwnerDuty(v, CALC_CONFIG); },
      units100: units100,
      evaluateCandidate: evaluateCandidate,
      roundHeadlineDown: roundHeadlineDown,
      fhogForPrice: function (price, inputs) { return fhogForPrice(price, inputs, CALC_CONFIG); },
    },
  };
});

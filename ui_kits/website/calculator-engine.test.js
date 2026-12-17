/* Unit tests for the Mesh Finance Maximum Purchase Price engine.
 * Runs under plain Node — no test framework required:  node calculator-engine.test.js
 * Exit code 0 = all passed, 1 = failures.
 */
const assert = require("assert");
const M = require("./calculator-engine.js");
const { calculateWATransferDuty, estimateIndicativeLMI, calculateMaximumPurchasePrice, PATHWAY, _internal } = M;

let passed = 0;
let failed = 0;
function test(name, fn) {
  try { fn(); passed++; }
  catch (e) { failed++; console.error("FAIL: " + name + "\n      " + e.message); }
}
// approx equality to the cent
function near(a, b, eps) { assert.ok(Math.abs(a - b) <= (eps == null ? 0.005 : eps), `expected ${a} ≈ ${b}`); }

/* -------------------------------------------------------------------------
 * GENERAL WA TRANSFER DUTY (general schedule, tested directly)
 * ---------------------------------------------------------------------- */
const gd = _internal.generalDuty;
test("general duty $0", () => near(gd(0), 0));
test("general duty $120,000", () => near(gd(120000), 2280));
test("general duty $120,001", () => near(gd(120001), 2282.85));
test("general duty $150,000", () => near(gd(150000), 3135));
test("general duty $150,001", () => near(gd(150001), 3138.8));
test("general duty $360,000", () => near(gd(360000), 11115));
test("general duty $360,001", () => near(gd(360001), 11119.75));
test("general duty $725,000", () => near(gd(725000), 28452.5));
test("general duty $725,001", () => near(gd(725001), 28458.15));
test("general duty $800,000", () => near(gd(800000), 32315.5));
test("general duty $1,000,000", () => near(gd(1000000), 42615.5));

/* Residential concessional (owner-occupied, ≤ $200,000) via the public fn */
test("residential concession applies at $200,000 (owner-occ)", () => {
  const d = calculateWATransferDuty({ dutiableValue: 200000, firstHomeOwnerRateEligible: false, ownerOccupied: true });
  near(d, 5032); // 1800 + 800*4.04
});
test("above $200,000 uses general (owner-occ)", () => {
  const d = calculateWATransferDuty({ dutiableValue: 200001, firstHomeOwnerRateEligible: false, ownerOccupied: true });
  near(d, gd(200001));
});

/* -------------------------------------------------------------------------
 * FIRST HOME OWNER RATE
 * ---------------------------------------------------------------------- */
const fho = (v) => calculateWATransferDuty({ dutiableValue: v, firstHomeOwnerRateEligible: true, ownerOccupied: true });
test("FHO duty $599,999", () => near(fho(599999), 0));
test("FHO duty $600,000", () => near(fho(600000), 0));
test("FHO duty $600,001", () => near(fho(600001), 16.15));
test("FHO duty $700,000", () => near(fho(700000), 16150));
test("FHO duty $800,000", () => near(fho(800000), 32300));
test("FHO duty $800,001 → general", () => near(fho(800001), gd(800001)));
test("FHO duty $800,001 = 32,320.65 (general: 28453 + 751×5.15)", () => near(fho(800001), 32320.65));

/* -------------------------------------------------------------------------
 * FHOG inclusion logic
 * ---------------------------------------------------------------------- */
const fhog = _internal.fhogForPrice;
const newPerth = { propertyType: "NEW_COMPLETED_HOME", fhogEligibility: "yes", location: "PERTH_CAPITAL_CITY" };
const newNorth = { propertyType: "NEW_COMPLETED_HOME", fhogEligibility: "yes", location: "OTHER_WA_NORTH_26" };
test("FHOG new Perth $800,000 → $10,000", () => assert.strictEqual(fhog(800000, newPerth), 10000));
test("FHOG new Perth $800,001 → $0", () => assert.strictEqual(fhog(800001, newPerth), 0));
test("FHOG new north $1,000,000 → $10,000", () => assert.strictEqual(fhog(1000000, newNorth), 10000));
test("FHOG new north $1,000,001 → $0", () => assert.strictEqual(fhog(1000001, newNorth), 0));
test("FHOG established with 'yes' selected → $0", () => {
  assert.strictEqual(fhog(700000, { propertyType: "ESTABLISHED_HOME", fhogEligibility: "yes", location: "PERTH_CAPITAL_CITY" }), 0);
});
test("FHOG 'unsure' → $0", () => {
  assert.strictEqual(fhog(700000, { propertyType: "NEW_COMPLETED_HOME", fhogEligibility: "unsure", location: "PERTH_CAPITAL_CITY" }), 0);
});

/* -------------------------------------------------------------------------
 * GOVERNMENT SCHEMES — deposit gate uses CASH only (FHOG must not count)
 * new Perth home, FHO duty eligible (duty $0 ≤ $600k), FHOG eligible, huge capacity
 * ---------------------------------------------------------------------- */
const bigCap = 10000000;
function schemeInputs(pathway, cash) {
  return {
    borrowingCapacity: bigCap, totalCash: cash, location: "PERTH_CAPITAL_CITY",
    propertyType: "NEW_COMPLETED_HOME", pathway,
    firstHomeDutyEligibility: "yes", fhogEligibility: "yes", otherPurchaseCosts: 5000,
    config: M.CALC_CONFIG,
  };
}
test("5% cash exactly meets min saved deposit → feasible", () => {
  const r = _internal.evaluateCandidate(600000, PATHWAY.SCHEME_5, schemeInputs(PATHWAY.SCHEME_5, 30000), M.CALC_CONFIG);
  assert.ok(r.feasible, "should be feasible with cash == 5%");
});
test("5% cash $1 below min → infeasible on MIN_SAVED_DEPOSIT (not loan)", () => {
  const r = _internal.evaluateCandidate(600000, PATHWAY.SCHEME_5, schemeInputs(PATHWAY.SCHEME_5, 29999), M.CALC_CONFIG);
  assert.ok(!r.feasible);
  assert.ok(r.reasons.indexOf("MIN_SAVED_DEPOSIT") !== -1, "reasons: " + r.reasons);
});
test("2% cash exactly meets min saved deposit → feasible", () => {
  const r = _internal.evaluateCandidate(600000, PATHWAY.SCHEME_2, schemeInputs(PATHWAY.SCHEME_2, 12000), M.CALC_CONFIG);
  assert.ok(r.feasible);
});
test("2% cash $1 below min → infeasible on MIN_SAVED_DEPOSIT", () => {
  const r = _internal.evaluateCandidate(600000, PATHWAY.SCHEME_2, schemeInputs(PATHWAY.SCHEME_2, 11999), M.CALC_CONFIG);
  assert.ok(!r.feasible);
  assert.ok(r.reasons.indexOf("MIN_SAVED_DEPOSIT") !== -1, "reasons: " + r.reasons);
});
test("FHOG does not satisfy the saved-deposit requirement", () => {
  // cash below 5% but FHOG would otherwise bridge the gap → still infeasible on deposit
  const r = _internal.evaluateCandidate(600000, PATHWAY.SCHEME_5, schemeInputs(PATHWAY.SCHEME_5, 25000), M.CALC_CONFIG);
  assert.ok(!r.feasible && r.reasons.indexOf("MIN_SAVED_DEPOSIT") !== -1);
});

test("Perth 5% result reaches $850,000 scheme cap", () => {
  const r = calculateMaximumPurchasePrice({
    borrowingCapacity: bigCap, totalCash: 120000, location: "PERTH_CAPITAL_CITY",
    propertyType: "ESTABLISHED_HOME", pathway: PATHWAY.SCHEME_5,
    firstHomeDutyEligibility: "no", fhogEligibility: "no", otherPurchaseCosts: 5000,
  });
  assert.strictEqual(r.primary.maxPrice, 850000);
  assert.strictEqual(r.primary.limitingFactor, "SCHEME_PRICE_CAP");
  assert.strictEqual(r.primary.lmi, 0);
});
test("Other WA 5% result reaches $600,000 scheme cap", () => {
  const r = calculateMaximumPurchasePrice({
    borrowingCapacity: bigCap, totalCash: 120000, location: "OTHER_WA_SOUTH_26",
    propertyType: "ESTABLISHED_HOME", pathway: PATHWAY.SCHEME_5,
    firstHomeDutyEligibility: "no", fhogEligibility: "no", otherPurchaseCosts: 5000,
  });
  assert.strictEqual(r.primary.maxPrice, 600000);
  assert.strictEqual(r.primary.limitingFactor, "SCHEME_PRICE_CAP");
});
test("scheme result carries $0 LMI", () => {
  const r = calculateMaximumPurchasePrice({
    borrowingCapacity: 500000, totalCash: 60000, location: "PERTH_CAPITAL_CITY",
    propertyType: "ESTABLISHED_HOME", pathway: PATHWAY.SCHEME_5,
    firstHomeDutyEligibility: "no", fhogEligibility: "no",
  });
  assert.strictEqual(r.primary.lmi, 0);
});

/* -------------------------------------------------------------------------
 * STANDARD LENDING / LMI
 * ---------------------------------------------------------------------- */
test("80% base LVR → $0 LMI", () => {
  assert.strictEqual(estimateIndicativeLMI({ baseLoanAmount: 400000, propertyValue: 500000 }), 0);
});
test("above 80% LVR → indicative LMI > 0", () => {
  const lmi = estimateIndicativeLMI({ baseLoanAmount: 410000, propertyValue: 500000 }); // 82% LVR
  assert.ok(lmi > 0 && lmi < 410000);
});
test("LMI matches Helia at a captured point ($450k loan, 90% LVR = $8,218.64)", () => {
  near(estimateIndicativeLMI({ baseLoanAmount: 450000, propertyValue: 500000 }), 8218.64, 3);
});
test("LMI rate is flat above $750k (900k loan, 90% LVR uses the top band rate)", () => {
  near(estimateIndicativeLMI({ baseLoanAmount: 900000, propertyValue: 1000000 }), 900000 * 0.0232023, 1);
});
test("standard result constrained by borrowing capacity", () => {
  const r = calculateMaximumPurchasePrice({
    borrowingCapacity: 400000, totalCash: 300000, location: "PERTH_CAPITAL_CITY",
    propertyType: "ESTABLISHED_HOME", pathway: PATHWAY.STANDARD,
    firstHomeDutyEligibility: "no", fhogEligibility: "no",
  });
  assert.ok(r.primary.feasible);
  assert.ok(["BORROWING_CAPACITY", "LVR_CAP"].indexOf(r.primary.limitingFactor) !== -1, r.primary.limitingFactor);
  assert.ok(r.primary.totalLoan <= 400000 + 1, "total loan within capacity");
});
test("standard result constrained by available cash", () => {
  const r = calculateMaximumPurchasePrice({
    borrowingCapacity: 5000000, totalCash: 40000, location: "PERTH_CAPITAL_CITY",
    propertyType: "ESTABLISHED_HOME", pathway: PATHWAY.STANDARD,
    firstHomeDutyEligibility: "no", fhogEligibility: "no",
  });
  assert.ok(r.primary.feasible);
  assert.ok(r.primary.totalLvr <= 0.97 + 1e-9, "LVR within 97%");
  assert.ok(["LVR_CAP", "AVAILABLE_CASH"].indexOf(r.primary.limitingFactor) !== -1, r.primary.limitingFactor);
});
test("capitalised LMI keeps total LVR within 97%", () => {
  const r = calculateMaximumPurchasePrice({
    borrowingCapacity: 5000000, totalCash: 45000, location: "PERTH_CAPITAL_CITY",
    propertyType: "ESTABLISHED_HOME", pathway: PATHWAY.STANDARD,
    firstHomeDutyEligibility: "no", fhogEligibility: "no",
  });
  assert.ok(r.primary.totalLvr <= 0.97 + 1e-9);
});

/* -------------------------------------------------------------------------
 * SOLVER behaviour
 * ---------------------------------------------------------------------- */
test("headline rounds down to nearest $1,000", () => {
  const r = calculateMaximumPurchasePrice({
    borrowingCapacity: 620000, totalCash: 88000, location: "PERTH_CAPITAL_CITY",
    propertyType: "ESTABLISHED_HOME", pathway: PATHWAY.STANDARD,
    firstHomeDutyEligibility: "no", fhogEligibility: "no",
  });
  assert.strictEqual(r.primary.headlinePrice % 1000, 0);
  assert.ok(r.primary.headlinePrice <= r.primary.maxPrice);
  assert.ok(r.primary.maxPrice - r.primary.headlinePrice < 1000);
});
test("no NaN / Infinity anywhere in a result", () => {
  const r = calculateMaximumPurchasePrice({
    borrowingCapacity: 700000, totalCash: 90000, location: "PERTH_CAPITAL_CITY",
    propertyType: "NEW_COMPLETED_HOME", pathway: PATHWAY.SCHEME_5,
    firstHomeDutyEligibility: "yes", fhogEligibility: "yes",
  });
  const nums = [r.primary, r.secondary].filter(Boolean).flatMap((p) => [
    p.maxPrice, p.headlinePrice, p.duty, p.fhog, p.baseLoan, p.lmi, p.totalLoan, p.baseLvr, p.totalLvr, p.depositContribution, p.remainingCash,
  ]);
  nums.forEach((n) => assert.ok(Number.isFinite(n), "non-finite value: " + n));
});
test("stable across the $800,000 discontinuity (FHO duty + FHOG)", () => {
  for (let p = 799000; p <= 801000; p += 500) {
    const r = _internal.evaluateCandidate(p, PATHWAY.STANDARD, {
      borrowingCapacity: 5000000, totalCash: 200000, location: "PERTH_CAPITAL_CITY",
      propertyType: "NEW_COMPLETED_HOME", fhogEligibility: "yes",
      firstHomeDutyEligibility: "yes", otherPurchaseCosts: 5000,
    }, M.CALC_CONFIG);
    assert.ok(Number.isFinite(r.duty) && Number.isFinite(r.totalLvr));
  }
});
test("no infinite loop / terminates and monotonic feasibility", () => {
  const inp = {
    borrowingCapacity: 800000, totalCash: 100000, location: "PERTH_CAPITAL_CITY",
    propertyType: "ESTABLISHED_HOME", firstHomeDutyEligibility: "no", fhogEligibility: "no", otherPurchaseCosts: 5000, config: M.CALC_CONFIG,
  };
  const r = calculateMaximumPurchasePrice(Object.assign({ pathway: PATHWAY.STANDARD }, inp));
  const max = r.primary.maxPrice;
  assert.ok(_internal.evaluateCandidate(max, PATHWAY.STANDARD, inp, M.CALC_CONFIG).feasible, "max feasible");
  assert.ok(!_internal.evaluateCandidate(max + 1000, PATHWAY.STANDARD, inp, M.CALC_CONFIG).feasible, "past max infeasible");
});

/* -------------------------------------------------------------------------
 * VALIDATION / EDGE CASES
 * ---------------------------------------------------------------------- */
test("blank / zero inputs → not ok, friendly message", () => {
  const r = calculateMaximumPurchasePrice({ borrowingCapacity: 0, totalCash: 0, location: "PERTH_CAPITAL_CITY", propertyType: "ESTABLISHED_HOME", pathway: PATHWAY.STANDARD });
  assert.strictEqual(r.ok, false);
});
test("negative inputs are clamped, never negative outputs", () => {
  const r = calculateMaximumPurchasePrice({
    borrowingCapacity: -100, totalCash: -50, location: "PERTH_CAPITAL_CITY",
    propertyType: "ESTABLISHED_HOME", pathway: PATHWAY.STANDARD,
  });
  assert.strictEqual(r.ok, false); // both clamp to 0
});
test("scheme BELOW the cap hides the standard comparison", () => {
  // capacity-limited well under the $850k Perth cap -> no secondary
  const r = calculateMaximumPurchasePrice({
    borrowingCapacity: 700000, totalCash: 90000, location: "PERTH_CAPITAL_CITY",
    propertyType: "ESTABLISHED_HOME", pathway: PATHWAY.SCHEME_5,
    firstHomeDutyEligibility: "no", fhogEligibility: "no",
  });
  assert.notStrictEqual(r.primary.limitingFactor, "SCHEME_PRICE_CAP");
  assert.strictEqual(r.secondary, null);
});
test("scheme AT the cap shows the standard comparison", () => {
  const r = calculateMaximumPurchasePrice({
    borrowingCapacity: bigCap, totalCash: 120000, location: "PERTH_CAPITAL_CITY",
    propertyType: "ESTABLISHED_HOME", pathway: PATHWAY.SCHEME_5,
    firstHomeDutyEligibility: "no", fhogEligibility: "no",
  });
  assert.strictEqual(r.primary.limitingFactor, "SCHEME_PRICE_CAP");
  assert.ok(r.secondary && r.secondary.pathway === PATHWAY.STANDARD);
});
test("duty 'unsure' adds an explanatory message", () => {
  const r = calculateMaximumPurchasePrice({
    borrowingCapacity: 700000, totalCash: 90000, location: "PERTH_CAPITAL_CITY",
    propertyType: "ESTABLISHED_HOME", pathway: PATHWAY.STANDARD,
    firstHomeDutyEligibility: "unsure", fhogEligibility: "no",
  });
  assert.ok(r.messages.some((m) => /standard duty estimate/i.test(m)));
});
test("values with cents are handled", () => {
  const r = calculateMaximumPurchasePrice({
    borrowingCapacity: 650000.55, totalCash: 90000.99, location: "PERTH_CAPITAL_CITY",
    propertyType: "ESTABLISHED_HOME", pathway: PATHWAY.STANDARD,
    firstHomeDutyEligibility: "no", fhogEligibility: "no",
  });
  assert.ok(r.ok && Number.isFinite(r.primary.maxPrice));
});

/* -------------------------------------------------------------------------
 * DEBT CONSOLIDATION
 * ---------------------------------------------------------------------- */
const { consolidateDebts, levelRepayment, monthsToClear } = M;
test("level repayment: $600,000 at 6% over 30 years is $3,597.30", () => near(levelRepayment(600000, 6, 360), 3597.30, 0.01));
test("level repayment at 0% is straight-line", () => near(levelRepayment(12000, 0, 12), 1000));
test("months to clear: $10,000 at 20% paying $300 is about 49 months", () => near(monthsToClear(10000, 20, 300), 49.06, 0.1));
test("months to clear is Infinity when the payment does not cover interest", () => assert.strictEqual(monthsToClear(10000, 20, 100), Infinity));
test("months to clear round-trips the level repayment", () => near(monthsToClear(400000, 6.5, levelRepayment(400000, 6.5, 300)), 300, 0.01));

const sample = { home: { balance: 550000, rate: 6.25, years: 25 }, costs: 800,
  debts: [ { label: "Credit card", balance: 15000, rate: 20.5, repayment: 450 },
           { label: "Personal loan", balance: 20000, rate: 12.5, repayment: 475 },
           { label: "Car loan", balance: 25000, rate: 9.3, repayment: 520 } ] };
const r = consolidateDebts(sample);
test("consolidation: result is ok with inputs", () => assert.ok(r.ok));
test("consolidation: new balance adds debts and costs", () => near(r.newBalance, 550000 + 60000 + 800));
test("consolidation: minimum repayment is lower than today's total", () => assert.ok(r.minimum.monthly < r.before.monthly));
test("consolidation: minimum repayments cost more interest over the term", () => assert.ok(r.minimum.interest > r.before.interest));
test("consolidation: keeping repayments unchanged clears the loan sooner than the term", () => assert.ok(r.same.months < r.home.months));
test("consolidation: keeping repayments unchanged costs less interest than minimum", () => assert.ok(r.same.interest < r.minimum.interest));
test("consolidation: split loan sits between minimum and unchanged on interest", () => assert.ok(r.split.interest > r.same.interest && r.split.interest < r.minimum.interest));
test("consolidation: each debt row reports months and interest", () => assert.ok(r.debts.every((d) => isFinite(d.months) && d.interest > 0)));
test("consolidation: a debt whose repayment never covers interest is flagged", () => {
  const x = consolidateDebts({ home: { balance: 500000, rate: 6, years: 20 }, debts: [{ balance: 10000, rate: 22, repayment: 150 }] });
  assert.ok(x.debts[0].neverClears && x.before.anyNeverClears);
});
test("consolidation: actual home repayment above schedule shortens the before path", () => {
  const base = { home: { balance: 500000, rate: 6, years: 20 }, debts: [{ balance: 10000, rate: 22, repayment: 300 }] };
  const sched = consolidateDebts(base);
  const paid = consolidateDebts({ ...base, home: { ...base.home, repayment: 4500 } });
  assert.ok(paid.home.usedActual);
  assert.ok(paid.home.months < sched.home.months);
  assert.ok(paid.before.interest < sched.before.interest);
  assert.ok(Math.abs(paid.before.monthly - (4500 + 300)) < 1e-6);
  assert.ok(Math.abs(paid.freed - (4800 - paid.minimum.monthly)) < 1e-6);
});
test("consolidation: actual home repayment below schedule falls back to the schedule", () => {
  const base = { home: { balance: 500000, rate: 6, years: 20 }, debts: [{ balance: 10000, rate: 22, repayment: 300 }] };
  const sched = consolidateDebts(base);
  const low = consolidateDebts({ ...base, home: { ...base.home, repayment: 1000 } });
  assert.strictEqual(low.home.usedActual, false);
  assert.ok(Math.abs(low.home.monthly - sched.home.monthly) < 1e-9);
  assert.ok(Math.abs(low.debtRepayments - 300) < 1e-9);
});
test("consolidation: no debts means not ok", () => assert.strictEqual(consolidateDebts({ home: { balance: 500000, rate: 6, years: 20 }, debts: [] }).ok, false));
test("consolidation: zero-rate debt is handled", () => {
  const x = consolidateDebts({ home: { balance: 500000, rate: 6, years: 20 }, debts: [{ balance: 6000, rate: 0, repayment: 250 }] });
  assert.ok(x.ok && near(x.debts[0].months, 24) === undefined);
});

/* -------------------------------------------------------------------------
 * INVESTMENT PROPERTY COST (WA)
 * ---------------------------------------------------------------------- */
const { investmentPropertyCost, waLandTax, marginalTaxRate, incomeTax } = M;
test("land tax: nil at and below $300,000", () => { assert.strictEqual(waLandTax(300000).total, 0); assert.strictEqual(waLandTax(250000).applies, false); });
test("land tax: flat $300 band plus MRIT just over threshold", () => { const r = waLandTax(300001); near(r.landTax, 300); near(r.mrit, 0.0014); });
test("land tax: $420,000 is $300 + MRIT $168", () => { const r = waLandTax(420000); near(r.landTax, 300); near(r.mrit, 168); near(r.total, 468); });
test("land tax: $600,000 is $750 + MRIT $420", () => { const r = waLandTax(600000); near(r.landTax, 750); near(r.mrit, 420); });
test("land tax: $1,000,000 band edge is $1,750", () => near(waLandTax(1000000).landTax, 1750));
test("land tax: $1,400,000 is $1,750 + 0.9% of $400,000", () => near(waLandTax(1400000).landTax, 1750 + 3600));
test("land tax: $1,800,000 band edge is $8,950", () => near(waLandTax(1800000).landTax, 8950));
test("land tax: no MRIT outside the metro area", () => near(waLandTax(600000, { metro: false }).mrit, 0));
test("tax: 2026-27 tax on $100,000 is $22,520 incl Medicare", () => near(incomeTax(100000, "2026-27"), 22520));
test("tax: 2027-28 second bracket drops to 14%", () => near(incomeTax(45000, "2027-28"), 26800 * 0.14 + 45000 * 0.02));
test("tax: marginal rate $100,000 is 32% incl Medicare", () => near(marginalTaxRate(100000, "2026-27"), 0.32));
test("tax: marginal rate $200,000 is 47%", () => near(marginalTaxRate(200000, "2026-27"), 0.47));
test("tax: below the tax-free threshold pays nothing", () => assert.strictEqual(incomeTax(18000, "2026-27"), 0));

const IP = {
  price: 650000, propertyType: "house", build: "established", gearing: "afterCutover", weeklyRent: 650, landValue: 292500,
  fundingType: "savings", deposit: 130000, rate: 7, repayType: "IO", termYears: 30, ioYears: 5,
  costs: { councilRates: 1900, water: 1300, insurance: 2100, strata: 0, managementPct: 9, lettingWeeks: 2, lettingEveryYears: 2,
    maintenance: 6500, vacancyWeeks: 2, includeLandTax: true, conveyancing: 2000, inspections: 600, loanFees: 1000 },
  taxableIncome: 100000, depreciation: 1500,
};
test("invest: uses the general (investor) duty rate", () => near(investmentPropertyCost(IP).upfront.duty, gd(650000)));
test("invest: cash to settle is deposit plus duty and costs", () => { const r = investmentPropertyCost(IP); near(r.upfront.cash, 130000 + gd(650000) + 2000 + 600 + 1000); });
test("invest: 80% LVR has no LMI, loan is price less deposit", () => { const r = investmentPropertyCost(IP); near(r.lmi, 0); near(r.loan, 520000); });
test("invest: 90% LVR adds capitalised LMI", () => { const r = investmentPropertyCost({ ...IP, deposit: 65000 }); assert.ok(r.lmi > 0); near(r.loan, 585000 + r.lmi); });
test("invest: interest-only year one interest equals loan x rate", () => near(investmentPropertyCost(IP).lines[0].amount, 520000 * 0.07));
test("invest: rent received drops by the vacancy weeks", () => near(investmentPropertyCost(IP).rent.received, 650 * 50));
test("invest: management is a percentage of rent received", () => near(investmentPropertyCost(IP).lines.find((l) => l.key === "management").amount, 650 * 50 * 0.09));
test("invest: letting fee spreads two weeks over two years", () => near(investmentPropertyCost(IP).lines.find((l) => l.key === "letting").amount, 650));
test("invest: cash gap is rent received less everything out", () => { const r = investmentPropertyCost(IP); near(r.cashGap, r.rent.received - r.cashOut); near(r.cashGapWeekly * 52, r.cashGap); });
test("invest: land tax line appears once the land value clears the threshold", () => {
  const r = investmentPropertyCost({ ...IP, landValue: 600000 });
  near(r.lines.find((l) => l.key === "landTax").amount, 1170);
  assert.strictEqual(investmentPropertyCost(IP).lines.some((l) => l.key === "landTax"), false);
});
test("invest: land tax can be switched off", () => assert.strictEqual(investmentPropertyCost({ ...IP, landValue: 600000, costs: { ...IP.costs, includeLandTax: false } }).lines.some((l) => l.key === "landTax"), false));
test("invest: afterCutover quarantines the loss, no tax benefit, loss carried forward", () => {
  const r = investmentPropertyCost(IP);
  assert.ok(r.taxableResult < 0);
  near(r.tax.benefitNow, 0); near(r.tax.benefitLater, 0); near(r.tax.carriedForward, -r.taxableResult); near(r.afterTaxGap, r.cashGap);
});
test("invest: newBuild and heldBefore get the full deduction at the marginal rate", () => {
  const n = investmentPropertyCost({ ...IP, gearing: "newBuild" }), h = investmentPropertyCost({ ...IP, gearing: "heldBefore" });
  const expected = incomeTax(100000, "2027-28") - incomeTax(100000 + n.taxableResult, "2027-28");
  near(n.tax.benefitLater, expected); near(h.tax.benefitLater, expected); near(n.afterTaxGap, n.cashGap + expected); near(n.tax.carriedForward, 0);
});
test("invest: beforeCutover is geared this year only, headline uses the later rule", () => {
  const r = investmentPropertyCost({ ...IP, gearing: "beforeCutover" });
  assert.ok(r.tax.benefitNow > 0); near(r.tax.benefitLater, 0); near(r.afterTaxGap, r.cashGap); assert.ok(r.tax.carriedForward > 0);
});
test("invest: a positively geared property pays tax on the profit under every rule", () => {
  const p = { ...IP, weeklyRent: 1500 };
  ["afterCutover", "beforeCutover", "newBuild", "heldBefore"].forEach((g) => {
    const r = investmentPropertyCost({ ...p, gearing: g });
    assert.ok(r.taxableResult > 0, g); assert.ok(r.tax.benefitLater < 0, g); near(r.tax.carriedForward, 0); near(r.afterTaxGap, r.cashGap + r.tax.benefitLater);
  });
});
test("invest: depreciation deepens the tax loss but not the cash gap", () => {
  const a = investmentPropertyCost({ ...IP, gearing: "newBuild", depreciation: 0 }), b = investmentPropertyCost({ ...IP, gearing: "newBuild", depreciation: 8000 });
  near(a.cashGap, b.cashGap); near(a.taxableResult - b.taxableResult, 8000); assert.ok(b.tax.benefitLater > a.tax.benefitLater);
});
test("invest: break-even rent zeroes the cash gap", () => {
  const r = investmentPropertyCost(IP);
  const z = investmentPropertyCost({ ...IP, weeklyRent: r.breakEvenRent });
  near(z.cashGap, 0, 0.5);
});
test("invest: principal and interest year one splits interest and principal", () => {
  const r = investmentPropertyCost({ ...IP, repayType: "PI" });
  near(r.lines[0].amount + r.lines[1].amount, r.repay.monthly * 12, 0.01);
  assert.ok(r.lines[0].amount < 520000 * 0.07 && r.lines[0].amount > 520000 * 0.069);
});
test("invest: IO repayment steps up to P&I over the remaining term", () => {
  const r = investmentPropertyCost(IP);
  near(r.repay.piAfterIO, M.levelRepayment(520000, 7, 300));
});
test("invest: equity path borrows 80% of the new property plus the rest from usable equity", () => {
  const r = investmentPropertyCost({ ...IP, fundingType: "equity", homeValue: 900000, homeLoan: 400000 });
  near(r.equity.usable, 320000); near(r.equity.shortfall, 0); near(r.upfront.cash, 0); near(r.loan, 650000 + r.upfront.total);
});
test("invest: equity path reports a shortfall when usable equity is thin", () => {
  const r = investmentPropertyCost({ ...IP, fundingType: "equity", homeValue: 700000, homeLoan: 500000 });
  near(r.equity.usable, 60000); near(r.equity.shortfall, 650000 + r.upfront.total - 520000 - 60000); near(r.upfront.cash, r.equity.shortfall);
});
test("invest: gross yield is annual rent over price", () => near(investmentPropertyCost(IP).grossYield, 650 * 52 / 650000));
test("invest: month-by-month simulation of year one matches the P&I interest", () => {
  const r = investmentPropertyCost({ ...IP, repayType: "PI" });
  let bal = 520000, interest = 0; const pay = M.levelRepayment(520000, 7, 360);
  for (let i = 0; i < 12; i++) { const it = bal * 0.07 / 12; interest += it; bal -= pay - it; }
  near(r.lines[0].amount, interest, 0.01);
});
test("invest: zero price is not ok", () => assert.strictEqual(investmentPropertyCost({ ...IP, price: 0 }).ok, false));

/* -------------------------------------------------------------------------- */
console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed === 0 ? 0 : 1);

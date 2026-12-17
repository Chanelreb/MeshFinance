/* Calculators, interactive tools driven by a `kind` prop.
   kind: "loan-repayment" | "interest-only" | "stamp-duty" | "borrowing-power" | "savings" | "extra-repayment" | "how-long" | "offset-vs-redraw" | "debt-consolidation" | "investment-property" | ...
   Slider = range slider + typed number input (module scope so inputs keep focus across re-renders). */
function CalculatorScreen({ onNav, kind = "loan-repayment" }) {
  const DS = window.MeshFinanceDesignSystem_5c98d0;
  const { Card, Button, Badge, Alert } = DS;
  const { ArrowRight, Check: CheckIcon } = window.MeshIcons;
  const { useState } = React;
  const isMobile = window.useIsMobile();
  const fmt = (v) => "$" + Math.round(v).toLocaleString("en-AU");

  if (kind === "loan-repayment" || kind === "interest-only") {
    const [amount, setAmount] = useState(550000);
    const [rate, setRate] = useState(6.2);
    const [term, setTerm] = useState(30);
    const [freq, setFreq] = useState("monthly");
    const [repayType, setRepayType] = useState(kind === "interest-only" ? "IO" : "PI");
    const [ioTerm, setIoTerm] = useState(5);
    const isIO = repayType === "IO";
    const periodsPerYear = freq === "monthly" ? 12 : 26;
    const r = rate/100/periodsPerYear;

    // Principal & interest over the full term
    const piN = term*periodsPerYear;
    const piRepay = r>0 ? amount * r / (1-Math.pow(1+r,-piN)) : amount/piN;
    const totalPaid = piRepay*piN;

    // Interest only during the IO period, then P&I over the remaining term
    const ioRepay = amount * r;
    const afterN = Math.max(term - ioTerm, 1) * periodsPerYear;
    const piAfter = r>0 ? amount * r / (1-Math.pow(1+r,-afterN)) : amount/afterN;

    return (
      <Shell onNav={onNav} badge="Calculator" title="Home Loan Repayment Calculator"
        lead="Estimate your repayments for a principal and interest or interest-only home loan, based on your loan amount, rate and term."
        note={isIO
          ? "This is an indicative estimate only and not an offer of credit. During the interest-only period your loan balance does not reduce, so repayments step up once principal and interest begins."
          : "This is an indicative estimate only and not an offer of credit."}>
        <div style={{...c.layout, ...(isMobile ? c.layoutMobile : {})}}>
          <Card elevation="shadow" style={{padding:28}}>
            <Slider label="Loan amount" value={amount} set={setAmount} min={100000} max={2000000} step={10000} prefix="$"/>
            <Slider label="Interest rate" value={rate} set={setRate} min={4} max={9} step={0.1} suffix="% p.a."/>
            <Slider label="Loan term" value={term} set={setTerm} min={10} max={30} step={1} suffix="years"/>
            <div style={c.field}>
              <label style={c.label}>Repayment type</label>
              <div style={c.toggleRow}>
                {[["PI","Principal & interest"],["IO","Interest only"]].map(([val,lbl])=>(
                  <button key={val} type="button" onClick={()=>setRepayType(val)} style={{...c.toggleBtn, ...(repayType===val?c.toggleBtnActive:{})}}>{lbl}</button>
                ))}
              </div>
            </div>
            {isIO && <Slider label="Interest-only period" value={ioTerm} set={setIoTerm} min={1} max={5} step={1} suffix="years"/>}
            <div style={c.field}>
              <label style={c.label}>Repayment frequency</label>
              <div style={c.toggleRow}>
                {["monthly","fortnightly"].map(f=>(
                  <button key={f} type="button" onClick={()=>setFreq(f)} style={{...c.toggleBtn, ...(freq===f?c.toggleBtnActive:{})}}>{f}</button>
                ))}
              </div>
            </div>
          </Card>
          {isIO ? (
            <ResultCard onNav={onNav} label={`Interest-only ${freq} repayment`} big={fmt(ioRepay)}
              sub="Interest only. Your loan balance doesn't reduce during this period."
              stats={[{v:fmt(piAfter),l:`P&I repayment after year ${ioTerm}`},{v:fmt(amount),l:"Loan amount stays the same"}]}/>
          ) : (
            <ResultCard onNav={onNav} label={`Estimated ${freq} repayment`} big={fmt(piRepay)}
              sub="Principal and interest (P&I) repayment"
              stats={[{v:fmt(totalPaid),l:"Total repaid over term"},{v:fmt(totalPaid-amount),l:"Total interest"}]}/>
          )}
        </div>
      </Shell>
    );
  }

  if (kind === "stamp-duty") {
    return (
      <Shell onNav={onNav} badge="Calculator" title="Stamp Duty Calculator" lead="The stamp duty decoder, know roughly what you'll need to budget for based on property value and buyer type.">
        <Card elevation="shadow" style={{padding:0, overflow:"hidden"}}>
          <iframe
            title="Stamp Duty Calculator"
            src="https://www.visionabacus.net/Tools/B3/SuiteA/A200/Stamp_Duty_Calculator/MeshFinance"
            style={c.embedFrame}
            loading="lazy"
          />
        </Card>
      </Shell>
    );
  }

  if (kind === "funding-position") {
    const { Coins, Home } = window.MeshIcons;
    const [price, setPrice] = useState(650000);
    const [firstHome, setFirstHome] = useState("no");
    const [mode, setMode] = useState("deposit");
    const [depositInput, setDepositInput] = useState(130000);
    const [loanInput, setLoanInput] = useState(520000);

    const P = Math.max(Number(price) || 0, 0);
    // Deposit + loan always equal the purchase price; enter one, derive the other.
    let deposit, loan;
    if (mode === "deposit") {
      deposit = Math.min(Math.max(Number(depositInput) || 0, 0), P);
      loan = Math.max(P - deposit, 0);
    } else {
      loan = Math.min(Math.max(Number(loanInput) || 0, 0), P);
      deposit = Math.max(P - loan, 0);
    }
    // WA stamp duty (reuses the tested engine); first home buyers get the FHO rate.
    const duty = window.MeshCalc.calculateWATransferDuty({ dutiableValue: P, firstHomeOwnerRateEligible: firstHome === "yes", ownerOccupied: true });
    const fees = 5000;
    const cashToComplete = deposit + duty + fees; // client cash needed at settlement
    const totalFunds = P + duty + fees;           // total funds (loan + cash)
    const lvr = P > 0 ? (loan / P) * 100 : 0;

    const FP_YESNO = [{ value: "yes", label: "Yes" }, { value: "no", label: "No" }];
    const FP_MODE = [{ value: "deposit", label: "My deposit" }, { value: "loan", label: "My loan amount" }];

    const fpRow = (label, value, strong) => (
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 12,
        padding: strong ? "12px 0 0" : "7px 0",
        borderTop: strong ? "1px solid var(--border-subtle)" : "none", marginTop: strong ? 6 : 0 }}>
        <span style={{ fontSize: strong ? 15 : 14, color: strong ? "var(--navy-700)" : "var(--text-muted)", fontWeight: strong ? 700 : 500 }}>{label}</span>
        <span style={{ fontSize: strong ? 22 : 15, fontWeight: strong ? 800 : 600, color: "var(--navy-700)",
          fontFamily: strong ? "var(--font-display)" : "inherit", letterSpacing: strong ? "-.02em" : "normal" }}>{value}</span>
      </div>
    );
    const fpStat = { background: "var(--blue-50)", borderRadius: 12, padding: "13px 15px" };
    const fpStatV = { fontSize: 22, fontWeight: 800, fontFamily: "var(--font-display)", color: "var(--navy-700)", letterSpacing: "-.02em", lineHeight: 1.1 };
    const fpStatL = { fontSize: 12.5, color: "var(--text-muted)", fontWeight: 600, marginTop: 2 };

    return (
      <Shell onNav={onNav} badge="Calculator" title="Funding Position Calculator"
        lead="See your funding position for a WA purchase. Enter the price and either your deposit or your loan, and we'll work out the other, plus stamp duty and costs, so you know the cash you'll need to complete.">
        <style>{MP_STYLE_CSS}</style>
        <div style={{ ...mp.layout, ...(isMobile ? mp.layoutMobile : {}) }}>
          <Card elevation="shadow" style={{ padding: "24px 26px" }}>
            <div style={{ display: "grid", gap: 20 }}>
              <MoneyField id="fp-price" label="Purchase price" value={price} onChange={setPrice}
                helper="The price you expect to pay for the property." icon={<Home width={19} height={19}/>}/>
              <MPToggle legend="Are you a first home buyer?" name="fp-fhb" options={FP_YESNO} value={firstHome} onChange={setFirstHome}
                helper="First home buyers may qualify for the WA first home owner rate of duty, which can reduce or remove stamp duty."/>
              <MPToggle legend="Which will you enter?" name="fp-mode" options={FP_MODE} value={mode} onChange={setMode}
                helper="Enter one and we'll work out the other. Your deposit plus your loan equals the purchase price."/>
              {mode === "deposit"
                ? <MoneyField id="fp-deposit" label="Your deposit" value={depositInput} onChange={setDepositInput}
                    helper="The cash you'll put towards the purchase price." icon={<Coins width={19} height={19}/>}/>
                : <MoneyField id="fp-loan" label="Your loan amount" value={loanInput} onChange={setLoanInput}
                    helper="The amount you plan to borrow." icon={<Coins width={19} height={19}/>}/>}
            </div>
          </Card>

          <div style={mp.resultCard} aria-live="polite">
            <div style={mp.resultLabel}><span style={mp.resultLabelIcon} aria-hidden="true"><Coins width={24} height={24}/></span><span style={mp.legendText}>Your Funding Position</span></div>
            <div style={{ padding: "20px 22px" }}>
              {P <= 0 ? (
                <p style={{ fontSize: 15, color: "var(--text-muted)", margin: 0 }}>Enter a purchase price to see your funding position.</p>
              ) : (
                <React.Fragment>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                    <div style={fpStat}><div style={fpStatV}>{fmt(loan)}</div><div style={fpStatL}>Loan amount</div></div>
                    <div style={fpStat}><div style={fpStatV}>{fmt(deposit)}</div><div style={fpStatL}>Deposit</div></div>
                  </div>
                  <div style={{ fontSize: 12.5, color: "var(--text-muted)", margin: "9px 0 12px" }}>Loan-to-value ratio (LVR): {lvr.toFixed(1)}%</div>
                  {fpRow("Purchase price", fmt(P))}
                  {fpRow("Stamp duty" + (firstHome === "yes" ? " (first home rate)" : ""), fmt(duty))}
                  {fpRow("Fees & costs", fmt(fees))}
                  {fpRow("Cash to complete", fmt(cashToComplete), true)}
                  <p style={{ fontSize: 12.5, color: "var(--text-muted)", margin: "8px 0 0" }}>Your deposit plus stamp duty and costs. Total funds required, including the loan, are {fmt(totalFunds)}.</p>
                  <div style={{ marginTop: 16 }}>
                    <Button block size="lg" onClick={() => onNav("contact")} iconRight={<ArrowRight width={18} height={18}/>}>Check this with Mesh Finance</Button>
                  </div>
                </React.Fragment>
              )}
            </div>
          </div>
        </div>
        <p style={{ fontSize: 12.5, lineHeight: 1.55, color: "var(--text-subtle)", marginTop: 20 }}>
          Stamp duty is estimated using WA transfer duty rates and your first home buyer selection. A flat $5,000 is allowed for fees and costs as a guide only, and does not include Lenders Mortgage Insurance. This is a general estimate, not a loan approval, credit assessment or quote for stamp duty. Actual duty, costs, LMI and eligibility depend on RevenueWA, your lender and your circumstances. Confirm the figures with Mesh Finance.
        </p>
      </Shell>
    );
  }

  if (kind === "equity") {
    const { Coins, Home, ArrowRight } = window.MeshIcons;
    const [value, setValue] = useState(750000);
    const [loan, setLoan] = useState(450000);

    const V = Math.max(Number(value) || 0, 0);
    const L = Math.max(Number(loan) || 0, 0);
    const totalEquity = V - L;
    const usable80 = Math.max(V * 0.8 - L, 0);
    const usable90 = Math.max(V * 0.9 - L, 0);
    const lvr = V > 0 ? (L / V) * 100 : 0;
    const hasEquity = V > 0 && totalEquity > 0;

    // Stacked bar: how the property value splits (fractions that sum to 1).
    const loanFrac = V > 0 ? Math.min(L / V, 1) : 0;
    const usable80Frac = V > 0 ? Math.max(0, 0.8 - L / V) : 0;
    const reserveFrac = Math.max(0, 1 - loanFrac - usable80Frac);

    const pct = (n) => n.toFixed(1) + "%";
    const eqStat = { background: "var(--blue-50)", borderRadius: 12, padding: "13px 15px" };
    const eqStatV = { fontSize: 22, fontWeight: 800, fontFamily: "var(--font-display)", color: "var(--navy-700)", letterSpacing: "-.02em", lineHeight: 1.1 };
    const eqStatL = { fontSize: 12.5, color: "var(--text-muted)", fontWeight: 600, marginTop: 2 };
    const seg = (w, bg) => ({ width: (w * 100) + "%", background: bg, height: "100%" });
    const legendRow = (color, label, amount) => (
      <div style={{ display: "flex", alignItems: "center", gap: 9, fontSize: 13 }}>
        <span style={{ width: 12, height: 12, borderRadius: 3, background: color, flex: "none" }}/>
        <span style={{ color: "var(--text-body)", flex: 1 }}>{label}</span>
        <span style={{ fontWeight: 700, color: "var(--navy-700)" }}>{amount}</span>
      </div>
    );

    return (
      <Shell onNav={onNav} badge="Calculator" title="Home Equity Calculator"
        lead="See how much equity you have in your home, and how much of it you may actually be able to use. Enter your property value and current loan balance.">
        <style>{MP_STYLE_CSS}</style>
        <div style={{ ...mp.layout, ...(isMobile ? mp.layoutMobile : {}) }}>
          <Card elevation="shadow" style={{ padding: "24px 26px" }}>
            <div style={{ display: "grid", gap: 20 }}>
              <MoneyField id="eq-value" label="Estimated property value" value={value} onChange={setValue}
                helper="What your property is worth today. Not sure? Get a free property report below." icon={<Home width={19} height={19}/>}/>
              <MoneyField id="eq-loan" label="Current loan balance" value={loan} onChange={setLoan}
                helper="How much you still owe on your home loan." icon={<Coins width={19} height={19}/>}/>
            </div>
          </Card>

          <div style={mp.resultCard} aria-live="polite">
            <div style={mp.resultLabel}><span style={mp.resultLabelIcon} aria-hidden="true"><Coins width={24} height={24}/></span><span style={mp.legendText}>Your Equity</span></div>
            <div style={{ padding: "20px 22px" }}>
              {V <= 0 ? (
                <p style={{ fontSize: 15, color: "var(--text-muted)", margin: 0 }}>Enter your property value to see your equity.</p>
              ) : !hasEquity ? (
                <p style={{ fontSize: 15, color: "var(--text-muted)", margin: 0 }}>Your loan balance is currently the same as or more than the property value, so there isn't usable equity yet. As you pay your loan down or your property grows in value, equity builds.</p>
              ) : (
                <React.Fragment>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                    <div style={eqStat}><div style={eqStatV}>{fmt(totalEquity)}</div><div style={eqStatL}>Total equity</div></div>
                    <div style={eqStat}><div style={eqStatV}>{pct(lvr)}</div><div style={eqStatL}>Current LVR</div></div>
                  </div>

                  <div style={{ marginTop: 16 }}>
                    <div style={{ display: "flex", height: 34, borderRadius: 8, overflow: "hidden", border: "1px solid var(--border-subtle)" }}>
                      <div style={seg(loanFrac, "var(--navy-700)")}/>
                      <div style={seg(usable80Frac, "var(--green-500)")}/>
                      <div style={seg(reserveFrac, "var(--amber-500)")}/>
                    </div>
                    <div style={{ display: "grid", gap: 6, marginTop: 12 }}>
                      {legendRow("var(--navy-700)", "Owed to your lender", fmt(Math.min(L, V)))}
                      {legendRow("var(--green-500)", "Usable equity (to 80% LVR)", fmt(usable80))}
                      {legendRow("var(--amber-500)", "Held back by the lender", fmt(reserveFrac * V))}
                    </div>
                    <p style={{ fontSize: 12.5, color: "var(--text-muted)", margin: "10px 0 0" }}>You can't use 100% of your equity. Lenders keep a buffer and generally lend up to 80% of the property's value without LMI.</p>
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginTop: 16 }}>
                    <div style={eqStat}><div style={eqStatV}>{fmt(usable80)}</div><div style={eqStatL}>Usable equity to 80% LVR</div></div>
                    <div style={eqStat}><div style={eqStatV}>{fmt(usable90)}</div><div style={eqStatL}>Usable equity to 90% LVR (LMI likely)</div></div>
                  </div>
                  <p style={{ fontSize: 12.5, color: "var(--text-muted)", margin: "10px 0 0" }}>Going above 80% can unlock more of your equity but usually means paying Lenders Mortgage Insurance (LMI), which adds a cost.</p>

                  <div style={{ marginTop: 16, display: "grid", gap: 10 }}>
                    <Button block size="lg" onClick={() => onNav("property-profile-report")} iconRight={<ArrowRight width={18} height={18}/>} style={{ whiteSpace: "normal", lineHeight: 1.3, height: "auto", textAlign: "center" }}>Do you know what your property is really worth?</Button>
                    <Button block variant="secondary" size="lg" onClick={() => onNav("contact")} style={{ whiteSpace: "normal", lineHeight: 1.3, height: "auto", textAlign: "center" }}>Talk to Mesh Finance about your equity</Button>
                  </div>
                </React.Fragment>
              )}
            </div>
          </div>
        </div>

        <Card elevation="shadow" style={{ padding: "24px 26px", marginTop: 4 }}>
          <h2 style={{ fontFamily: "var(--font-display)", fontSize: 20, color: "var(--navy-700)", margin: "0 0 10px" }}>What is home equity?</h2>
          <p style={{ fontSize: 15, lineHeight: 1.65, color: "var(--text-body)", margin: "0 0 12px" }}>
            Equity is the share of your property you actually own. It's simply your property's value minus what you still owe on your home loan. If your home is worth $750,000 and you owe $450,000, your total equity is $300,000.
          </p>
          <p style={{ fontSize: 15, lineHeight: 1.65, color: "var(--text-body)", margin: "0 0 12px" }}>
            Here's the part many people miss: you usually can't use all of it. Lenders keep a buffer and generally lend up to 80% of your property's value without Lenders Mortgage Insurance. So your <strong>usable equity</strong> is 80% of the value minus your loan, not the full amount. You can sometimes access more, up to around 90%, by paying LMI, which lets you use more of your equity but adds a cost.
          </p>
          <p style={{ fontSize: 15, lineHeight: 1.65, color: "var(--text-body)", margin: 0 }}>
            Usable equity can help you renovate, invest, consolidate debt or buy your next property, subject to your borrowing capacity and the lender's assessment. To see how it could work for you, read our guide to <a href={window.meshHref("perth-home-loan-equity-review")} onClick={(e)=>{e.preventDefault();onNav("perth-home-loan-equity-review");}} style={{ color: "var(--color-primary)", fontWeight: 600 }}>reviewing your home loan and equity</a>, or about <a href={window.meshHref("refinance-home-loans")} onClick={(e)=>{e.preventDefault();onNav("refinance-home-loans");}} style={{ color: "var(--color-primary)", fontWeight: 600 }}>refinancing</a>.
          </p>
        </Card>

        <p style={{ fontSize: 12.5, lineHeight: 1.55, color: "var(--text-subtle)", marginTop: 20 }}>
          This is a general estimate, not a loan approval or a property valuation. Usable equity assumes lending to 80% LVR (or 90% with LMI) less your loan balance, but the amount you can actually borrow also depends on your income, expenses, other debts, borrowing capacity, the lender's valuation and policy, and LMI costs. Confirm your position with Mesh Finance.
        </p>
      </Shell>
    );
  }

  if (kind === "borrowing-power") {
    return (
      <Shell onNav={onNav} badge="Calculator" title="Borrowing Power Calculator" lead="Get an idea of how much you may be able to borrow based on your income, expenses and existing commitments. Powered by Vision Abacus, so living expense benchmarks and lender figures stay up to date.">
        <Card elevation="shadow" style={{padding:0, overflow:"hidden"}}>
          <iframe
            title="Borrowing Power Calculator"
            src="https://www.visionabacus.net/Tools/B3/SuiteA/A200/Borrowing_Power_Calculator/MeshFinance"
            style={c.embedFrame}
            loading="lazy"
          />
        </Card>
      </Shell>
    );
  }

  if (kind === "extra-repayment") {
    const [amount, setAmount] = useState(500000);
    const [rate, setRate] = useState(6.2);
    const [term, setTerm] = useState(30);
    const [extra, setExtra] = useState(300);
    const [lump, setLump] = useState(20000);
    const r = rate/100/12; const n = term*12;
    const baseRepay = r>0 ? amount * r / (1-Math.pow(1+r,-n)) : amount/n;
    const withExtra = baseRepay + extra;
    // amortize with the lump sum applied up front and extra added each month
    let bal = amount - lump, months = 0;
    while (bal > 0 && months < 900) { bal = bal*(1+r) - withExtra; months++; }
    const yearsSaved = Math.max(0, (n - months) / 12);
    const interestBase = baseRepay*n - amount;
    const interestNew = withExtra*months + lump - amount;
    const interestSaved = Math.min(interestBase, Math.max(0, interestBase - interestNew));
    return (
      <Shell onNav={onNav} badge="Calculator" title="Extra & Lump Sum Repayment Calculator" lead="See how paying a little extra each month, adding a one-off lump sum, or doing both, can cut years and interest off your loan."
        note="This is an indicative estimate only and not an offer of credit.">
        <div style={{...c.layout, ...(isMobile ? c.layoutMobile : {})}}>
          <Card elevation="shadow" style={{padding:28}}>
            <Slider label="Loan amount" value={amount} set={setAmount} min={100000} max={2000000} step={10000} prefix="$"/>
            <Slider label="Interest rate" value={rate} set={setRate} min={4} max={9} step={0.1} suffix="% p.a."/>
            <Slider label="Loan term" value={term} set={setTerm} min={10} max={30} step={1} suffix="years"/>
            <Slider label="Extra monthly repayment" value={extra} set={setExtra} min={0} max={2000} step={50} prefix="$"/>
            <Slider label="One-off lump sum" value={lump} set={setLump} min={0} max={200000} step={5000} prefix="$"/>
          </Card>
          <ResultCard onNav={onNav} label="You could save" big={`${yearsSaved.toFixed(1)} years`}
            sub={`and ${fmt(interestSaved)} in interest`}
            stats={[{v:fmt(withExtra),l:"New monthly repayment"},{v:fmt(lump),l:"One-off lump sum applied"}]}/>
        </div>
      </Shell>
    );
  }

  if (kind === "savings") {
    const [balance, setBalance] = useState(10000);
    const [monthly, setMonthly] = useState(500);
    const [rate, setRate] = useState(4.5);
    const [years, setYears] = useState(5);
    const r = rate/100/12; const n = years*12;
    const fv = balance*Math.pow(1+r,n) + monthly*((Math.pow(1+r,n)-1)/r);
    const contributed = balance + monthly*n;
    return (
      <Shell onNav={onNav} badge="Calculator" title="Saving Calculator" lead="Grow my savings, see how a starting balance plus regular deposits builds up over time with interest.">
        <div style={{...c.layout, ...(isMobile ? c.layoutMobile : {})}}>
          <Card elevation="shadow" style={{padding:28}}>
            <Slider label="Starting balance" value={balance} set={setBalance} min={0} max={200000} step={1000} prefix="$"/>
            <Slider label="Monthly deposit" value={monthly} set={setMonthly} min={0} max={5000} step={50} prefix="$"/>
            <Slider label="Interest rate" value={rate} set={setRate} min={1} max={7} step={0.1} suffix="% p.a."/>
            <Slider label="Time frame" value={years} set={setYears} min={1} max={30} step={1} suffix="years"/>
          </Card>
          <ResultCard onNav={onNav} label={`Balance after ${years} years`} big={fmt(fv)}
            sub={`You'll have contributed ${fmt(contributed)}`}
            stats={[{v:fmt(fv-contributed),l:"Interest earned"},{v:fmt(contributed),l:"Total deposited"}]}
            ctaLabel="Talk to a broker about your goals"/>
        </div>
      </Shell>
    );
  }

  if (kind === "how-long") {
    const [amount, setAmount] = useState(400000);
    const [rate, setRate] = useState(6.2);
    const [repay, setRepay] = useState(3000);
    const r = rate/100/12;
    const minRepay = amount*r;
    const safeRepay = Math.max(repay, minRepay+1);
    const months = r>0 ? Math.log(safeRepay/(safeRepay-amount*r)) / Math.log(1+r) : amount/safeRepay;
    const years = months/12;
    const totalPaid = safeRepay*months;
    return (
      <Shell onNav={onNav} badge="Calculator" title="How Long to Repay Calculator" lead="Set a repayment amount and see how long it will take to pay off your loan in full."
        note={repay <= minRepay ? "That repayment only covers interest, increase it to make progress on the balance." : "This is an indicative estimate only and not an offer of credit."}>
        <div style={{...c.layout, ...(isMobile ? c.layoutMobile : {})}}>
          <Card elevation="shadow" style={{padding:28}}>
            <Slider label="Loan amount" value={amount} set={setAmount} min={100000} max={2000000} step={10000} prefix="$"/>
            <Slider label="Interest rate" value={rate} set={setRate} min={4} max={9} step={0.1} suffix="% p.a."/>
            <Slider label="Monthly repayment" value={repay} set={setRepay} min={500} max={10000} step={50} prefix="$"/>
          </Card>
          <ResultCard onNav={onNav} label="Time to repay in full" big={`${years.toFixed(1)} years`}
            sub={`(about ${Math.round(months)} months)`}
            stats={[{v:fmt(totalPaid),l:"Total repaid"},{v:fmt(totalPaid-amount),l:"Total interest"}]}/>
        </div>
      </Shell>
    );
  }

  if (kind === "offset-vs-redraw") {
    const [loanBalance, setLoanBalance] = useState(600000);
    const [savingsBalance, setSavingsBalance] = useState(20000);
    const [everydayBalance, setEverydayBalance] = useState(10000);
    const [offsetRate, setOffsetRate] = useState(6.2);
    const [offsetFee, setOffsetFee] = useState(395);
    const [redrawRate, setRedrawRate] = useState(5.99);
    const [redrawFee, setRedrawFee] = useState(0);

    // Offset: both savings and everyday balances sit in the offset account and reduce the balance interest is charged on.
    const offsetInterest = Math.max(0, loanBalance - savingsBalance - everydayBalance) * (offsetRate / 100);
    const offsetCost = offsetInterest + offsetFee;
    // Redraw: interest is charged on the full loan balance, savings sitting elsewhere don't reduce it.
    const redrawInterest = loanBalance * (redrawRate / 100);
    const redrawCost = redrawInterest + redrawFee;
    const diff = Math.abs(offsetCost - redrawCost);
    const offsetCheaper = offsetCost < redrawCost;

    // Break-even savings balance (holding everyday balance fixed) where offsetCost === redrawCost.
    // redrawCost doesn't depend on savings, so solve: (loanBalance - savings - everyday)*rOff + offsetFee = redrawCost
    const rOff = offsetRate / 100;
    const breakEvenDegenerate = rOff <= 0;
    const breakEvenSavings = breakEvenDegenerate ? null : (loanBalance - everydayBalance) - ((redrawCost - offsetFee) / rOff);
    let breakEvenMsg;
    if (breakEvenDegenerate) {
      breakEvenMsg = "Enter an offset interest rate above 0% to calculate a break-even savings balance.";
    } else if (breakEvenSavings <= 0) {
      breakEvenMsg = `Even with $0 in savings, the ${offsetCheaper ? "offset" : "redraw only"} option comes out ahead based on these figures.`;
    } else if (breakEvenSavings > loanBalance) {
      breakEvenMsg = "Based on these figures, keeping savings in offset doesn't get you to break-even, the redraw option stays cheaper regardless of your savings balance.";
    } else {
      breakEvenMsg = `You'd need to keep about ${fmt(breakEvenSavings)} in savings (on top of your ${fmt(everydayBalance)} everyday balance) for the offset loan to break even against the redraw loan.`;
    }

    return (
      <Shell onNav={onNav} badge="Calculator" title="Offset vs Redraw Calculator"
        lead="Wondering if an offset account is actually worth it? Compare the cost of a loan with an offset account against a lower-rate loan with redraw, based on your loan balance and average offset amount."
        note="This is a simplified, annualised estimate only, it doesn't model daily interest, amortisation or lender policy.">
        <div style={{...c.layout, ...(isMobile ? c.layoutMobile : {})}}>
          <Card elevation="shadow" style={{padding:28}}>
            <div style={{...c.fieldGrid, ...(isMobile ? c.fieldGridMobile : {})}}>
              <AmountField label="Current home loan balance" value={loanBalance} set={setLoanBalance} prefix="$" step={1000}
                hint="Roughly how much you still owe."/>
              <AmountField label="Savings you'd keep in offset" value={savingsBalance} set={setSavingsBalance} prefix="$" step={500}
                hint="Average savings balance you'd keep in the offset account."/>
              <AmountField label="Everyday spending balance" value={everydayBalance} set={setEverydayBalance} prefix="$" step={500}
                hint="Average everyday/transaction balance, stays out of redraw."/>
              <AmountField label="Interest rate with offset account" value={offsetRate} set={setOffsetRate} prefix="%" step={0.01}
                hint="Rate on the offset/package loan (p.a.)"/>
              <AmountField label="Annual fee with offset account" value={offsetFee} set={setOffsetFee} prefix="$" step={5}
                hint="Package or offset fee per year."/>
              <AmountField label="Interest rate with redraw only" value={redrawRate} set={setRedrawRate} prefix="%" step={0.01}
                hint="Rate on the cheaper, no-offset loan (p.a.)"/>
              <AmountField label="Annual fee with redraw only" value={redrawFee} set={setRedrawFee} prefix="$" step={5}
                hint="Often $0, but check the loan."/>
            </div>
          </Card>

          <Card padded={false} style={{...c.result, ...(isMobile ? c.resultMobile : {})}}>
            <div style={c.resultTop}>
              <span style={c.resultLabel}>Your result</span>
              <span style={c.compareHeadline}>{`The ${offsetCheaper ? "offset" : "redraw only"} option may save you about ${fmt(diff)} per year`}</span>
              <span style={c.resultSub}>{`That's about ${fmt(diff/12)} per month.`}</span>
            </div>
            <div style={c.compareHeading}>
              <span style={c.compareHeadingT}>Estimated annual cost</span>
              <span style={c.compareHeadingSub}>Total interest plus fees for one year, based on the figures you entered.</span>
            </div>
            <div style={c.compareGrid}>
              <div style={{...c.compareCard, ...(offsetCheaper ? c.compareCardWin : {})}}>
                <span style={c.compareLabel}>Loan with offset</span>
                <div style={c.compareBigRow}>
                  <span style={c.compareBig}>{fmt(offsetCost)}</span>
                  {offsetCheaper && <Badge color="blue" dot>Cheaper</Badge>}
                </div>
                <span style={c.compareSub}>{`Interest ${fmt(offsetInterest)} · Fees ${fmt(offsetFee)}`}</span>
              </div>
              <div style={{...c.compareCard, ...(!offsetCheaper ? c.compareCardWin : {})}}>
                <span style={c.compareLabel}>Loan with redraw only</span>
                <div style={c.compareBigRow}>
                  <span style={c.compareBig}>{fmt(redrawCost)}</span>
                  {!offsetCheaper && <Badge color="blue" dot>Cheaper</Badge>}
                </div>
                <span style={c.compareSub}>{`Interest ${fmt(redrawInterest)} · Fees ${fmt(redrawFee)}`}</span>
              </div>
            </div>
            <div style={c.breakEvenBox}>
              <span style={c.breakEvenLabel}>Break-even savings balance</span>
              <span style={c.breakEvenBody}>{breakEvenMsg}</span>
            </div>
            <div style={c.resultFoot}>
              <Button block size="lg" onClick={()=>onNav("contact")} iconRight={<ArrowRight width={18} height={18}/>}>Talk to a broker</Button>
            </div>
          </Card>
        </div>

        <OffsetVsRedrawInfo/>
      </Shell>
    );
  }

  if (kind === "debt-consolidation") {
    const [homeBalance, setHomeBalance] = useState(550000);
    const [homeRate, setHomeRate] = useState(6.25);
    const [homeYears, setHomeYears] = useState(25);
    const [costs, setCosts] = useState(800);
    const [homeRepay, setHomeRepay] = useState(null);
    const [debts, setDebts] = useState([
      { label: "Credit card", balance: 15000, rate: 20.5, repayment: 450 },
      { label: "Personal loan", balance: 20000, rate: 12.5, repayment: 475 },
      { label: "Car loan", balance: 25000, rate: 9.3, repayment: 520 },
    ]);
    const DEBT_TYPES = ["Credit card", "Personal loan", "Car loan", "Buy now pay later", "Tax debt", "Other"];
    const setDebt = (i, key, v) => setDebts((ds) => ds.map((d, k) => k === i ? { ...d, [key]: v } : d));
    const addDebt = () => setDebts((ds) => ds.length >= 6 ? ds : ds.concat([{ label: "Other", balance: 5000, rate: 15, repayment: 200 }]));
    const removeDebt = (i) => setDebts((ds) => ds.filter((_, k) => k !== i));
    const { Coins, Home: HomeIcon, Refi, Clock } = window.MeshIcons;

    const scheduledHome = window.MeshCalc.levelRepayment(homeBalance, homeRate, Math.max(1, Math.round(homeYears * 12)));
    const homeRepayUsed = homeRepay == null ? Math.round(scheduledHome) : homeRepay;
    const r = window.MeshCalc.consolidateDebts({ home: { balance: homeBalance, rate: homeRate, years: homeYears, repayment: homeRepayUsed }, costs, debts, splitYears: 5 });
    const yrs = (m) => { if (!isFinite(m)) return "never"; const y = Math.floor(m / 12), mo = Math.round(m % 12); return (y ? y + (y === 1 ? " year" : " years") : "") + (y && mo ? " " : "") + (mo ? mo + (mo === 1 ? " month" : " months") : "") || "now"; };
    const monthlySaving = r.before.monthly - r.minimum.monthly;
    const extraInterest = r.minimum.interest - r.before.interest;
    const sameSaving = r.before.interest - r.same.interest;
    const sooner = r.home.months - r.same.months;
    const debtRepay = debts.reduce((s, d) => s + (+d.repayment || 0), 0);
    const todayTotal = r.home.monthly + debtRepay;
    const freed = todayTotal - r.minimum.monthly;
    const sub = r.ok && freed > 0
      ? `On minimum repayments that freedom costs about ${fmt(Math.abs(extraInterest))} ${extraInterest >= 0 ? "more" : "less"} interest over the loan.` +
        (sameSaving > 0 && sooner > 0 ? ` Put the ${fmt(freed)} back into the loan instead and you'd be debt-free about ${yrs(sooner)} sooner, with about ${fmt(sameSaving)} less interest than now.` : "")
      : (r.before.anyNeverClears ? "One of your debts never clears at its current repayment, so its interest is open-ended and left out of the before figure." : "");

    const least = r.ok ? Math.min(r.before.interest, r.minimum.interest, r.same.interest, r.split.interest) : 0;
    const most = r.ok ? Math.max(r.before.interest, r.minimum.interest, r.same.interest, r.split.interest) : 1;
    const opt = (Icon, label, o, extra) => {
      const win = r.ok && o.interest === least;
      return (
        <div style={{...c.optCard, ...(win ? c.optCardWin : {})}}>
          <div style={c.optHead}>
            <span style={{...c.optIcon, ...(win ? c.optIconWin : {})}}><Icon width={15} height={15}/></span>
            <span style={c.optLabelWrap}>
              <span style={c.optLabel}>{label}</span>
              {win && <span style={c.winPill}>Least interest</span>}
            </span>
          </div>
          <div style={c.compareBigRow}>
            <span style={c.compareBig}>{fmt(o.monthly)}<span style={c.perMonth}> /month</span></span>
          </div>
          <div style={c.barRow}>
            <span style={c.barLabel}>Total interest</span>
            <span style={c.barValue}>{fmt(o.interest)}</span>
          </div>
          <div style={c.barTrack}><div style={{...c.barFill, ...(win ? c.barFillWin : {}), width: (most > 0 ? Math.max(4, Math.round(o.interest / most * 100)) : 0) + "%"}}/></div>
          <span style={c.compareSub}>Debt-free in {yrs(o.months)}</span>
          <span style={c.optNote}>{extra || ""}</span>
        </div>
      );
    };

    return (
      <Shell onNav={onNav} badge="Calculator" title="Debt Consolidation Calculator"
        lead="Thinking about rolling credit cards, a personal loan or a car loan into your home loan? This shows you the honest trade-off: what it does to your monthly repayments, and what it does to the total interest you'll pay. Four ways to handle the same debts, side by side."
        note="An estimate only. It assumes level monthly repayments, no rate changes, and that your lender approves the consolidation. It doesn't include lenders mortgage insurance, break costs on fixed loans, or whether the loan suits you.">
        <div style={{...c.layout, ...(isMobile ? c.layoutMobile : {})}}>
          <Card elevation="shadow" style={{padding: isMobile ? 0 : 6}}>
            <div style={c.sectionT}>Your home loan</div>
            <div style={{...c.fieldGrid, ...(isMobile ? c.fieldGridMobile : {})}}>
              <AmountField label="Home loan balance" value={homeBalance} set={setHomeBalance} prefix="$" step={1000} hint="Roughly what you still owe."/>
              <AmountField label="Home loan interest rate" value={homeRate} set={setHomeRate} prefix="%" step={0.01} hint="Your current variable rate (p.a.)."/>
              <AmountField label="Years remaining" value={homeYears} set={setHomeYears} step={1} hint="Years left on the loan term."/>
              <AmountField label="Current home loan repayment" value={homeRepayUsed} set={setHomeRepay} prefix="$" step={10}
                hint={homeRepay == null ? "We've prefilled the minimum for these figures. Change it to what you actually pay each month." : (r.home.usedActual ? "Paying above the minimum. We've used your figure." : "Below the minimum for these figures, so we've used the minimum.")}/>
              <AmountField label="Consolidation costs" value={costs} set={setCosts} prefix="$" step={50} hint="Discharge, application and government fees, added to the loan."/>
            </div>
            <div style={{...c.sectionT, marginTop:6}}>Debts you'd roll in</div>
            {debts.map((d, i) => (
              <div key={i} style={c.debtCard}>
                <div style={c.debtCardHead}>
                  <span style={c.debtCardTitle}><span style={c.debtNum}>{i + 1}</span>{d.label}</span>
                  <button type="button" onClick={()=>removeDebt(i)} aria-label={"Remove " + d.label} style={c.removeBtn}>Remove</button>
                </div>
                <div style={{...c.debtGrid, gridTemplateColumns: isMobile ? "minmax(0,1fr)" : "minmax(0,1.2fr) minmax(0,1fr) minmax(0,.8fr) minmax(0,1fr)"}}>
                  <div style={c.field}>
                    <label style={c.label}>Type</label>
                    <select value={d.label} onChange={(e)=>setDebt(i, "label", e.target.value)} style={c.select}>
                      {DEBT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                  <AmountField label="Balance" value={d.balance} set={(v)=>setDebt(i, "balance", v)} prefix="$" step={500}/>
                  <AmountField label="Rate" value={d.rate} set={(v)=>setDebt(i, "rate", v)} prefix="%" step={0.1}/>
                  <AmountField label="Monthly repayment" value={d.repayment} set={(v)=>setDebt(i, "repayment", v)} prefix="$" step={10}
                    hint={r.debts[i] && r.debts[i].neverClears ? "Never clears at this repayment." : undefined}/>
                </div>
              </div>
            ))}
            <div style={c.debtFootRow}>
              {debts.length < 6 && <button type="button" onClick={addDebt} style={c.addBtn}>+ Add another debt</button>}
              {debts.length > 0 && <span style={c.debtTotals}>{fmt(r.debtTotal)} owing, {fmt(debtRepay)} a month</span>}
            </div>
          </Card>

          <Card padded={false} style={{...c.result, ...(isMobile ? c.resultMobile : {})}}>
            <div style={c.resultTop}>
              <span style={c.resultLabel}>Your result</span>
              {!r.ok ? (
                <span style={c.compareHeadline}>Add at least one debt to compare.</span>
              ) : freed > 0 ? (
                <React.Fragment>
                  <span style={c.resultKicker}>Your monthly budget, before and after</span>
                  <div style={c.statTiles}>
                    <div style={c.statTile}>
                      <span style={c.statL}>What you pay today</span>
                      <span style={c.statV}>{fmt(todayTotal)}</span>
                      <span style={c.statFoot}>Home loan {fmt(r.home.monthly)} + other debts {fmt(debtRepay)}</span>
                    </div>
                    <div style={c.statTile}>
                      <span style={c.statL}>After consolidating</span>
                      <span style={c.statV}>{fmt(r.minimum.monthly)}</span>
                      <span style={c.statFoot}>One repayment, minimum over {homeYears} years</span>
                    </div>
                  </div>
                  <div style={c.freedTile}>
                    <div>
                      <span style={c.freedL}>Freed up in your budget</span>
                      <span style={c.freedV}>{fmt(freed)}<span style={c.freedPer}> a month</span></span>
                    </div>
                    <span style={c.freedYear}>{fmt(freed * 12)} a year</span>
                  </div>
                </React.Fragment>
              ) : (
                <span style={c.compareHeadline}>On these figures, consolidating wouldn't lower your monthly repayments.</span>
              )}
              {sub && <div style={c.resultNote}>{sub}</div>}
            </div>
            <div style={c.compareHeading}>
              <span style={c.compareHeadingT}>Four ways to handle {fmt(r.debtTotal)} of debt</span>
              <span style={c.compareHeadingSub}>Monthly repayment next to total interest, from today until it's all paid off. The bar is the interest. A lower rate is only half the story.</span>
            </div>
            {r.ok && (
              <div style={{...c.compareGrid, gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr"}}>
                {opt(Coins, "Keep debts separate", r.before, `Home loan ${fmt(r.home.monthly)} plus debts ${fmt(r.before.monthly - r.home.monthly)}`)}
                {opt(HomeIcon, "Consolidate, minimum repayments", r.minimum, "Everything repaid over the rest of the home loan term.")}
                {opt(Refi, "Consolidate, keep paying the same", r.same, "Same total repayment as today, all going into the one loan.")}
                {opt(Clock, "Consolidate as a 5-year split", r.split, "Debts in their own split, cleared over 5 years at the home loan rate.")}
              </div>
            )}
            <div style={c.breakEvenBox}>
              <span style={c.breakEvenLabel}>Breathing space, not a finish line</span>
              <span style={c.breakEvenBody}>Consolidating is a short-term move to get your cash flow back on track, not a long-term way to carry debt. It gives you room to catch up. Then, in about a year, we sit down again and make a plan to tackle the debt and get rid of it.</span>
              {r.ok && freed > 0 && <span style={c.breakEvenBody}>The first thing we do with the {fmt(freed)} is go through your budget together and decide where it goes: a buffer first, then back into the loan. Details below.</span>}
            </div>
            <div style={c.resultFoot}>
              <Button block size="lg" onClick={()=>onNav("debt-consolidation-loans")} iconRight={<ArrowRight width={18} height={18}/>}>How we'd structure it</Button>
              <Button block size="lg" variant="secondary" onClick={()=>onNav("contact")}>Talk it through with Chanel</Button>
            </div>
          </Card>
        </div>

        <DebtConsolidationInfo onNav={onNav}/>
      </Shell>
    );
  }

  if (kind === "investment-property") {
    const CFG = window.MeshCalc.INVEST_CONFIG;
    const DEF = CFG.defaults;
    const [price, setPrice] = useState(650000);
    const [ptype, setPtype] = useState("house");
    const [build, setBuild] = useState("established");
    const [rent, setRent] = useState(650);
    const [landValue, setLandValue] = useState(null);
    const [funding, setFunding] = useState("savings");
    const [deposit, setDeposit] = useState(null);
    const [homeValue, setHomeValue] = useState(900000);
    const [homeLoan, setHomeLoan] = useState(450000);
    const [rate, setRate] = useState(DEF.rate);
    const [repayType, setRepayType] = useState("IO");
    const [gearing, setGearing] = useState("beforeCutover");
    const [income, setIncome] = useState(100000);
    const [depreciation, setDepreciation] = useState(null);
    const [costs, setCosts] = useState({});
    const [includeLandTax, setIncludeLandTax] = useState(true);
    const [showCosts, setShowCosts] = useState(!isMobile);
    const [pdfBusy, setPdfBusy] = useState(false);

    const td = DEF[ptype];
    const cv = (k, dflt) => (costs[k] == null ? dflt : costs[k]);
    const setCost = (k) => (v) => setCosts((cs) => ({ ...cs, [k]: v }));
    const maintPct = build === "newBuild" ? td.maintenancePct / 2 : td.maintenancePct;
    const resolved = {
      councilRates: cv("councilRates", td.councilRates), water: cv("water", td.water), insurance: cv("insurance", td.insurance),
      strata: cv("strata", td.strata), managementPct: cv("managementPct", DEF.managementPct), lettingWeeks: cv("lettingWeeks", DEF.lettingWeeks),
      lettingEveryYears: DEF.lettingEveryYears, maintenance: cv("maintenance", Math.round(price * maintPct / 100)),
      vacancyWeeks: cv("vacancyWeeks", DEF.vacancyWeeks), includeLandTax,
      conveyancing: cv("conveyancing", DEF.conveyancing), inspections: cv("inspections", DEF.inspections), loanFees: cv("loanFees", DEF.loanFees),
    };
    const landUsed = landValue == null ? Math.round(price * td.landValuePct / 10000) * 10000 : landValue;
    const depositUsed = deposit == null ? Math.round(price * 0.2) : deposit;
    const deprUsed = depreciation == null ? (build === "newBuild" ? DEF.depreciation.newBuild : DEF.depreciation.established) : depreciation;
    const inputs = { price, propertyType: ptype, build, gearing, weeklyRent: rent, landValue: landUsed, fundingType: funding, deposit: depositUsed,
      homeValue, homeLoan, rate, repayType, termYears: DEF.termYears, ioYears: DEF.ioYears, costs: resolved, taxableIncome: income, depreciation: deprUsed };
    const r = window.MeshCalc.investmentPropertyCost(inputs);
    const run = (patch) => window.MeshCalc.investmentPropertyCost({ ...inputs, ...patch });
    const stress = [
      { l: "Rate +1%", v: run({ rate: rate + 1 }) },
      { l: "Rate +2%", v: run({ rate: rate + 2 }) },
      { l: "6 weeks empty", v: run({ costs: { ...resolved, vacancyWeeks: 6 } }) },
      { l: "Rent down $50", v: run({ weeklyRent: Math.max(0, rent - 50) }) },
    ];
    const other = run({ repayType: repayType === "IO" ? "PI" : "IO" });
    const wk = (annual) => fmt(Math.abs(annual) / 52);
    const gapWord = (annual) => (annual < 0 ? " a week out of pocket" : " a week in your pocket");
    const GEAR = [
      ["beforeCutover", "Buying established, settling before 1 July 2027"],
      ["afterCutover", "Buying established, settling from 1 July 2027"],
      ["newBuild", "Buying a new build or off the plan"],
      ["heldBefore", "I already owned it before 12 May 2026"],
    ];
    const ruleLabel = { heldBefore: "Full negative gearing, held before 12 May 2026", newBuild: "Full negative gearing, new build",
      beforeCutover: "From 1 July 2027, loss carried forward", afterCutover: "Loss carried forward, no deduction against wages" }[r.tax.rule];
    const onBuild = (b) => { setBuild(b); if (b === "newBuild") setGearing("newBuild"); else if (gearing === "newBuild") setGearing("beforeCutover"); };
    const onGear = (g) => { setGearing(g); if (g === "newBuild" && build !== "newBuild") setBuild("newBuild"); if (g !== "newBuild" && build === "newBuild") setBuild("established"); };
    const resetCosts = () => { setCosts({}); setLandValue(null); setDepreciation(null); setIncludeLandTax(true); };
    const weeklyLines = r.lines.map((l) => ({ ...l, weekly: l.amount / 52 }));
    const maxLine = Math.max(r.rent.received, r.cashOut) || 1;
    const note = r.taxableResult >= 0
      ? "On these figures the property makes a small profit before tax, so there's no rental loss to deduct. You'd pay tax on the profit instead."
      : r.tax.rule === "beforeCutover"
        ? `This financial year you'd get about ${fmt(r.tax.benefitNow)} back at tax time. From 1 July 2027 the loss of about ${fmt(r.tax.carriedForward)} a year is carried forward instead, so the ${wk(r.cashGap)} is what you budget for.`
        : r.tax.rule === "afterCutover"
          ? `The rental loss of about ${fmt(r.tax.carriedForward)} a year isn't deductible against your wages. It's carried forward against future rent or the gain when you sell.`
          : `The rental loss of about ${fmt(-r.taxableResult)} a year comes off your taxable income, worth about ${fmt(r.tax.benefitLater)} back at tax time at your marginal rate of ${Math.round(r.tax.marginalLater * 100)} percent.`;
    /* budget-pdf.js is loaded on demand (see MESH_LAZY_SCRIPTS in App.jsx); fetch it the first time the button is pressed. */
    const ensurePdf = () => new Promise((res, rej) => {
      if (window.MeshInvestmentPdf) return res();
      const v = (document.querySelector('meta[name="mesh-build"]') || {}).content;
      const sc = document.createElement("script");
      sc.src = "budget-pdf.js" + (v ? "?v=" + v : "");
      sc.onload = res; sc.onerror = () => rej(new Error("Failed to load budget-pdf.js"));
      document.body.appendChild(sc);
    });
    const downloadPdf = async () => {
      setPdfBusy(true);
      try { await ensurePdf(); await window.MeshInvestmentPdf.download(r, { inputs, stress: stress.map((s) => ({ l: s.l, weekly: s.v.cashGapWeekly })), ruleLabel, gearLabel: (GEAR.find((g) => g[0] === gearing) || [])[1], ptype, build, repayType, note }); }
      catch (e) { console.error(e); }
      finally { setPdfBusy(false); }
    };
    const toggle = (value, set, options) => (
      <div style={c.toggleRow}>
        {options.map(([val, lbl]) => (
          <button key={val} type="button" onClick={() => set(val)} style={{ ...c.toggleBtn, ...(value === val ? c.toggleBtnActive : {}) }}>{lbl}</button>
        ))}
      </div>
    );

    return (
      <Shell onNav={onNav} badge="Calculator" title="Investment Property Cost Calculator"
        lead="For your first investment property in Perth. Put in the price, the rent and how you'd pay for it, and see the cash you need to settle and what the property costs you each week once the rent has come in, before tax and after tax, under the negative gearing rules that start on 1 July 2027."
        note="An estimate only, for a Western Australian property, and not credit or tax advice. Transfer duty is the investor rate, land tax is the WA scale for a single holding, LMI is indicative, and running costs are typical Perth figures you should change to suit the property. Tax figures show the shape of your position, not your actual tax. Your accountant confirms that.">
        <div style={{ ...c.layout, ...(isMobile ? c.layoutMobile : {}) }}>
          <Card elevation="shadow" style={{ padding: isMobile ? 0 : 6 }}>
            <div style={c.sectionT}>The property</div>
            <div style={{ ...c.fieldGrid, ...(isMobile ? c.fieldGridMobile : {}) }}>
              <AmountField label="Purchase price" value={price} set={setPrice} prefix="$" step={10000}/>
              <AmountField label="Expected weekly rent" value={rent} set={setRent} prefix="$" step={10} hint={price > 0 ? `${(r.grossYield * 100).toFixed(1)}% gross yield on this price.` : undefined}/>
              <div style={c.field}>
                <label style={c.label}>House or unit</label>
                {toggle(ptype, setPtype, [["house", "House"], ["unit", "Unit or townhouse"]])}
              </div>
              <div style={c.field}>
                <label style={c.label}>Established or new build</label>
                {toggle(build, onBuild, [["established", "Established"], ["newBuild", "New build"]])}
              </div>
              <AmountField label="Land value (unimproved)" value={landUsed} set={setLandValue} prefix="$" step={10000}
                hint={landValue == null ? "A rough guess from the price. Find the real figure on the rates notice or Landgate. Used for land tax only." : (r.landTax.applies ? "Above the $300,000 threshold, so land tax applies." : "Under the $300,000 threshold, so no land tax.")}/>
            </div>

            <div style={{ ...c.sectionT, marginTop: 6 }}>How you'd pay for it</div>
            <div style={c.field}>
              <label style={c.label}>Deposit from</label>
              {toggle(funding, setFunding, [["savings", "Savings"], ["equity", "Equity in my home"]])}
            </div>
            <div style={{ ...c.fieldGrid, ...(isMobile ? c.fieldGridMobile : {}) }}>
              {funding === "savings" ? (
                <AmountField label="Deposit" value={depositUsed} set={setDeposit} prefix="$" step={5000}
                  hint={r.lvr > 0.8 ? `Loan is ${Math.round(r.lvr * 100)}% of the price, so LMI of about ${fmt(r.lmi)} is added to the loan.` : `${Math.round((1 - r.lvr) * 100)}% deposit, no lenders mortgage insurance.`}/>
              ) : (
                <React.Fragment>
                  <AmountField label="My home is worth" value={homeValue} set={setHomeValue} prefix="$" step={10000}/>
                  <AmountField label="I owe on it" value={homeLoan} set={setHomeLoan} prefix="$" step={10000}
                    hint={r.equity.shortfall > 0 ? `Usable equity ${fmt(r.equity.usable)} at 80%. You'd still need ${fmt(r.equity.shortfall)} in cash.` : `Usable equity ${fmt(r.equity.usable)} at 80%, enough to cover the deposit and costs.`}/>
                </React.Fragment>
              )}
              <AmountField label="Interest rate" value={rate} set={setRate} prefix="%" step={0.05} hint="Investor rates usually sit a little above owner-occupier rates."/>
              <div style={c.field}>
                <label style={c.label}>Repayments</label>
                {toggle(repayType, setRepayType, [["IO", "Interest only"], ["PI", "Principal & interest"]])}
                <span style={c.inputHint}>{repayType === "IO" ? `Interest only for ${DEF.ioYears} years, then about ${fmt(r.repay.piAfterIO)} a month on principal and interest.` : `Over ${DEF.termYears} years. About ${fmt(r.repay.ioMonthly)} a month if it were interest only.`}</span>
              </div>
            </div>

            <div style={{ ...c.sectionT, marginTop: 6 }}>Your tax position</div>
            <div style={c.field}>
              <label style={c.label}>Which one is you?</label>
              <select value={gearing} onChange={(e) => onGear(e.target.value)} style={c.select}>
                {GEAR.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
              <span style={c.inputHint}>This sets which negative gearing rule applies. The four cases are explained below the calculator.</span>
            </div>
            <div style={{ ...c.fieldGrid, ...(isMobile ? c.fieldGridMobile : {}) }}>
              <AmountField label="Your taxable income" value={income} set={setIncome} prefix="$" step={5000} hint={`Marginal rate about ${Math.round(r.tax.marginalLater * 100)}% including Medicare.`}/>
              <AmountField label="Depreciation per year" value={deprUsed} set={setDepreciation} prefix="$" step={500}
                hint={build === "newBuild" ? "A typical first-year figure for a new build. A quantity surveyor's report gives the real one." : "Building allowance only on an established property. Nil if it was built before 1987."}/>
            </div>

            <div style={ip.costsHead}>
              <div style={{ ...c.sectionT, margin: 0 }}>Running costs, per year</div>
              <div style={ip.costsActions}>
                <button type="button" onClick={resetCosts} style={c.removeBtn}>Reset to typical Perth figures</button>
                {isMobile && <button type="button" onClick={() => setShowCosts((s) => !s)} style={c.removeBtn}>{showCosts ? "Hide" : "Edit"}</button>}
              </div>
            </div>
            {(showCosts || !isMobile) && (
              <React.Fragment>
                <div style={{ ...c.fieldGrid, ...(isMobile ? c.fieldGridMobile : {}) }}>
                  <AmountField label="Council rates" value={resolved.councilRates} set={setCost("councilRates")} prefix="$" step={50}/>
                  <AmountField label="Water service charges" value={resolved.water} set={setCost("water")} prefix="$" step={50} hint="The owner pays the fixed charges. The tenant pays for water used."/>
                  <AmountField label="Landlord insurance" value={resolved.insurance} set={setCost("insurance")} prefix="$" step={50} hint="WA averages: about $2,100 for a house, $400 for a unit."/>
                  <AmountField label="Strata levies" value={resolved.strata} set={setCost("strata")} prefix="$" step={100}/>
                  <AmountField label="Property management" value={resolved.managementPct} set={setCost("managementPct")} prefix="%" step={0.5} hint="Of rent. Perth runs about 8.5 to 11% plus GST."/>
                  <AmountField label="Letting fee, weeks of rent" value={resolved.lettingWeeks} set={setCost("lettingWeeks")} step={0.5} hint="Each new tenancy, spread over two years here."/>
                  <AmountField label="Repairs and maintenance" value={resolved.maintenance} set={setCost("maintenance")} prefix="$" step={250} hint={costs.maintenance == null ? `About ${maintPct}% of the price a year.` : undefined}/>
                  <AmountField label="Weeks empty each year" value={resolved.vacancyWeeks} set={setCost("vacancyWeeks")} step={1}/>
                </div>
                <label style={ip.checkRow}>
                  <input type="checkbox" checked={includeLandTax} onChange={(e) => setIncludeLandTax(e.target.checked)} style={ip.checkbox}/>
                  <span>Include WA land tax and MRIT{r.landTax.applies && includeLandTax ? `, about ${fmt(r.landTax.total)} a year on this land value` : ""}. Untick if you already own other investment land, because it's assessed on the total.</span>
                </label>
                <div style={{ ...c.sectionT, marginTop: 18 }}>One-off costs to settle</div>
                <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "repeat(3, minmax(0,1fr))", gap: "0 16px" }}>
                  <AmountField label="Conveyancing" value={resolved.conveyancing} set={setCost("conveyancing")} prefix="$" step={100}/>
                  <AmountField label="Inspections" value={resolved.inspections} set={setCost("inspections")} prefix="$" step={50}/>
                  <AmountField label="Loan setup fees" value={resolved.loanFees} set={setCost("loanFees")} prefix="$" step={100}/>
                </div>
              </React.Fragment>
            )}
          </Card>

          <Card padded={false} style={{ ...c.result, ...(isMobile ? c.resultMobile : {}) }}>
            <div style={c.resultTop}>
              <span style={c.resultLabel}>Your result</span>
              {!r.ok ? (
                <span style={c.compareHeadline}>Enter a price and a deposit to see the cost.</span>
              ) : (
                <React.Fragment>
                  <span style={c.resultKicker}>What this property costs you each week</span>
                  <div style={c.statTiles}>
                    <div style={c.statTile}>
                      <span style={c.statL}>Before tax</span>
                      <span style={c.statV}>{wk(r.cashGap)}</span>
                      <span style={c.statFoot}>{r.cashGap < 0 ? "a week out of pocket" : "a week in your pocket"}, year one</span>
                    </div>
                    <div style={c.statTile}>
                      <span style={c.statL}>After tax</span>
                      <span style={c.statV}>{wk(r.afterTaxGap)}</span>
                      <span style={c.statFoot}>{ruleLabel}</span>
                    </div>
                  </div>
                  <div style={c.freedTile}>
                    <div>
                      <span style={c.freedL}>Cash to settle</span>
                      <span style={c.freedV}>{fmt(r.upfront.cash)}</span>
                    </div>
                    <span style={c.freedYear}>Loan {fmt(r.loan)}{funding === "savings" ? `, ${Math.round(r.lvr * 100)}% LVR` : ""}</span>
                  </div>
                  <div style={c.resultNote}>{note}</div>
                </React.Fragment>
              )}
            </div>

            {r.ok && (
              <React.Fragment>
                <div style={c.compareHeading}>
                  <span style={c.compareHeadingT}>Where the money goes, per week</span>
                  <span style={c.compareHeadingSub}>Rent in against everything out, year one. The gap is your number.</span>
                </div>
                <div style={ip.flowWrap}>
                  <div style={ip.flowRow}>
                    <span style={ip.flowLabel}>Rent received</span>
                    <span style={{ ...ip.flowValue, color: "var(--green-600)" }}>{fmt(r.rent.received / 52)}</span>
                  </div>
                  <div style={c.barTrack}><div style={{ ...c.barFill, background: "var(--green-500)", width: Math.round(r.rent.received / maxLine * 100) + "%" }}/></div>
                  <div style={{ ...ip.flowRow, marginTop: 10 }}>
                    <span style={ip.flowLabel}>Everything out</span>
                    <span style={ip.flowValue}>{fmt(r.cashOut / 52)}</span>
                  </div>
                  <div style={{ ...ip.stackBar, width: Math.round(r.cashOut / maxLine * 100) + "%" }}>
                    {weeklyLines.map((l, i) => (
                      <div key={l.key} title={l.label} style={{ width: (l.amount / r.cashOut * 100) + "%", background: ip.palette[i % ip.palette.length], height: "100%" }}/>
                    ))}
                  </div>
                  <div style={ip.lineList}>
                    {weeklyLines.map((l, i) => (
                      <div key={l.key} style={ip.lineRow}>
                        <span style={{ ...ip.swatch, background: ip.palette[i % ip.palette.length] }}/>
                        <span style={ip.lineLabel}>{l.label}{!l.deductible && <span style={ip.nonDed}>not deductible</span>}</span>
                        <span style={ip.lineAmt}>{fmt(l.weekly)}</span>
                      </div>
                    ))}
                    {r.rent.vacancyCost > 0 && (
                      <div style={ip.lineRow}>
                        <span style={{ ...ip.swatch, background: "transparent", border: "1px dashed var(--text-subtle)" }}/>
                        <span style={ip.lineLabel}>Rent lost to vacancy, {r.rent.vacancyWeeks} weeks</span>
                        <span style={ip.lineAmt}>{fmt(r.rent.vacancyCost / 52)}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div style={c.compareHeading}>
                  <span style={c.compareHeadingT}>If things move</span>
                  <span style={c.compareHeadingSub}>Your before-tax weekly cost if one thing changes.</span>
                </div>
                <div style={{ ...ip.stressGrid, gridTemplateColumns: "repeat(2, 1fr)" }}>
                  {stress.map((s) => (
                    <div key={s.l} style={ip.stressTile}>
                      <span style={ip.stressL}>{s.l}</span>
                      <span style={ip.stressV}>{fmt(Math.abs(s.v.cashGapWeekly))}</span>
                      <span style={ip.stressSub}>{s.v.cashGapWeekly < 0 ? "a week out" : "a week in"}{Math.abs(s.v.cashGapWeekly - r.cashGapWeekly) < 0.5 ? ", no change" : `, ${fmt(Math.abs(s.v.cashGapWeekly - r.cashGapWeekly))} a week ${s.v.cashGapWeekly < r.cashGapWeekly ? "more" : "less"}`}</span>
                    </div>
                  ))}
                </div>

                <div style={c.resultGrid}>
                  <div style={c.miniStat}><span style={c.miniV}>{(r.grossYield * 100).toFixed(1)}%</span><span style={c.miniL}>Gross yield</span></div>
                  <div style={c.miniStat}><span style={c.miniV}>{(r.netYield * 100).toFixed(1)}%</span><span style={c.miniL}>Net yield, after costs, before the loan</span></div>
                  <div style={c.miniStat}><span style={c.miniV}>{isFinite(r.breakEvenRent) && r.breakEvenRent > 0 ? fmt(r.breakEvenRent) : "n/a"}</span><span style={c.miniL}>Weekly rent to break even before tax</span></div>
                  <div style={c.miniStat}><span style={c.miniV}>{fmt(r.buffer)}</span><span style={c.miniL}>Suggested buffer, 3 months of shortfall</span></div>
                </div>

                <div style={c.breakEvenBox}>
                  <span style={c.breakEvenLabel}>{repayType === "IO" ? "If you paid principal and interest instead" : "If you went interest only instead"}</span>
                  <span style={c.breakEvenBody}>
                    {repayType === "IO"
                      ? `About ${wk(other.cashGap)}${gapWord(other.cashGap)} before tax, ${fmt(Math.abs(other.cashGapWeekly - r.cashGapWeekly))} a week more, with about ${fmt(other.lines[1] ? other.lines[1].amount : 0)} of it paying the loan down in year one. And remember the step up: after ${DEF.ioYears} years interest only, the repayment becomes about ${fmt(r.repay.piAfterIO)} a month.`
                      : `About ${wk(other.cashGap)}${gapWord(other.cashGap)} before tax, ${fmt(Math.abs(other.cashGapWeekly - r.cashGapWeekly))} a week less, but nothing comes off the loan. After ${DEF.ioYears} years it steps up to about ${fmt(other.repay.piAfterIO)} a month.`}
                  </span>
                </div>
              </React.Fragment>
            )}
            <div style={c.resultFoot}>
              <Button block size="lg" onClick={() => onNav("contact")} iconRight={<ArrowRight width={18} height={18}/>}>Talk it through with Chanel</Button>
              <Button block size="lg" variant="secondary" onClick={downloadPdf} disabled={pdfBusy || !r.ok}>{pdfBusy ? "Building your PDF..." : "Download my cost summary (PDF)"}</Button>
            </div>
          </Card>
        </div>

        <InvestmentPropertyInfo onNav={onNav}/>
      </Shell>
    );
  }

  if (kind === "max-purchase-price") {
    return <MaxPurchasePriceCalculator onNav={onNav} contactUrl="/contact"/>;
  }

  // default: loan-repayment (fallback, App.jsx always passes a valid kind)
  return null;
}

/* Page shell shared by all calculators, module scope so component identity is stable across re-renders. */
function Shell({ badge, title, lead, children, note, onNav }) {
  const { Badge, Alert, Breadcrumb } = window.MeshFinanceDesignSystem_5c98d0;
  return (
    <div>
      <section style={c.head}>
        <div style={c.headInner}>
          {onNav && <Breadcrumb items={[
            {label:"Home", href:window.meshHref("home"), onClick:(e)=>{e.preventDefault();onNav("home");}},
            {label:"Guides and Tools", href:window.meshHref("knowledge-centre"), onClick:(e)=>{e.preventDefault();onNav("knowledge-centre");}},
            {label:"Calculator Hub", href:window.meshHref("calculator-hub"), onClick:(e)=>{e.preventDefault();onNav("calculator-hub");}},
            {label:title},
          ]}/>}
          <Badge color="blue" dot>{badge}</Badge>
          <h1 style={c.h1}>{title}</h1>
          <p style={c.lead}>{lead}</p>
        </div>
      </section>
      <section style={c.body}>
        <div style={c.inner}>
          {children}
          {note && <Alert variant="warning">{note}</Alert>}
        </div>
      </section>
    </div>
  );
}

/* Result summary card, module scope for stable identity. */
function ResultCard({ onNav, label, big, sub, stats, ctaLabel = "Talk to a broker" }) {
  const { Card, Button } = window.MeshFinanceDesignSystem_5c98d0;
  const { ArrowRight } = window.MeshIcons;
  const isMobile = window.useIsMobile();
  return (
    <Card padded={false} style={{...c.result, ...(isMobile ? c.resultMobile : {})}}>
      <div style={c.resultTop}>
        <span style={c.resultLabel}>{label}</span>
        <span style={c.resultBig}>{big}</span>
        {sub && <span style={c.resultSub}>{sub}</span>}
      </div>
      {stats && (
        <div style={c.resultGrid}>
          {stats.map((st,i)=>(
            <div key={i} style={c.miniStat}><span style={c.miniV}>{st.v}</span><span style={c.miniL}>{st.l}</span></div>
          ))}
        </div>
      )}
      <div style={c.resultFoot}>
        <Button block size="lg" onClick={()=>onNav("contact")} iconRight={<ArrowRight width={18} height={18}/>}>{ctaLabel}</Button>
      </div>
    </Card>
  );
}

/* Comma-group an integer, 550000 -> "550,000". */
const commaFmt = (v) => Math.round(Number(v) || 0).toLocaleString("en-AU");

/* Slider with a typed number input, drag the slider or type an exact value.
   Dollar fields ($ prefix) render as text inputs with live comma grouping. */
function Slider({ label, value, set, min, max, step, prefix, suffix }) {
  const [draft, setDraft] = React.useState(null);
  const money = prefix === "$";
  const onType = (e) => {
    const raw = e.target.value;
    if (money) {
      const digits = raw.replace(/[^\d]/g, "");
      if (digits === "") { setDraft(""); return; }
      const v = Number(digits);
      set(v); setDraft(commaFmt(v));
    } else {
      setDraft(raw);
      const v = Number(raw);
      if (raw !== "" && !isNaN(v)) set(v);
    }
  };
  return (
    <div style={c.field}>
      <div style={c.fieldTop}>
        <label style={c.label}>{label}</label>
        <div style={c.valWrap}>
          {prefix && <span style={c.valAffix}>{prefix}</span>}
          <input type={money ? "text" : "number"} inputMode={money ? "numeric" : "decimal"}
            min={money ? undefined : 0} step={money ? undefined : step}
            value={draft !== null ? draft : (money ? commaFmt(value) : value)}
            onChange={onType}
            onBlur={()=>setDraft(null)}
            aria-label={label}
            style={c.valInput}/>
          {suffix && <span style={c.valAffix}>{suffix}</span>}
        </div>
      </div>
      <input type="range" min={min} max={max} step={step}
        value={Math.min(max, Math.max(min, value))}
        onChange={(e)=>{ setDraft(null); set(Number(e.target.value)); }} style={c.range}/>
    </div>
  );
}

/* Labelled number input with prefix + hint, used by the offset-vs-redraw form.
   Dollar fields ($ prefix) render with live comma grouping. */
function AmountField({ label, value, set, prefix, hint, step = 1 }) {
  const [draft, setDraft] = React.useState(null);
  const money = prefix === "$";
  const onType = (e) => {
    const raw = e.target.value;
    if (money) {
      const digits = raw.replace(/[^\d]/g, "");
      if (digits === "") { setDraft(""); return; }
      const v = Number(digits);
      set(v); setDraft(commaFmt(v));
    } else {
      setDraft(raw);
      const v = Number(raw);
      if (raw !== "" && !isNaN(v)) set(v);
    }
  };
  return (
    <div style={c.field}>
      <label style={c.label}>{label}</label>
      <div style={c.inputWrap}>
        {prefix && <span style={c.inputPrefix}>{prefix}</span>}
        <input type={money ? "text" : "number"} inputMode={money ? "numeric" : "decimal"}
          value={draft !== null ? draft : (money ? commaFmt(value) : value)}
          step={money ? undefined : step}
          onChange={onType}
          onBlur={()=>setDraft(null)}
          style={{...c.numInput, ...(prefix ? c.numInputPad : {})}}/>
      </div>
      {hint && <span style={c.inputHint}>{hint}</span>}
    </div>
  );
}

/* Educational content block for the debt consolidation calculator, data-driven. */
function DebtConsolidationInfo({ onNav }) {
  const { Check: CheckIcon } = window.MeshIcons;
  const d = window.MeshContent.debtConsolidationCalc;
  const isMobile = window.useIsMobile();
  if (!d) return null;
  const L = ({ to, children }) => <a href={window.meshHref(to)} onClick={(e)=>{e.preventDefault(); onNav(to);}} style={{color:"var(--color-primary)", fontWeight:600}}>{children}</a>;
  const bs = d.breathingSpace;
  return (
    <div style={info.wrap}>
      <div style={info.block}>
        <h2 style={info.h2}>How the calculator works</h2>
        <p style={info.p}>{d.intro}</p>
        <div style={{...info.hiwGrid, ...(isMobile ? info.hiwGridMobile : {})}}>
          {d.howItWorks.map((s,i)=>{
            const Icon = window.MeshIcons[s.icon] || window.MeshIcons.Coins;
            return (
              <div key={i} style={info.hiwCard}>
                <span style={info.hiwIcon}><Icon width={20} height={20}/></span>
                <div>
                  <div style={info.numT}>{s.h}</div>
                  <div style={info.numB}>{s.body}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {bs && (
        <div style={info.breathWrap}>
          <h2 style={{...info.h2, color:"#fff"}}>{bs.title}</h2>
          <p style={{...info.p, maxWidth:760, color:"rgba(255,255,255,.9)", marginBottom:18}}>{bs.intro}</p>
          <div style={{...info.stepGrid, ...(isMobile ? info.stepGridMobile : {})}}>
            {bs.steps.map((s,i)=>(
              <div key={i} style={info.stepCard}>
                <div style={info.stepTop}>
                  <span style={info.stepNum}>{i+1}</span>
                  <span style={info.stepWhen}>{s.when}</span>
                </div>
                <div style={info.stepT}>{s.t}</div>
                <div style={info.numB}>{s.b}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {d.freedCash && (
        <div style={info.block}>
          <h2 style={info.h2}>{d.freedCash.title}</h2>
          <p style={{...info.p, maxWidth:760}}>{d.freedCash.intro}</p>
          <div style={{...info.stepGrid, gridTemplateColumns: isMobile ? "1fr" : "repeat(2,1fr)"}}>
            {d.freedCash.steps.map((s,i)=>(
              <div key={i} style={{...info.stepCard, border:"1px solid var(--border-subtle)"}}>
                <div style={info.stepTop}>
                  <span style={info.stepNum}>{i+1}</span>
                  <span style={info.stepT}>{s.t}</span>
                </div>
                <div style={info.numB}>{Array.isArray(s.b) ? s.b.map((run,k)=> typeof run === "string" ? run : <L key={k} to={run.to}>{run.t}</L>) : s.b}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div style={{...info.twoCol, ...(isMobile ? info.twoColMobile : {})}}>
        <div style={info.suitCard}>
          <div style={info.suitT}>{d.helps.title}</div>
          <ul style={info.checks}>
            {d.helps.list.map((item,j)=>(
              <li key={j} style={info.checkItem}><span style={info.checkIcon}><CheckIcon width={13} height={13}/></span>{item}</li>
            ))}
          </ul>
        </div>
        <div style={info.suitCard}>
          <div style={info.suitT}>{d.doesNot.title}</div>
          <ul style={info.checks}>
            {d.doesNot.list.map((item,j)=>(
              <li key={j} style={info.checkItem}><span style={{...info.checkIcon, background:"var(--amber-500)"}}><CheckIcon width={13} height={13}/></span>{item}</li>
            ))}
          </ul>
        </div>
      </div>
      <div style={info.block}>
        <h3 style={info.h3}>Things to weigh up before you consolidate</h3>
        <div style={{...info.considerGrid, gridTemplateColumns: isMobile ? "1fr" : "repeat(2,1fr)"}}>
          {d.considerations.map((it,i)=>(
            <div key={i} style={info.considerCard}>
              <div style={info.numT}>{it.t}</div>
              <div style={info.numB}>{it.b}</div>
            </div>
          ))}
        </div>
      </div>
      <div style={info.block}>
        <p style={info.p}>There's more on our <L to="debt-consolidation-loans">debt consolidation page</L>. If credit history is part of the picture, read our <L to="bad-credit-home-loans-perth-guide-2026">bad credit home loans guide</L>. And if the repayments are already a struggle, start with <L to="financial-hardship-support">financial hardship support</L>.</p>
      </div>
    </div>
  );
}

/* Educational content block for the investment property cost calculator, data-driven. */
function InvestmentPropertyInfo({ onNav }) {
  const { Check: CheckIcon } = window.MeshIcons;
  const d = window.MeshContent.investmentPropertyCalc;
  const isMobile = window.useIsMobile();
  if (!d) return null;
  const L = ({ to, children }) => <a href={window.meshHref(to)} onClick={(e)=>{e.preventDefault(); onNav(to);}} style={{color:"var(--color-primary)", fontWeight:600}}>{children}</a>;
  const tc = d.taxChange, fy = d.firstYear, by = d.beforeYouBuy;
  return (
    <div style={info.wrap}>
      <div style={info.block}>
        <h2 style={info.h2}>How the calculator works</h2>
        <p style={info.p}>{d.intro}</p>
        <div style={{...info.hiwGrid, ...(isMobile ? info.hiwGridMobile : {})}}>
          {d.howItWorks.map((s,i)=>{
            const Icon = window.MeshIcons[s.icon] || window.MeshIcons.Coins;
            return (
              <div key={i} style={info.hiwCard}>
                <span style={info.hiwIcon}><Icon width={20} height={20}/></span>
                <div>
                  <div style={info.numT}>{s.h}</div>
                  <div style={info.numB}>{s.body}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {tc && (
        <div style={info.breathWrap}>
          <h2 style={{...info.h2, color:"#fff"}}>{tc.title}</h2>
          <p style={{...info.p, maxWidth:760, color:"rgba(255,255,255,.9)", marginBottom:18}}>{tc.intro}</p>
          <div style={{...info.stepGrid, gridTemplateColumns: isMobile ? "1fr" : "repeat(2,1fr)"}}>
            {tc.cards.map((s,i)=>(
              <div key={i} style={info.stepCard}>
                <div style={info.stepTop}>
                  <span style={info.stepNum}>{i+1}</span>
                  <span style={info.stepWhen}>{s.when}</span>
                </div>
                <div style={info.stepT}>{s.t}</div>
                <div style={info.numB}>{s.b}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {fy && (
        <div style={info.block}>
          <h2 style={info.h2}>{fy.title}</h2>
          <p style={{...info.p, maxWidth:760}}>{fy.intro}</p>
          <div style={{...info.stepGrid, gridTemplateColumns: isMobile ? "1fr" : "repeat(2,1fr)"}}>
            {fy.steps.map((s,i)=>(
              <div key={i} style={{...info.stepCard, border:"1px solid var(--border-subtle)"}}>
                <div style={info.stepTop}>
                  <span style={info.stepNum}>{i+1}</span>
                  <span style={info.stepT}>{s.t}</span>
                </div>
                <div style={info.numB}>{s.b}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div style={{...info.twoCol, ...(isMobile ? info.twoColMobile : {})}}>
        <div style={info.suitCard}>
          <div style={info.suitT}>{d.helps.title}</div>
          <ul style={info.checks}>
            {d.helps.list.map((item,j)=>(
              <li key={j} style={info.checkItem}><span style={info.checkIcon}><CheckIcon width={13} height={13}/></span>{item}</li>
            ))}
          </ul>
        </div>
        <div style={info.suitCard}>
          <div style={info.suitT}>{d.doesNot.title}</div>
          <ul style={info.checks}>
            {d.doesNot.list.map((item,j)=>(
              <li key={j} style={info.checkItem}><span style={{...info.checkIcon, background:"var(--amber-500)"}}><CheckIcon width={13} height={13}/></span>{item}</li>
            ))}
          </ul>
        </div>
      </div>

      <div style={info.block}>
        <h3 style={info.h3}>Things to weigh up before you buy</h3>
        <div style={{...info.considerGrid, gridTemplateColumns: isMobile ? "1fr" : "repeat(2,1fr)"}}>
          {d.considerations.map((it,i)=>(
            <div key={i} style={info.considerCard}>
              <div style={info.numT}>{it.t}</div>
              <div style={info.numB}>{it.b}</div>
            </div>
          ))}
        </div>
      </div>

      {by && (
        <div style={info.block}>
          <h2 style={info.h2}>{by.title}</h2>
          <p style={{...info.p, maxWidth:760}}>{by.intro}</p>
          <div style={{...info.numGrid, marginTop:14}}>
            {by.steps.map((s,i)=>(
              <div key={i} style={{...info.numCard, display:"flex", gap:14, alignItems:"flex-start", ...(i === 0 ? {background:"#fff", border:"2px solid var(--color-primary)"} : {})}}>
                <span style={info.stepNum}>{i+1}</span>
                <div>
                  <div style={info.numT}>{s.t}</div>
                  <div style={info.numB}>{s.b}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div style={info.block}>
        <p style={info.p}>There's more on our <L to="investment-home-loans">investment home loans page</L> and in the article <L to="what-an-investment-property-really-costs-perth">what an investment property really costs in Perth</L>. If you'd use equity, start with the <L to="equity-calculator">equity calculator</L>. To see whether the weekly figure fits your life, run it through <L to="money-by-design">Money by Design</L>.</p>
        <p style={{...info.p, fontSize:12.5, color:"var(--text-subtle)", lineHeight:1.55}}>{d.disclaimer}</p>
      </div>
    </div>
  );
}

/* Educational content block for the offset-vs-redraw calculator, data-driven. */
function OffsetVsRedrawInfo() {
  const { Check: CheckIcon } = window.MeshIcons;
  const { Alert } = window.MeshFinanceDesignSystem_5c98d0;
  const d = window.MeshContent.offsetVsRedraw;
  const isMobile = window.useIsMobile();
  if (!d) return null;

  return (
    <div style={info.wrap}>
      <div style={info.block}>
        <h2 style={info.h2}>How the calculator works</h2>
        <p style={info.p}>This calculator compares the estimated annual cost of each loan option so you can see which structure may suit your situation. Here is the step-by-step logic.</p>
        <div style={info.numGrid}>
          {d.howItWorks.map((s,i)=>(
            <div key={i} style={info.numCard}>
              <div style={info.numT}>{s.h}</div>
              <div style={info.numB}>{s.body}</div>
            </div>
          ))}
        </div>
      </div>

      <div style={info.block}>
        <h3 style={info.h3}>What the numbers mean</h3>
        <ul style={info.plainList}>
          {d.whatNumbersMean.map((s,i)=>(
            <li key={i} style={info.plainItem}><strong style={info.strong}>{s.t}</strong>: {s.b}</li>
          ))}
        </ul>
      </div>

      <div style={{...info.twoCol, ...(isMobile ? info.twoColMobile : {})}}>
        <div style={info.block}>
          <h3 style={info.h3}>{d.offset.title}</h3>
          <p style={info.p}>{d.offset.body}</p>
          <ul style={info.checks}>
            {d.offset.list.map((item,j)=>(
              <li key={j} style={info.checkItem}><span style={info.checkIcon}><CheckIcon width={13} height={13}/></span>{item}</li>
            ))}
          </ul>
        </div>
        <div style={info.block}>
          <h3 style={info.h3}>{d.redraw.title}</h3>
          <p style={info.p}>{d.redraw.body}</p>
          <ul style={info.checks}>
            {d.redraw.list.map((item,j)=>(
              <li key={j} style={info.checkItem}><span style={info.checkIcon}><CheckIcon width={13} height={13}/></span>{item}</li>
            ))}
          </ul>
        </div>
      </div>

      <div style={info.block}>
        <h3 style={info.h3}>Offset vs redraw, which one suits you?</h3>
        <div style={{...info.twoCol, ...(isMobile ? info.twoColMobile : {})}}>
          <div style={info.suitCard}>
            <div style={info.suitT}>{d.suits.offset.title}</div>
            <ul style={info.checks}>
              {d.suits.offset.list.map((item,j)=>(
                <li key={j} style={info.checkItem}><span style={info.checkIcon}><CheckIcon width={13} height={13}/></span>{item}</li>
              ))}
            </ul>
          </div>
          <div style={info.suitCard}>
            <div style={info.suitT}>{d.suits.redraw.title}</div>
            <ul style={info.checks}>
              {d.suits.redraw.list.map((item,j)=>(
                <li key={j} style={info.checkItem}><span style={info.checkIcon}><CheckIcon width={13} height={13}/></span>{item}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div style={info.block}>
        <h3 style={info.h3}>Things to consider before choosing</h3>
        <div style={{...info.considerGrid, ...(isMobile ? info.considerGridMobile : {})}}>
          {d.considerations.map((it,i)=>(
            <div key={i} style={info.considerCard}>
              <div style={info.numT}>{it.t}</div>
              <div style={info.numB}>{it.b}</div>
            </div>
          ))}
        </div>
      </div>

      <Alert variant="warning">{d.disclaimer}</Alert>
    </div>
  );
}

const info = {
  wrap: { display:"flex", flexDirection:"column", gap:40, marginTop:8 },
  block: {},
  h2: { fontSize:24, margin:"0 0 10px", color:"var(--navy-700)" },
  h3: { fontSize:19, margin:"0 0 10px", color:"var(--navy-700)" },
  p: { fontSize:15.5, lineHeight:1.6, color:"var(--text-body)", margin:"0 0 14px" },
  numGrid: { display:"grid", gap:14 },
  numCard: { padding:"16px 18px", background:"var(--blue-50)", borderRadius:"var(--radius-md)" },
  numT: { fontWeight:700, color:"var(--navy-700)", marginBottom:4, fontSize:15 },
  numB: { fontSize:14.5, color:"var(--text-body)", lineHeight:1.55 },
  plainList: { margin:0, padding:"0 0 0 20px", display:"flex", flexDirection:"column", gap:8 },
  plainItem: { fontSize:15, lineHeight:1.55, color:"var(--text-body)" },
  strong: { color:"var(--navy-700)" },
  twoCol: { display:"grid", gridTemplateColumns:"1fr 1fr", gap:32 },
  twoColMobile: { gridTemplateColumns:"1fr", gap:28 },
  checks: { listStyle:"none", margin:0, padding:0, display:"grid", gap:10 },
  checkItem: { display:"flex", gap:10, alignItems:"flex-start", fontSize:14.5, lineHeight:1.5, color:"var(--text-body)" },
  checkIcon: { flex:"none", width:20, height:20, borderRadius:"50%", background:"var(--color-success)",
    color:"#fff", display:"flex", alignItems:"center", justifyContent:"center", marginTop:1 },
  suitCard: { padding:20, background:"var(--surface-page)", borderRadius:"var(--radius-md)", border:"1px solid var(--border-subtle)" },
  suitT: { fontFamily:"var(--font-display)", fontWeight:700, fontSize:16, color:"var(--navy-700)", marginBottom:10 },
  considerGrid: { display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:14 },
  considerGridMobile: { gridTemplateColumns:"1fr" },
  considerCard: { padding:"16px 18px", background:"#fff", border:"1px solid var(--border-subtle)", borderRadius:"var(--radius-md)" },
  hiwGrid: { display:"grid", gridTemplateColumns:"1fr 1fr", gap:14 },
  hiwGridMobile: { gridTemplateColumns:"1fr" },
  hiwCard: { display:"flex", gap:14, alignItems:"flex-start", padding:"18px 18px", background:"var(--blue-50)", borderRadius:"var(--radius-lg)" },
  hiwIcon: { flex:"none", width:42, height:42, borderRadius:12, background:"var(--color-primary)", color:"#fff", display:"flex", alignItems:"center", justifyContent:"center", boxShadow:"var(--shadow-sm)" },
  breathWrap: { padding:"28px 28px 30px", background:"linear-gradient(135deg, var(--navy-700), var(--blue-600))", borderRadius:"var(--radius-lg)", color:"#fff" },
  stepGrid: { display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:14, marginTop:4 },
  stepGridMobile: { gridTemplateColumns:"1fr" },
  stepCard: { background:"#fff", color:"var(--text-body)", borderRadius:"var(--radius-md)", padding:"16px 18px 18px", display:"flex", flexDirection:"column", gap:6 },
  stepTop: { display:"flex", alignItems:"center", gap:8, marginBottom:2 },
  stepNum: { width:24, height:24, borderRadius:"50%", background:"var(--color-primary)", color:"#fff", fontSize:12.5, fontWeight:700, display:"flex", alignItems:"center", justifyContent:"center", fontFamily:"var(--font-display)" },
  stepWhen: { fontSize:12, fontWeight:700, color:"var(--color-primary)", textTransform:"uppercase", letterSpacing:".04em" },
  stepT: { fontFamily:"var(--font-display)", fontWeight:700, fontSize:16, color:"var(--navy-700)" },
};

/* Investment property calculator, extra styles. */
const ip = {
  palette: ["var(--navy-700)", "var(--blue-500)", "var(--blue-300)", "var(--amber-500)", "#8DA2B8", "#C9D6E3", "var(--green-500)", "#E07A5F", "#6C5B7B", "#355C7D"],
  costsHead: { display:"flex", justifyContent:"space-between", alignItems:"center", gap:12, flexWrap:"wrap", margin:"10px 0 14px" },
  costsActions: { display:"flex", gap:14, alignItems:"center" },
  checkRow: { display:"flex", gap:10, alignItems:"flex-start", fontSize:13, lineHeight:1.5, color:"var(--text-body)", marginTop:2, cursor:"pointer" },
  checkbox: { marginTop:3, accentColor:"var(--color-primary)", width:16, height:16, flex:"none" },
  flowWrap: { padding:"8px 22px 16px", background:"#fff" },
  flowRow: { display:"flex", justifyContent:"space-between", alignItems:"baseline", marginBottom:6 },
  flowLabel: { fontSize:13, fontWeight:700, color:"var(--navy-700)" },
  flowValue: { fontFamily:"var(--font-display)", fontWeight:800, fontSize:20, color:"var(--navy-700)", fontVariantNumeric:"tabular-nums" },
  stackBar: { display:"flex", height:10, borderRadius:999, overflow:"hidden", background:"var(--border-subtle)" },
  lineList: { display:"grid", gap:6, marginTop:12 },
  lineRow: { display:"flex", alignItems:"center", gap:9, fontSize:13 },
  swatch: { width:11, height:11, borderRadius:3, flex:"none" },
  lineLabel: { flex:1, color:"var(--text-body)", lineHeight:1.3 },
  lineAmt: { fontWeight:700, color:"var(--navy-700)", fontVariantNumeric:"tabular-nums" },
  nonDed: { fontSize:11, color:"var(--text-subtle)", fontWeight:600, marginLeft:6 },
  stressGrid: { display:"grid", gap:1, background:"var(--border-subtle)" },
  stressTile: { background:"#fff", padding:"12px 16px", display:"flex", flexDirection:"column", gap:2 },
  stressL: { fontSize:12, fontWeight:700, color:"var(--text-muted)", textTransform:"uppercase", letterSpacing:".03em" },
  stressV: { fontFamily:"var(--font-display)", fontWeight:800, fontSize:20, color:"var(--navy-700)" },
  stressSub: { fontSize:12, color:"var(--text-subtle)" },
};

/* ===========================================================================
 * Maximum Home Purchase Price Calculator (WA owner-occupied)
 * Pure calculation logic lives in calculator-engine.js (window.MeshCalc).
 * This component is presentation only.
 * =========================================================================*/
const mfmt = (n) => "$" + Math.round(isFinite(n) ? n : 0).toLocaleString("en-AU");
const mpct = (x) => (isFinite(x) ? (x * 100).toFixed(1) : "0.0") + "%";
/* Indicative monthly principal-and-interest repayment: 30-year term at 6.5% p.a. */
const mpMonthlyRepayment = (loan) => {
  if (!(loan > 0)) return 0;
  const r = 0.065 / 12, n = 360;
  return loan * r / (1 - Math.pow(1 + r, -n));
};

const MP_LIMIT_LABEL = {
  BORROWING_CAPACITY: "your borrowing capacity",
  AVAILABLE_CASH: "your available cash",
  MIN_SAVED_DEPOSIT: "the scheme's minimum saved-deposit requirement",
  SCHEME_PRICE_CAP: "the government scheme property-price cap",
  SCHEME_MAX_LOAN: "the scheme's maximum loan limit",
  LVR_CAP: "the 97% total loan-to-value limit (including LMI)",
  INSUFFICIENT_FUNDS: "not having enough cash yet to cover the deposit and costs",
  UPPER_BOUND: "your borrowing capacity and cash",
};

function MoneyField({ id, label, helper, value, onChange, error, placeholder, icon }) {
  const [draft, setDraft] = React.useState(null);
  const show = (v) => (v == null || v === "" ? "" : Math.round(Number(v) || 0).toLocaleString("en-AU"));
  const onType = (e) => {
    const digits = e.target.value.replace(/[^\d]/g, "");
    if (digits === "") { setDraft(""); onChange(null); return; }
    const v = Number(digits);
    setDraft(v.toLocaleString("en-AU"));
    onChange(v);
  };
  const helpId = id + "-help", errId = id + "-err";
  const describedBy = [helper ? helpId : null, error ? errId : null].filter(Boolean).join(" ") || undefined;
  return (
    <div style={mp.field}>
      <label htmlFor={id} style={mp.label}>{icon && <span style={mp.legendIcon} aria-hidden="true">{icon}</span>}<span style={mp.legendText}>{label}</span></label>
      <div style={mp.moneyWrap}>
        <span style={mp.moneyPrefix} aria-hidden="true">$</span>
        <input id={id} type="text" inputMode="numeric" autoComplete="off" className="mpx-money"
          value={draft !== null ? draft : show(value)} onChange={onType} onBlur={() => setDraft(null)}
          placeholder={placeholder} aria-describedby={describedBy} aria-invalid={error ? "true" : undefined}
          style={{ ...mp.moneyInput, ...(error ? mp.inputError : {}) }}/>
      </div>
      {helper && <span id={helpId} style={mp.helper}>{helper}</span>}
      {error && <span id={errId} role="alert" style={mp.errorText}>{error}</span>}
    </div>
  );
}

function MPRadioGroup({ legend, name, options, value, onChange, helper, note }) {
  const helpId = name + "-help";
  return (
    <fieldset style={mp.fieldset} aria-describedby={helper ? helpId : undefined}>
      <legend style={mp.legend}>{legend}</legend>
      {helper && <span id={helpId} style={mp.helper}>{helper}</span>}
      <div style={mp.radioList}>
        {options.map((o) => {
          const active = value === o.value;
          const rid = name + "-" + o.value;
          return (
            <label key={o.value} htmlFor={rid} className="mpx-radiocard" style={{ ...mp.radioCard, ...(active ? mp.radioCardActive : {}) }}>
              <input type="radio" id={rid} name={name} value={o.value} checked={active}
                onChange={() => onChange(o.value)} style={mp.radioInput}/>
              <span style={mp.radioBody}>
                <span style={mp.radioLabel}>{o.label}</span>
                {o.desc && <span style={mp.radioDesc}>{o.desc}</span>}
              </span>
            </label>
          );
        })}
      </div>
      {note && <p style={mp.note}>{note}</p>}
    </fieldset>
  );
}

/* Segmented pill toggle (radiogroup) — friendlier than a stack of radio cards
   for yes/no and the scheme choice. The native radio is visually hidden
   but keeps keyboard focus, surfaced by .mpx-pill:focus-within in the scoped
   <style> block. */
function MPToggle({ legend, name, options, value, onChange, helper, note, icon }) {
  const helpId = name + "-help";
  return (
    <fieldset style={mp.fieldset} aria-describedby={helper ? helpId : undefined}>
      <legend style={mp.legend}>{icon && <span style={mp.legendIcon} aria-hidden="true">{icon}</span>}<span style={mp.legendText}>{legend}</span></legend>
      {helper && <span id={helpId} style={mp.helper}>{helper}</span>}
      <div style={mp.toggleRow} role="radiogroup" aria-label={legend}>
        {options.map((o) => {
          const active = value === o.value;
          const rid = name + "-" + o.value;
          return (
            <label key={o.value} htmlFor={rid} className="mpx-pill" style={{ ...mp.pill, ...(active ? mp.pillOn : {}) }}>
              <input type="radio" id={rid} name={name} value={o.value} checked={active} onChange={() => onChange(o.value)} style={mp.srOnly}/>
              <span style={{ ...mp.pillLabel, ...(active ? mp.pillLabelOn : {}) }}>{o.label}</span>
              {o.sub && <span style={{ ...mp.pillSub, ...(active ? mp.pillSubOn : {}) }}>{o.sub}</span>}
            </label>
          );
        })}
      </div>
      {note && <p style={mp.note}>{note}</p>}
    </fieldset>
  );
}

/* Shared input options + copy used by both the single-page and guided UIs. */
const MP_LOCATION_OPTIONS = [
  { value: "PERTH_CAPITAL_CITY", label: "Perth", sub: "capital-city area" },
  { value: "OTHER_WA_SOUTH_26", label: "Regional WA", sub: "South of the 26th" },
  { value: "OTHER_WA_NORTH_26", label: "Regional WA", sub: "North of the 26th" },
];
const MP_TYPE_OPTIONS = [
  { value: "ESTABLISHED_HOME", label: "Established", sub: "existing home" },
  { value: "NEW_COMPLETED_HOME", label: "Newly built", sub: "completed, never lived in" },
];
const MP_SCHEME_TOGGLE = [
  { value: "SCHEME_5", label: "Yes, 5% scheme", sub: "first home buyer" },
  { value: "SCHEME_2", label: "Yes, 2% scheme", sub: "single parent or guardian" },
  { value: "STANDARD", label: "No", sub: "standard lending" },
];
const MP_YESNO = [
  { value: "yes", label: "Yes" }, { value: "no", label: "No" },
];
const MP_YESNO_2 = [
  { value: "yes", label: "Yes" }, { value: "no", label: "No" },
];
const MP_PATHWAY_WARNING = {
  SCHEME_2: "To use this option you must be an eligible single parent or single legal guardian and meet all Housing Australia and participating-lender requirements. Eligibility is confirmed by Housing Australia and your lender, not by this tool.",
  SCHEME_5: "To use this option you must meet all Housing Australia and participating-lender requirements. Eligibility is confirmed by Housing Australia and your lender, not by this tool.",
  STANDARD: "Any LMI shown is an indicative guide only. LMI varies by lender, insurer, loan amount and application.",
};
const MP_LEAD = "See roughly the most you may be able to spend on a Western Australian home to live in, once your deposit, stamp duty, costs and any government help are taken into account.";

/* Shared result rendering, used by both UIs. */
function mpRows(d, showScheme, borrowingCapacity, totalCash) {
  const list = [
    ["Maximum purchase price", mfmt(d.headlinePrice)],
    ["Borrowing capacity entered", mfmt(borrowingCapacity || 0)],
    ["Total cash entered", mfmt(totalCash || 0)],
  ];
  if (d.fhog > 0) list.push(["First Home Owner Grant included", mfmt(d.fhog)]);
  list.push(
    ["Your cash contribution toward the property", mfmt(d.depositContribution)],
    ["Estimated WA stamp duty", mfmt(d.duty)],
    ["Other purchase costs", mfmt(d.otherCosts)],
  );
  if (d.lmi > 0) list.push(["Estimated LMI (indicative)", mfmt(d.lmi)]);
  list.push(
    ["Base loan before LMI", mfmt(d.baseLoan)],
    ["Total loan including LMI", mfmt(d.totalLoan)],
    ["Base LVR", mpct(d.baseLvr)],
    ["Total LVR including LMI", mpct(d.totalLvr)],
  );
  if (showScheme && d.schemeCap) list.push(["Scheme property-price cap", mfmt(d.schemeCap)]);
  if (d.remainingCash > 0) list.push(["Remaining unused cash", mfmt(d.remainingCash)]);
  return list;
}

/* One-line recap of the step 1 choices, shown on step 2. */
function mpRecap(s) {
  const loc = (MP_LOCATION_OPTIONS.find((o) => o.value === s.location) || {}).label;
  const typ = (MP_TYPE_OPTIONS.find((o) => o.value === s.propertyType) || {}).label;
  const sch = s.pathway === "SCHEME_5" ? "5% scheme" : s.pathway === "SCHEME_2" ? "2% scheme" : "Standard lending";
  return [loc, typ, sch].filter(Boolean).join(" · ");
}

function MPResultBlock({ d, heading, subheading, scheme, borrowingCapacity, totalCash }) {
  const [open, setOpen] = React.useState(false);
  const repay = d.feasible ? mpMonthlyRepayment(d.totalLoan) : 0;
  return (
    <div style={mp.resultBlock}>
      {heading && <div style={mp.resultBlockHead}>{heading}</div>}
      {subheading && <div style={mp.resultBlockSub}>{subheading}</div>}
      {!d.feasible ? (
        <p style={mp.resultUnfeasible}>
          Based on these figures we couldn't estimate a purchase price yet. There isn't enough to cover the deposit,
          duty and costs. A quick chat with Mesh Finance can help map out the gap and a plan to get there.
        </p>
      ) : (
        <React.Fragment>
          <div style={mp.bigPrice}>{mfmt(d.headlinePrice)}</div>
          <div style={mp.limitLine}>Limited by {MP_LIMIT_LABEL[d.limitingFactor] || "your figures"}.</div>
          {repay > 0 && (
            <div style={mp.repayBox}>
              <span style={mp.repayValue}>≈ {mfmt(repay)} <span style={mp.repayPer}>/ month</span></span>
              <span style={mp.repayCaption}>Indicative repayment on a ${mfmt(d.totalLoan).slice(1)} loan over 30 years, principal and interest at 6.5% p.a.</span>
            </div>
          )}
          <button type="button" aria-expanded={open} aria-controls={"mp-detail-" + (scheme ? "scheme" : "std")}
            onClick={() => setOpen(!open)} style={mp.detailsToggle}>
            {open ? "Hide the details" : "See the full breakdown"}
            <span aria-hidden="true" style={mp.detailsChevron}>{open ? "▲" : "▼"}</span>
          </button>
          {open && (
            <div id={"mp-detail-" + (scheme ? "scheme" : "std")}>
              <dl style={mp.figGrid}>
                {mpRows(d, scheme, borrowingCapacity, totalCash).map(([k, v], i) => (
                  <div key={i} style={mp.figRow}>
                    <dt style={mp.figK}>{k}</dt>
                    <dd style={mp.figV}>{v}</dd>
                  </div>
                ))}
              </dl>
              <div style={mp.breakdown}>
                <div style={mp.breakdownTitle}>How the money adds up</div>
                <div style={mp.brRow}><span>Maximum property price</span><span>{mfmt(d.fundsPosition.price)}</span></div>
                <div style={mp.brRow}><span>+ Stamp duty</span><span>{mfmt(d.fundsPosition.duty)}</span></div>
                <div style={mp.brRow}><span>+ Other purchase costs</span><span>{mfmt(d.fundsPosition.otherCosts)}</span></div>
                {d.fundsPosition.lmiCapitalised > 0 &&
                  <div style={mp.brRow}><span>+ Indicative LMI added to the loan</span><span>{mfmt(d.fundsPosition.lmiCapitalised)}</span></div>}
                <div style={{ ...mp.brRow, ...mp.brTotal }}><span>= Total transaction &amp; loan position</span><span>{mfmt(d.fundsPosition.totalPosition)}</span></div>
                <div style={mp.brSplit}>
                  <div><span style={mp.brSplitL}>Funded by your cash</span><span style={mp.brSplitV}>{mfmt(d.fundsPosition.cashFunded)}</span></div>
                  <div><span style={mp.brSplitL}>Purchase price funded by the loan</span><span style={mp.brSplitV}>{mfmt(d.fundsPosition.loanFundedPrice)}</span></div>
                  <div><span style={mp.brSplitL}>LMI added to the loan</span><span style={mp.brSplitV}>{mfmt(d.fundsPosition.lmiAddedToLoan)}</span></div>
                </div>
              </div>
            </div>
          )}
        </React.Fragment>
      )}
    </div>
  );
}

function MPResultView({ result, borrowingCapacity, totalCash, onNav }) {
  const { Alert, Button } = window.MeshFinanceDesignSystem_5c98d0;
  const { ArrowRight, Home } = window.MeshIcons;
  return (
    <div style={mp.resultCard} aria-live="polite">
      <div style={mp.resultLabel}><span style={mp.resultLabelIcon} aria-hidden="true"><Home width={24} height={24}/></span><span style={mp.legendText}>Your Estimated Maximum Purchase Price</span></div>
      {!result.ok ? (
        <p style={mp.prompt}>{result.messages && result.messages[0]}</p>
      ) : (
        <React.Fragment>
          <MPResultBlock d={result.primary} heading={result.usingScheme ? "Using the selected scheme" : null}
            scheme={result.usingScheme} borrowingCapacity={borrowingCapacity} totalCash={totalCash}/>
          {result.usingScheme && result.secondary && (
            <MPResultBlock d={result.secondary} heading="Estimated maximum without the government scheme"
              subheading="Standard lending, with indicative LMI and the 97% total loan-to-value limit, and no scheme price cap."
              scheme={false} borrowingCapacity={borrowingCapacity} totalCash={totalCash}/>
          )}
          {result.messages.map((m, i) => (<Alert key={i} variant="warning">{m}</Alert>))}
          <div style={mp.ctaWrap}>
            <Button block size="lg" onClick={() => onNav("contact")} iconRight={<ArrowRight width={18} height={18}/>}>
              Check this with Mesh Finance
            </Button>
          </div>
        </React.Fragment>
      )}
    </div>
  );
}

function MPDisclaimers({ lastReviewed }) {
  const { Alert } = window.MeshFinanceDesignSystem_5c98d0;
  return (
    <div style={mp.disclaimers}>
      <Alert variant="warning">
        LMI varies by lender, insurer, loan amount and application. This is a rough estimate only and may differ
        materially from the final premium.
      </Alert>
      <p style={mp.fine}>
        This calculator provides a general estimate only. It is not a loan approval, credit assessment,
        government-scheme eligibility assessment or quote for stamp duty or Lenders Mortgage Insurance. Actual
        borrowing capacity, property valuation, costs, LMI and eligibility will depend on the lender, insurer,
        RevenueWA, Housing Australia and your individual circumstances. Speak with Mesh Finance before entering into a
        property contract.
      </p>
      <p style={mp.fine}>
        Government thresholds and duty rates can change. Figures in this calculator use WA rules applying from
        7 May 2026 and should be reviewed regularly.
      </p>
      <p style={mp.reviewed}>Figures last reviewed {lastReviewed}.</p>
    </div>
  );
}

/* Shared input state + derived result for both UIs. */
function useMaxPurchaseInputs() {
  const MeshCalc = window.MeshCalc;
  const [borrowingCapacity, setBorrowingCapacity] = React.useState(null);
  const [totalCash, setTotalCash] = React.useState(null);
  const [location, setLocation] = React.useState("PERTH_CAPITAL_CITY");
  const [propertyType, setPropertyType] = React.useState("ESTABLISHED_HOME");
  const [pathway, setPathway] = React.useState("SCHEME_5");
  const [dutyElig, setDutyElig] = React.useState("no");
  const [fhogElig, setFhogElig] = React.useState("no");
  const [otherCosts, setOtherCosts] = React.useState(MeshCalc.CALC_CONFIG.defaultOtherPurchaseCosts);
  const isNew = propertyType === "NEW_COMPLETED_HOME";
  const result = React.useMemo(() => MeshCalc.calculateMaximumPurchasePrice({
    borrowingCapacity: borrowingCapacity || 0,
    totalCash: totalCash || 0,
    location, propertyType, pathway,
    // 5% scheme users are first home buyers, so the WA first home owner rate of
    // stamp duty applies automatically (no separate duty question needed).
    firstHomeDutyEligibility: pathway === "SCHEME_5" ? "yes" : dutyElig,
    fhogEligibility: isNew ? fhogElig : "no",
    otherPurchaseCosts: otherCosts == null ? MeshCalc.CALC_CONFIG.defaultOtherPurchaseCosts : otherCosts,
  }), [borrowingCapacity, totalCash, location, propertyType, pathway, dutyElig, fhogElig, otherCosts, isNew, MeshCalc]);
  return {
    borrowingCapacity, setBorrowingCapacity, totalCash, setTotalCash, location, setLocation,
    propertyType, setPropertyType, pathway, setPathway, dutyElig, setDutyElig, fhogElig, setFhogElig,
    otherCosts, setOtherCosts, isNew, result, lastReviewed: MeshCalc.CALC_CONFIG.lastReviewed,
  };
}

/* Adjustable "other purchase costs" — shared expandable control. */
function MPCostsToggle({ idPrefix, otherCosts, setOtherCosts }) {
  const [open, setOpen] = React.useState(false);
  return (
    <div style={mp.costsToggleWrap}>
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls={idPrefix + "-costs-panel"} style={mp.costsToggle}>
        {open ? "▾" : "▸"} Adjust purchase costs
      </button>
      {open && (
        <div id={idPrefix + "-costs-panel"} style={mp.costsPanel}>
          <MoneyField id={idPrefix + "-costs"} label="Other estimated purchase costs"
            helper="This allowance may include settlement, registration, inspections and lender-related costs. Your actual costs may differ. It does not include stamp duty or LMI."
            value={otherCosts} onChange={setOtherCosts}/>
        </div>
      )}
    </div>
  );
}

/* Two-step flow: step 1 = property + eligibility, step 2 = numbers + live estimate. */
function MaxPurchasePriceCalculator({ onNav, contactUrl = "/contact" }) {
  const { Alert, Button } = window.MeshFinanceDesignSystem_5c98d0;
  const { Building, Coins, MapPin, Home, Shield, Key, Star, ArrowRight } = window.MeshIcons;
  // These glyphs fill their 24x24 box by different amounts, so a fixed size
  // makes some look smaller than others. Per-icon sizes even out the optical
  // footprint so every chip's icon looks the same size.
  const MP_ICON_SIZE = new Map([[Home, 19], [Building, 19], [Coins, 19], [MapPin, 19], [Shield, 20], [Key, 21], [Star, 18]]);
  const ic = (I) => { const px = MP_ICON_SIZE.get(I) || 18; return <I width={px} height={px}/>; };
  const isMobile = window.useIsMobile();
  const s = useMaxPurchaseInputs();
  const [step, setStep] = React.useState(1);
  const [touched, setTouched] = React.useState(false);
  const capError = touched && !s.borrowingCapacity ? "Enter your borrowing capacity to see an estimate." : null;
  const cashError = touched && !s.totalCash ? "Enter the cash you have available." : null;
  const goStep = (n) => { setStep(n); window.scrollTo({ top: 0, behavior: "smooth" }); };

  const stepPill = (n, label) => (
    <div style={{ ...mp.stepPill, ...(step === n ? mp.stepPillOn : {}) }}>
      <span style={{ ...mp.stepNum, ...(step === n ? mp.stepNumOn : {}) }}>{n}</span>{label}
    </div>
  );

  return (
    <Shell onNav={onNav} badge="Calculator" title="Maximum Home Purchase Price Calculator" lead={MP_LEAD}>
      <style>{MP_STYLE_CSS}</style>
      <div style={mp.steps}>
        {stepPill(1, "Property & eligibility")}
        <span style={mp.stepDivider} aria-hidden="true"/>
        {stepPill(2, "Your numbers & estimate")}
      </div>

      {step === 1 ? (
        <div style={mp.stepCard}>
          <MPToggle legend="Where is the property?" name="mp-location" icon={ic(MapPin)} options={MP_LOCATION_OPTIONS} value={s.location} onChange={s.setLocation}
            note="Scheme price caps can depend on the exact suburb and postcode. Confirm the applicable cap with Mesh Finance."/>
          <MPToggle legend="What type of home is it?" name="mp-type" icon={ic(Home)} options={MP_TYPE_OPTIONS} value={s.propertyType} onChange={s.setPropertyType}/>
          <Alert variant="info">
            Buying land, building a home or considering a house and land package? These purchases need a more tailored
            calculation. <a href={contactUrl} onClick={(e) => { e.preventDefault(); onNav("contact"); }} style={mp.link}>Contact Mesh Finance</a> for a personalised estimate.
          </Alert>
          <MPToggle legend="Are you eligible for the 5% or 2% scheme?" name="mp-scheme" icon={ic(Shield)} options={MP_SCHEME_TOGGLE} value={s.pathway} onChange={s.setPathway}
            helper="These federal schemes let eligible buyers get in with a smaller deposit and no LMI. If neither applies, choose No and we'll use standard lending."/>
          {MP_PATHWAY_WARNING[s.pathway] && <Alert variant="warning">{MP_PATHWAY_WARNING[s.pathway]}</Alert>}

          {s.pathway === "SCHEME_5" && (
            <Alert variant="info">As a first home buyer using the 5% scheme, you'll qualify for the WA first home owner rate of stamp duty, so we've applied it for you.</Alert>
          )}
          {s.pathway === "SCHEME_2" && (
            <MPToggle legend="Are you also a first home buyer?" name="mp-fhb" icon={ic(Key)} options={MP_YESNO_2} value={s.dutyElig} onChange={s.setDutyElig}
              helper="The 2% scheme is for single parents and guardians, who aren't always first home buyers. First home buyers also qualify for the WA first home owner rate of stamp duty, which we'll apply."/>
          )}
          {s.pathway === "STANDARD" && (
            <MPToggle legend="Are you eligible for the WA first home owner rate of stamp duty?" name="mp-duty" icon={ic(Key)} options={MP_YESNO} value={s.dutyElig} onChange={s.setDutyElig}
              helper="First home buyers who meet the WA criteria may pay reduced or no stamp duty."/>
          )}

          {s.isNew && (
            <MPToggle legend="Are you eligible for the $10,000 WA First Home Owner Grant?" name="mp-fhog" icon={ic(Star)} options={MP_YESNO} value={s.fhogElig} onChange={s.setFhogElig}
              helper="The grant applies to newly built homes and can add to your available funds. It can't count towards a scheme's minimum deposit."/>
          )}

          <Button block size="lg" onClick={() => goStep(2)} iconRight={<ArrowRight width={18} height={18}/>}>Continue to your estimate</Button>
        </div>
      ) : (
        <div style={{ ...mp.layout, ...(isMobile ? mp.layoutMobile : {}) }}>
          <div style={mp.inputsCard}>
            <button type="button" onClick={() => goStep(1)} style={mp.backLink}>← Back to eligibility</button>
            <MoneyField id="mp-borrow" label="How much can you borrow?" icon={ic(Building)}
              helper="Enter the maximum home loan amount you have been told you may be able to borrow."
              value={s.borrowingCapacity} onChange={(v) => { s.setBorrowingCapacity(v); setTouched(true); }} error={capError} placeholder="e.g. 600,000"/>
            <MoneyField id="mp-cash" label="How much cash do you have available?" icon={ic(Coins)}
              helper="Include the funds you're comfortable using towards your deposit and purchase costs. We'll split it between the deposit, stamp duty and costs for you."
              value={s.totalCash} onChange={(v) => { s.setTotalCash(v); setTouched(true); }} error={cashError} placeholder="e.g. 90,000"/>
            <MPCostsToggle idPrefix="mp" otherCosts={s.otherCosts} setOtherCosts={s.setOtherCosts}/>
            <div style={mp.recap}>{mpRecap(s)}</div>
          </div>

          <div style={mp.resultCol}>
            <MPResultView result={s.result} borrowingCapacity={s.borrowingCapacity} totalCash={s.totalCash} onNav={onNav}/>
          </div>
        </div>
      )}

      <MPDisclaimers lastReviewed={s.lastReviewed}/>
    </Shell>
  );
}

const MP_STYLE_CSS = `
  .mpx-money { transition: border-color .15s ease, box-shadow .15s ease; }
  .mpx-money:focus { outline: none; border-color: var(--color-primary); box-shadow: 0 0 0 3px var(--blue-50); }
  .mpx-money::placeholder { color: var(--text-subtle); font-weight: 500; }
  .mpx-radiocard { transition: border-color .15s ease, background .15s ease; }
  .mpx-radiocard:hover { border-color: var(--blue-300); }
  .mpx-pill { transition: border-color .15s ease, background .15s ease, box-shadow .15s ease; }
  .mpx-pill:hover { border-color: var(--blue-300); }
  .mpx-pill:focus-within { outline: 2px solid var(--color-primary); outline-offset: 2px; }
`;

const mp = {
  layout: { display: "grid", gridTemplateColumns: "minmax(0,1fr) minmax(0,420px)", gap: 28, alignItems: "start", marginBottom: 28 },
  layoutMobile: { gridTemplateColumns: "minmax(0,1fr)", gap: 22 },
  steps: { display: "flex", alignItems: "center", gap: 10, marginBottom: 22, flexWrap: "wrap" },
  stepPill: { display: "inline-flex", alignItems: "center", gap: 8, fontSize: 13.5, fontWeight: 600, color: "var(--text-muted)" },
  stepPillOn: { color: "var(--navy-700)" },
  stepNum: { display: "inline-flex", alignItems: "center", justifyContent: "center", width: 24, height: 24, borderRadius: "50%",
    background: "var(--blue-50)", color: "var(--text-muted)", fontSize: 13, fontWeight: 700, flex: "none" },
  stepNumOn: { background: "var(--color-primary)", color: "#fff" },
  stepDivider: { flex: "0 1 40px", height: 2, background: "var(--border-subtle)", borderRadius: 2 },
  stepCard: { display: "flex", flexDirection: "column", gap: 24, background: "#fff",
    borderRadius: "var(--radius-lg)", border: "1px solid var(--border-subtle)", boxShadow: "0 1px 3px rgba(16,42,67,0.06)",
    padding: "26px 24px", maxWidth: 680, margin: "0 auto 28px" },
  backLink: { alignSelf: "flex-start", background: "none", border: "none", padding: 0, cursor: "pointer",
    color: "var(--color-primary)", fontWeight: 600, fontSize: 14, marginBottom: 2 },
  recap: { fontSize: 13, color: "var(--text-muted)", borderTop: "1px solid var(--border-subtle)", paddingTop: 12, marginTop: 2 },
  inputs: { display: "flex", flexDirection: "column", gap: 22 },
  inputsCard: { display: "flex", flexDirection: "column", gap: 24, background: "#fff",
    borderRadius: "var(--radius-lg)", border: "1px solid var(--border-subtle)", boxShadow: "0 1px 3px rgba(16,42,67,0.06)", padding: "26px 24px" },
  startHere: { alignSelf: "flex-start", display: "inline-flex", alignItems: "center", gap: 6,
    background: "var(--color-primary)", color: "#fff", fontFamily: "var(--font-body)", fontWeight: 700,
    fontSize: 11.5, letterSpacing: ".08em", textTransform: "uppercase", padding: "5px 13px", borderRadius: 999, marginBottom: -10 },
  field: { display: "flex", flexDirection: "column", gap: 6 },
  label: { fontFamily: "var(--font-body)", fontWeight: 600, fontSize: 15, color: "var(--text-strong)", display: "flex", alignItems: "center" },
  legendIcon: { display: "inline-flex", alignItems: "center", justifyContent: "center", width: 28, height: 28, borderRadius: 9,
    background: "var(--blue-50)", color: "var(--color-primary)", marginRight: 10, verticalAlign: "middle", flex: "none" },
  legendText: { verticalAlign: "middle" },
  resultLabelIcon: { display: "inline-flex", alignItems: "center", justifyContent: "center", width: 38, height: 38, borderRadius: 11,
    background: "rgba(255,255,255,0.22)", color: "#fff", marginRight: 12, verticalAlign: "middle", flex: "none" },
  helper: { fontSize: 13, lineHeight: 1.5, color: "var(--text-muted)" },
  errorText: { fontSize: 13, color: "var(--color-danger)", fontWeight: 600 },
  moneyWrap: { position: "relative", display: "flex", alignItems: "center" },
  moneyPrefix: { position: "absolute", left: 14, fontWeight: 700, fontSize: 16, color: "var(--text-muted)" },
  moneyInput: { width: "100%", fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 18, color: "var(--navy-700)",
    background: "var(--surface-page)", border: "1.5px solid var(--border-subtle)", borderRadius: 12, padding: "13px 14px 13px 28px", lineHeight: 1.3 },
  inputError: { border: "1px solid var(--color-danger)" },

  fieldset: { border: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 8, minWidth: 0 },
  legend: { fontFamily: "var(--font-body)", fontWeight: 600, fontSize: 15, color: "var(--text-strong)", padding: 0, marginBottom: 2, display: "flex", alignItems: "center" },
  radioList: { display: "flex", flexDirection: "column", gap: 8 },
  radioCard: { display: "flex", gap: 12, alignItems: "flex-start", padding: "13px 15px", borderRadius: 14,
    border: "1.5px solid var(--border-subtle)", background: "#fff", cursor: "pointer" },
  radioCardActive: { border: "1.5px solid var(--color-primary)", background: "var(--blue-50)" },
  radioInput: { marginTop: 3, accentColor: "var(--color-primary)", width: 17, height: 17, flex: "none", cursor: "pointer" },
  radioBody: { display: "flex", flexDirection: "column", gap: 2, minWidth: 0 },
  radioLabel: { fontSize: 14.5, fontWeight: 600, color: "var(--text-strong)", lineHeight: 1.35 },
  radioDesc: { fontSize: 13, color: "var(--text-muted)", lineHeight: 1.45 },
  toggleRow: { display: "flex", flexWrap: "wrap", gap: 8 },
  pill: { flex: "1 1 110px", minWidth: 104, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
    textAlign: "center", gap: 2, padding: "11px 12px", borderRadius: 12, border: "1.5px solid var(--border-subtle)", background: "#fff", cursor: "pointer", position: "relative" },
  pillOn: { border: "1.5px solid var(--color-primary)", background: "var(--blue-50)" },
  pillLabel: { fontSize: 13.5, fontWeight: 700, color: "var(--text-strong)", lineHeight: 1.25 },
  pillLabelOn: { color: "var(--blue-600)" },
  pillSub: { fontSize: 11.5, color: "var(--text-muted)", lineHeight: 1.3 },
  pillSubOn: { color: "var(--blue-500)" },
  srOnly: { position: "absolute", width: 1, height: 1, padding: 0, margin: -1, overflow: "hidden", clip: "rect(0 0 0 0)", whiteSpace: "nowrap", border: 0 },
  note: { fontSize: 12.5, lineHeight: 1.5, color: "var(--text-muted)", margin: "4px 0 0", fontStyle: "italic" },
  link: { color: "var(--color-primary)", fontWeight: 600, textDecoration: "underline" },

  costsToggleWrap: {},
  costsToggle: { appearance: "none", background: "none", border: "none", padding: "4px 0", cursor: "pointer",
    fontFamily: "var(--font-body)", fontWeight: 600, fontSize: 14.5, color: "var(--color-primary)" },
  costsPanel: { marginTop: 12, padding: 16, background: "var(--surface-page)", borderRadius: "var(--radius-md)", border: "1px solid var(--border-subtle)" },

  resultCol: { position: "sticky", top: 90 },
  resultCard: { background: "#fff", borderRadius: "var(--radius-lg)", boxShadow: "var(--shadow-md)", overflow: "hidden",
    display: "flex", flexDirection: "column" },
  resultLabel: { background: "linear-gradient(135deg, var(--blue-600), var(--blue-500))", color: "#fff",
    padding: "20px 22px", fontSize: 18.5, fontWeight: 700, letterSpacing: "-.01em", lineHeight: 1.2, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center" },
  prompt: { padding: "24px 22px", fontSize: 15, lineHeight: 1.55, color: "var(--text-muted)", margin: 0 },
  resultBlock: { padding: "20px 22px", borderBottom: "1px solid var(--border-subtle)" },
  resultBlockHead: { fontSize: 12.5, fontWeight: 700, textTransform: "uppercase", letterSpacing: ".06em", color: "var(--color-primary)", marginBottom: 6 },
  resultBlockSub: { fontSize: 12.5, color: "var(--text-muted)", lineHeight: 1.45, marginBottom: 10 },
  resultUnfeasible: { fontSize: 14.5, lineHeight: 1.55, color: "var(--text-body)", margin: 0 },
  bigPrice: { fontFamily: "var(--font-display)", fontWeight: 800, fontSize: 40, lineHeight: 1, letterSpacing: "-.02em", color: "var(--navy-700)" },
  limitLine: { fontSize: 13, color: "var(--text-muted)", marginTop: 8, marginBottom: 14 },
  repayBox: { display: "flex", flexDirection: "column", gap: 3, padding: "13px 15px", background: "var(--blue-50)",
    borderRadius: 12, marginBottom: 14 },
  repayValue: { fontFamily: "var(--font-display)", fontWeight: 800, fontSize: 22, color: "var(--navy-700)", lineHeight: 1 },
  repayPer: { fontFamily: "var(--font-body)", fontWeight: 600, fontSize: 13.5, color: "var(--text-muted)" },
  repayCaption: { fontSize: 11.5, color: "var(--text-muted)", lineHeight: 1.4 },
  detailsToggle: { appearance: "none", background: "none", border: "none", cursor: "pointer", fontFamily: "var(--font-body)",
    fontWeight: 600, fontSize: 13.5, color: "var(--color-primary)", padding: "4px 0", display: "inline-flex", alignItems: "center", gap: 6 },
  detailsChevron: { fontSize: 10 },
  figGrid: { margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 0 },
  figRow: { display: "flex", justifyContent: "space-between", gap: 14, padding: "7px 0", borderTop: "1px solid var(--border-subtle)" },
  figK: { fontSize: 13.5, color: "var(--text-muted)", lineHeight: 1.4, margin: 0 },
  figV: { fontSize: 13.5, fontWeight: 700, color: "var(--navy-700)", margin: 0, whiteSpace: "nowrap" },
  breakdown: { marginTop: 16, padding: 14, background: "var(--blue-50)", borderRadius: "var(--radius-md)" },
  breakdownTitle: { fontSize: 12.5, fontWeight: 700, color: "var(--navy-700)", marginBottom: 8 },
  brRow: { display: "flex", justifyContent: "space-between", gap: 12, fontSize: 13, color: "var(--text-body)", padding: "3px 0" },
  brTotal: { fontWeight: 700, color: "var(--navy-700)", borderTop: "1px solid var(--border-subtle)", marginTop: 4, paddingTop: 7 },
  brSplit: { marginTop: 10, display: "grid", gap: 6 },
  brSplitL: { fontSize: 12, color: "var(--text-muted)", display: "block" },
  brSplitV: { fontSize: 13.5, fontWeight: 700, color: "var(--navy-700)" },
  ctaWrap: { padding: "18px 22px" },

  disclaimers: { display: "flex", flexDirection: "column", gap: 12, maxWidth: 820 },
  fine: { fontSize: 12.5, lineHeight: 1.55, color: "var(--text-muted)", margin: 0 },
  reviewed: { fontSize: 12, color: "var(--text-subtle)", margin: "2px 0 0", fontStyle: "italic" },
};

const c = {
  head: { background:"var(--blue-50)" },
  headInner: { maxWidth:"var(--container-max)", margin:"0 auto", padding:"48px 28px 52px",
    display:"flex", flexDirection:"column", gap:16, alignItems:"flex-start" },
  body: { background:"var(--surface-page)", padding:"48px 0 72px" },
  inner: { maxWidth:"var(--container-max)", margin:"0 auto", padding:"0 28px" },
  h1: { fontSize:40, margin:0, color:"var(--navy-700)", letterSpacing:"-.02em", maxWidth:760 },
  lead: { fontSize:17, lineHeight:1.6, color:"var(--text-body)", margin:0, maxWidth:760 },
  layout: { display:"grid", gridTemplateColumns:"1fr 380px", gap:24, alignItems:"start", marginBottom:24 },
  layoutMobile: { gridTemplateColumns:"1fr" },
  fieldGrid: { display:"grid", gridTemplateColumns:"1fr 1fr", gap:"0 24px" },
  fieldGridMobile: { gridTemplateColumns:"1fr" },
  field: { marginBottom:22 },
  fieldTop: { display:"flex", justifyContent:"space-between", alignItems:"baseline", marginBottom:9 },
  label: { fontFamily:"var(--font-body)", fontWeight:600, fontSize:14, color:"var(--text-strong)" },
  value: { fontFamily:"var(--font-display)", fontWeight:700, fontSize:16, color:"var(--color-primary)" },
  valWrap: { display:"flex", alignItems:"center", gap:6 },
  valAffix: { fontFamily:"var(--font-display)", fontWeight:700, fontSize:15, color:"var(--color-primary)" },
  valInput: { width:104, fontFamily:"var(--font-display)", fontWeight:700, fontSize:15.5, color:"var(--color-primary)",
    textAlign:"right", background:"#fff", border:"1px solid var(--border-subtle)", borderRadius:"var(--radius-sm)",
    padding:"6px 10px", lineHeight:1.3 },
  range: { width:"100%", accentColor:"var(--color-primary)", height:6, cursor:"pointer" },
  inputWrap: { position:"relative", display:"flex", alignItems:"center" },
  inputPrefix: { position:"absolute", left:14, fontFamily:"var(--font-body)", fontWeight:600, fontSize:15, color:"var(--text-muted)" },
  numInput: { width:"100%", fontFamily:"var(--font-body)", fontSize:15.5, color:"var(--text-strong)",
    background:"#fff", border:"1px solid var(--border-subtle)", borderRadius:"var(--radius-sm)",
    padding:"11px 14px", lineHeight:1.4, appearance:"none" },
  numInputPad: { paddingLeft:28 },
  inputHint: { fontSize:12.5, color:"var(--text-muted)", marginTop:5 },
  toggleRow: { display:"flex", gap:8, marginTop:6 },
  toggleBtn: { flex:1, padding:"10px 12px", borderRadius:"var(--radius-sm)", border:"1px solid var(--border-subtle)",
    background:"#fff", fontFamily:"var(--font-body)", fontWeight:600, fontSize:13.5, color:"var(--text-muted)", cursor:"pointer" },
  toggleBtnActive: { background:"var(--color-primary)", color:"#fff", borderColor:"var(--color-primary)" },

  result: { position:"sticky", top:90, overflow:"hidden", border:"none", boxShadow:"var(--shadow-md)" },
  resultMobile: { position:"static" },
  resultTop: { background:"linear-gradient(135deg, var(--blue-600), var(--blue-500))", color:"#fff",
    padding:"30px 28px 26px", display:"flex", flexDirection:"column", gap:6 },
  resultLabel: { fontSize:13.5, color:"rgba(255,255,255,.85)", fontWeight:500 },
  resultBig: { fontFamily:"var(--font-display)", fontWeight:800, fontSize:42, lineHeight:1, letterSpacing:"-.02em" },
  resultSub: { fontSize:13.5, color:"rgba(255,255,255,.9)", marginTop:4 },
  resultGrid: { display:"grid", gridTemplateColumns:"1fr 1fr", gap:1, background:"var(--border-subtle)" },
  miniStat: { background:"#fff", padding:"18px 22px", display:"flex", flexDirection:"column", gap:3 },
  miniV: { fontFamily:"var(--font-display)", fontWeight:700, fontSize:20, color:"var(--navy-700)" },
  miniL: { fontSize:12.5, color:"var(--text-muted)" },
  resultFoot: { padding:22, background:"#fff", display:"flex", flexDirection:"column", gap:10 },
  embedFrame: { width:"100%", height:900, border:"none", display:"block" },

  compareHeadline: { fontFamily:"var(--font-display)", fontWeight:700, fontSize:22, lineHeight:1.3, letterSpacing:"-.01em" },
  compareHeading: { padding:"16px 22px 4px", background:"#fff", display:"flex", flexDirection:"column", gap:2 },
  compareHeadingT: { fontSize:13.5, fontWeight:700, color:"var(--navy-700)" },
  compareHeadingSub: { fontSize:12.5, color:"var(--text-muted)" },
  compareGrid: { display:"grid", gridTemplateColumns:"1fr 1fr", gap:1, background:"var(--border-subtle)" },
  compareCard: { background:"#fff", padding:"14px 20px 18px", display:"flex", flexDirection:"column", gap:6 },
  compareCardWin: { background:"var(--blue-50)" },
  compareLabelRow: { display:"flex", flexWrap:"wrap", alignItems:"center", gap:8, minHeight:38 },
  compareLabel: { fontSize:12.5, fontWeight:600, color:"var(--text-strong)" },
  compareBigRow: { display:"flex", flexWrap:"wrap", alignItems:"center", gap:8 },
  compareBig: { fontFamily:"var(--font-display)", fontWeight:800, fontSize:23, color:"var(--navy-700)" },
  compareSub: { fontSize:12.5, color:"var(--text-muted)" },
  breakEvenBox: { padding:"18px 22px", background:"#fff", borderTop:"1px solid var(--border-subtle)", display:"flex", flexDirection:"column", gap:5 },
  sectionT: { fontFamily:"var(--font-display)", fontSize:15, fontWeight:700, color:"var(--navy-700)", margin:"4px 0 14px" },
  debtRow: { display:"grid", gridTemplateColumns:"1.1fr 1fr .8fr 1fr auto", gap:"0 14px", alignItems:"end", paddingBottom:4, borderBottom:"1px solid var(--border-subtle)", marginBottom:14 },
  debtRowMobile: { gridTemplateColumns:"1fr 1fr" },
  select: { width:"100%", minWidth:0, padding:"11px 12px", border:"1px solid var(--border-default)", borderRadius:"var(--radius-md)", fontSize:15, fontFamily:"var(--font-body)", background:"#fff", color:"var(--text-strong)" },
  removeBtn: { background:"none", border:"none", color:"var(--text-subtle)", fontSize:13, fontWeight:600, cursor:"pointer", padding:0, fontFamily:"var(--font-body)", textDecoration:"underline", textUnderlineOffset:2 },
  addBtn: { background:"var(--blue-50)", border:"1px dashed var(--color-primary)", color:"var(--color-primary)", borderRadius:"var(--radius-md)", padding:"10px 16px", fontSize:14, fontWeight:600, cursor:"pointer", fontFamily:"var(--font-body)" },
  perMonth: { fontSize:13, fontWeight:600, color:"var(--text-muted)" },
  breakEvenLabel: { fontSize:13, fontWeight:700, color:"var(--navy-700)" },
  breakEvenBody: { fontSize:13.5, lineHeight:1.5, color:"var(--text-muted)" },
  resultKicker: { fontSize:14.5, color:"rgba(255,255,255,.92)", fontWeight:500, marginTop:2 },
  statTiles: { display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginTop:8 },
  statTile: { background:"rgba(255,255,255,.14)", border:"1px solid rgba(255,255,255,.22)", borderRadius:"var(--radius-md)", padding:"12px 14px", display:"flex", flexDirection:"column", gap:2 },
  statV: { fontFamily:"var(--font-display)", fontWeight:800, fontSize:26, lineHeight:1.05, letterSpacing:"-.02em" },
  statL: { fontSize:12.5, color:"rgba(255,255,255,.88)", lineHeight:1.35 },
  statFoot: { fontSize:11.5, color:"rgba(255,255,255,.78)", lineHeight:1.35, marginTop:2 },
  freedTile: { marginTop:10, background:"#fff", color:"var(--navy-700)", borderRadius:"var(--radius-md)", padding:"14px 16px", display:"flex", flexWrap:"wrap", alignItems:"flex-end", justifyContent:"space-between", gap:"8px 12px", boxShadow:"var(--shadow-sm)" },
  freedL: { display:"block", fontSize:12.5, fontWeight:700, color:"var(--color-primary)", textTransform:"uppercase", letterSpacing:".04em", marginBottom:2 },
  freedV: { fontFamily:"var(--font-display)", fontWeight:800, fontSize:32, lineHeight:1, letterSpacing:"-.02em", color:"var(--navy-700)", whiteSpace:"nowrap" },
  freedPer: { fontSize:14, fontWeight:600, color:"var(--text-muted)", letterSpacing:0 },
  freedYear: { fontSize:13, fontWeight:700, color:"var(--green-600)", background:"var(--green-50)", borderRadius:999, padding:"4px 10px", whiteSpace:"nowrap" },
  resultNote: { marginTop:12, fontSize:13.5, lineHeight:1.5, color:"#fff", background:"rgba(255,255,255,.12)", borderLeft:"3px solid rgba(255,255,255,.7)", borderRadius:"0 var(--radius-sm) var(--radius-sm) 0", padding:"10px 12px" },
  /* Subgrid keeps the six rows (head, amount, bar label, bar, debt-free, note)
     level across cards that sit side by side, whatever the header wraps to.
     Browsers without subgrid fall back to a plain grid with auto rows. */
  optCard: { background:"#fff", padding:"16px 18px 18px", display:"grid", gridTemplateRows:"subgrid", gridRow:"span 6", rowGap:7, alignContent:"start", alignItems:"start" },
  optLabelWrap: { display:"flex", flexDirection:"column", alignItems:"flex-start", gap:4 },
  optCardWin: { background:"var(--green-50)" },
  optHead: { display:"flex", alignItems:"flex-start", gap:8 },
  optIcon: { flex:"none", width:28, height:28, borderRadius:"50%", background:"var(--blue-50)", color:"var(--color-primary)", display:"flex", alignItems:"center", justifyContent:"center" },
  optIconWin: { background:"var(--color-success)", color:"#fff" },
  optLabel: { fontSize:13, fontWeight:700, color:"var(--navy-700)", lineHeight:1.25 },
  winPill: { fontSize:10.5, fontWeight:700, color:"var(--green-600)", background:"#fff", border:"1px solid var(--green-500)", borderRadius:999, padding:"1px 7px", letterSpacing:".02em", textTransform:"uppercase", lineHeight:1.5 },
  barRow: { display:"flex", justifyContent:"space-between", alignItems:"baseline", gap:8, marginTop:2, alignSelf:"end" },
  barLabel: { fontSize:12, color:"var(--text-muted)" },
  barValue: { fontSize:13, fontWeight:700, color:"var(--navy-700)", fontVariantNumeric:"tabular-nums" },
  barTrack: { height:6, borderRadius:999, background:"var(--border-subtle)", overflow:"hidden" },
  barFill: { height:"100%", borderRadius:999, background:"var(--color-primary)", transition:"width .35s ease" },
  barFillWin: { background:"var(--color-success)" },
  optNote: { fontSize:12, color:"var(--text-subtle)", lineHeight:1.4 },
  debtCard: { background:"var(--surface-page)", border:"1px solid var(--border-subtle)", borderRadius:"var(--radius-lg)", padding:"12px 16px 0", marginBottom:12 },
  debtCardHead: { display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:10 },
  debtCardTitle: { display:"flex", alignItems:"center", gap:8, fontFamily:"var(--font-display)", fontWeight:700, fontSize:14, color:"var(--navy-700)" },
  debtNum: { width:22, height:22, borderRadius:"50%", background:"var(--color-primary)", color:"#fff", fontSize:12, fontWeight:700, display:"flex", alignItems:"center", justifyContent:"center" },
  debtGrid: { display:"grid", gap:"0 14px", alignItems:"start" },
  debtFootRow: { display:"flex", justifyContent:"space-between", alignItems:"center", gap:12, flexWrap:"wrap", marginTop:4 },
  debtTotals: { fontSize:13, color:"var(--text-muted)", fontWeight:600 },
};

Object.assign(window, { MeshCalculatorScreen: CalculatorScreen });

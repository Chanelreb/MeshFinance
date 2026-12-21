/* RBA cash rate page: one evergreen address, updated after every decision.
   All the words and numbers live in content-data.js under `rba`, so an update
   after a decision is a data edit, not a code change. The repayment table is
   computed here from the illustrative rate in that data. */
function RbaCashRateScreen({ onNav }) {
  const DS = window.MeshFinanceDesignSystem_5c98d0;
  const { Breadcrumb, Badge, Button, Card, Accordion } = DS;
  const isMobile = window.useIsMobile();
  const d = window.MeshContent.rba;
  const faqs = (window.MeshContent.pageFaqs && window.MeshContent.pageFaqs["rba-cash-rate"]) || [];
  const go = (id) => (e) => { e.preventDefault(); onNav(id); };
  const L = ({ to, children }) => <a href={window.meshHref(to)} onClick={go(to)} style={rbaS.link}>{children}</a>;

  /* Monthly principal-and-interest repayment over `years` at annual `rate`. */
  const pmt = (principal, rate, years) => {
    const r = rate / 100 / 12, n = years * 12;
    return principal * r / (1 - Math.pow(1 + r, -n));
  };
  const money = (n) => "$" + Math.round(n).toLocaleString("en-AU");
  const step = d.table.step;
  const rows = d.table.loans.map((loan) => {
    const before = pmt(loan, d.table.rate, 30);
    const after = pmt(loan, d.table.rate + step, 30);
    const year = pmt(loan, d.table.rate + d.table.yearRise, 30);
    const cut = pmt(loan, d.table.rate - step, 30);
    return [money(loan), money(before), money(after), "+" + money(after - before), "+" + money(year - before), money(before - cut) + " less"];
  });

  const rt = (content) => Array.isArray(content)
    ? content.map((run, i) => typeof run === "string" ? run
        : run.href ? <a key={i} href={run.href} target="_blank" rel="noopener noreferrer" style={rbaS.link}>{run.t}</a>
        : <a key={i} href={window.meshHref(run.to)} onClick={go(run.to)} style={rbaS.link}>{run.t}</a>)
    : content;

  return (
    <div>
      <section style={rbaS.head}>
        <div style={rbaS.headInner}>
          <Breadcrumb items={[
            {label:"Home", href:window.meshHref("home"), onClick:go("home")},
            {label:"Guides and Tools", href:window.meshHref("knowledge-centre"), onClick:go("knowledge-centre")},
            {label:"RBA Cash Rate"}]}/>
          <Badge color="blue" dot>Updated {d.updated}</Badge>
          <h1 style={rbaS.h1}>{d.title}</h1>
          <p style={rbaS.lead}>{d.lead}</p>
          <div style={{...rbaS.stats, ...(isMobile ? rbaS.statsMobile : {})}}>
            <div style={rbaS.stat}><span style={rbaS.statN}>{d.rate}%</span><span style={rbaS.statL}>Cash rate target</span></div>
            <div style={rbaS.stat}><span style={rbaS.statN}>{d.move}</span><span style={rbaS.statL}>Last decision, {d.decisionDate}</span></div>
            <div style={rbaS.stat}><span style={rbaS.statN}>{d.nextShort}</span><span style={rbaS.statL}>Next decision</span></div>
          </div>
        </div>
      </section>

      <section style={rbaS.bodySection}>
        <div style={{...rbaS.inner, ...(isMobile ? rbaS.innerMobile : {})}}>
          <div style={rbaS.main}>
            {d.sections.map((s, i) => (
              <div key={i} style={rbaS.block}>
                <h2 style={rbaS.h2}>{s.h}</h2>
                {s.body.map((p, k) => <p key={k} style={rbaS.p}>{rt(p)}</p>)}
                {s.list && <ul style={rbaS.list}>{s.list.map((it, k) => <li key={k} style={rbaS.li}>{rt(it)}</li>)}</ul>}
                {s.after && s.after.map((p, k) => <p key={"a" + k} style={{...rbaS.p, ...(k === 0 ? { marginTop: 16 } : {})}}>{rt(p)}</p>)}
                {s.table && (
                  <div style={rbaS.tableWrap}>
                    <table style={rbaS.table}>
                      <thead><tr>
                        {["Loan", "Now (" + d.table.rate.toFixed(2) + "%)", "After +" + step.toFixed(2) + "%", "Per month", "If rates rose " + d.table.yearRise.toFixed(2) + "%", "After a " + step.toFixed(2) + "% cut"].map((h, k) => (
                          <th key={k} style={{...rbaS.th, textAlign: k === 0 ? "left" : "right"}}>{h}</th>
                        ))}
                      </tr></thead>
                      <tbody>
                        {rows.map((row, r) => (
                          <tr key={r}>{row.map((c, k) => <td key={k} style={{...rbaS.td, textAlign: k === 0 ? "left" : "right", ...(k === 0 ? rbaS.tdFirst : {})}}>{c}</td>)}</tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
                {s.table && <p style={rbaS.note}>{d.table.note}</p>}
                {s.steps && (
                  <div style={rbaS.numGrid}>
                    {s.steps.map((n, j) => (
                      <div key={j} style={rbaS.numCard}>
                        <span style={rbaS.numBadge}>{j + 1}</span>
                        <div><div style={rbaS.numT}>{n.t}</div><div style={rbaS.numB}>{rt(n.b)}</div></div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}

            <div style={rbaS.block}>
              <h2 style={rbaS.h2}>Recent decisions</h2>
              <div style={rbaS.tableWrap}>
                <table style={rbaS.table}>
                  <thead><tr><th style={rbaS.th}>Meeting</th><th style={{...rbaS.th, textAlign:"right"}}>Decision</th><th style={{...rbaS.th, textAlign:"right"}}>Cash rate</th></tr></thead>
                  <tbody>
                    {d.history.map((h, i) => (
                      <tr key={i}><td style={{...rbaS.td, ...rbaS.tdFirst}}>{h.date}</td><td style={{...rbaS.td, textAlign:"right"}}>{h.move}</td><td style={{...rbaS.td, textAlign:"right"}}>{h.rate}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {faqs.length > 0 && (
              <div style={rbaS.block}>
                <h2 style={rbaS.h2}>Cash rate questions we get asked</h2>
                <Accordion defaultOpen={[0]} items={faqs.map(f => ({question:f.q, answer:f.a}))}/>
              </div>
            )}

            <window.MeshClosingCta style={{marginTop:32}} actions={<React.Fragment>
                <Button size="lg" onClick={()=>onNav("home-loan-review")}>Book a free home loan review</Button>
                <Button variant="secondary" size="lg" onClick={()=>onNav("calc-loan-repayment")}>Repayment calculator</Button>
              </React.Fragment>}>{d.closing}</window.MeshClosingCta>
            <p style={rbaS.disclaimer}>{d.disclaimer}</p>
          </div>

          <aside style={rbaS.aside}>
            <Card elevation="shadow" style={{position:"sticky", top:90, padding:20}}>
              <h3 style={rbaS.sideH}>Keep reading</h3>
              <div style={rbaS.sideList}>
                {d.related.map((r, i) => (
                  <a key={i} href={window.meshHref(r.to)} onClick={go(r.to)} style={rbaS.sideItem}>{r.t}</a>
                ))}
              </div>
            </Card>
          </aside>
        </div>
      </section>
    </div>
  );
}

const rbaS = {
  head: { background:"var(--blue-50)" },
  headInner: { maxWidth:"var(--container-max)", margin:"0 auto", padding:"28px 28px 40px" },
  h1: { fontSize:34, margin:"14px 0 8px", color:"var(--navy-700)", letterSpacing:"-.02em", lineHeight:1.15, maxWidth:820 },
  lead: { fontSize:16.5, lineHeight:1.65, color:"var(--text-body)", margin:"0 0 22px", maxWidth:820 },
  stats: { display:"grid", gridTemplateColumns:"repeat(3, minmax(0, 220px))", gap:14 },
  statsMobile: { gridTemplateColumns:"1fr 1fr" },
  stat: { background:"#fff", borderRadius:"var(--radius-md)", padding:"14px 18px", display:"flex", flexDirection:"column", gap:2,
    boxShadow:"0 1px 2px rgba(16,42,67,.06)" },
  statN: { fontFamily:"var(--font-display)", fontWeight:800, fontSize:26, color:"var(--navy-700)", letterSpacing:"-.02em" },
  statL: { fontSize:12.5, color:"var(--text-subtle)", fontWeight:600 },
  bodySection: { background:"var(--surface-page)", padding:"44px 0 80px" },
  inner: { maxWidth:"var(--container-max)", margin:"0 auto", padding:"0 28px",
    display:"grid", gridTemplateColumns:"1fr 320px", gap:44, alignItems:"start" },
  innerMobile: { gridTemplateColumns:"1fr", padding:"0 20px", gap:28 },
  main: { maxWidth:720 },
  block: { marginTop:28 },
  h2: { fontSize:21, margin:"0 0 10px", color:"var(--navy-700)" },
  p: { fontSize:15.5, lineHeight:1.65, color:"var(--text-body)", margin:"0 0 12px" },
  list: { listStyle:"disc", margin:"6px 0 0", padding:"0 0 0 20px", display:"grid", gap:8 },
  li: { fontSize:15, lineHeight:1.55, color:"var(--text-body)" },
  link: { color:"var(--color-primary)", fontWeight:600, textDecoration:"underline", textUnderlineOffset:2 },
  tableWrap: { overflowX:"auto", margin:"10px 0 0", border:"1px solid var(--border-subtle)", borderRadius:"var(--radius-md)" },
  table: { borderCollapse:"collapse", width:"100%", fontSize:14.5, minWidth:440 },
  th: { padding:"11px 16px", background:"var(--blue-50)", color:"var(--navy-700)", fontWeight:700, fontSize:13, textAlign:"left",
    borderBottom:"2px solid var(--border-subtle)", whiteSpace:"nowrap" },
  td: { padding:"11px 16px", borderBottom:"1px solid var(--border-subtle)", color:"var(--text-body)", whiteSpace:"nowrap", fontVariantNumeric:"tabular-nums" },
  tdFirst: { fontWeight:600, color:"var(--text-strong)" },
  note: { fontSize:12.5, lineHeight:1.55, color:"var(--text-subtle)", margin:"10px 0 0" },
  numGrid: { display:"grid", gap:12, marginTop:6 },
  numCard: { display:"flex", gap:14, padding:"14px 16px", background:"var(--blue-50)", borderRadius:"var(--radius-md)" },
  numBadge: { flex:"none", width:28, height:28, borderRadius:"50%", background:"var(--color-primary)", color:"#fff",
    display:"flex", alignItems:"center", justifyContent:"center", fontFamily:"var(--font-display)", fontWeight:700, fontSize:13 },
  numT: { fontWeight:700, color:"var(--navy-700)", marginBottom:3, fontSize:15 },
  numB: { fontSize:14, color:"var(--text-body)", lineHeight:1.5 },
  closingCard: { display:"flex", flexDirection:"column", gap:16, alignItems:"flex-start", padding:"26px 28px", background:"#fff", marginTop:32 },
  closingP: { fontFamily:"var(--font-display)", fontSize:17, lineHeight:1.45, color:"var(--navy-700)", fontWeight:600, margin:0 },
  closingBtns: { display:"flex", gap:12, flexWrap:"wrap", alignItems:"center" },
  disclaimer: { fontSize:12.5, lineHeight:1.55, color:"var(--text-subtle)", fontStyle:"italic", margin:"22px 0 0" },
  aside: {},
  sideH: { fontFamily:"var(--font-display)", fontSize:15, textTransform:"uppercase", letterSpacing:".04em", color:"var(--navy-700)", margin:"0 0 14px", fontWeight:700 },
  sideList: { display:"grid", gap:6 },
  sideItem: { fontSize:14, fontWeight:600, color:"var(--text-strong)", textDecoration:"none", padding:"9px 10px", borderRadius:"var(--radius-sm)", background:"var(--blue-50)", lineHeight:1.35 },
};

Object.assign(window, { MeshRbaCashRateScreen: RbaCashRateScreen });

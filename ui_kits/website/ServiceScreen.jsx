/* Service page, First Home Buyers. Breadcrumb, hero, schemes in depth, FAQ, side CTA.
   The FAQ list lives in content-data.js (pageFaqs) so the build can emit FAQ schema. */
function ServiceScreen({ onNav }) {
  const DS = window.MeshFinanceDesignSystem_5c98d0;
  const { Breadcrumb, Badge, Button, Card, Accordion, Alert, Tabs } = DS;
  const { Check, Key, Phone } = window.MeshIcons;
  const isMobile = window.useIsMobile();
  const faqs = (window.MeshContent.pageFaqs && window.MeshContent.pageFaqs["first-home-buyers"]) || [];
  const go = (id) => (e) => { e.preventDefault(); onNav(id); };
  const L = ({ to, children }) => <a href={window.meshHref(to)} onClick={go(to)} style={svcS.link}>{children}</a>;

  const benefits = [
    "First Home Owner Grant (FHOG): $10,000 towards a brand-new home, with a property cap of $800,000 in Perth and the south of WA.",
    "WA stamp duty concession: no transfer duty on a first home up to $600,000 and a reduced rate up to $800,000, for contracts from 7 May 2026.",
    "5% Deposit Scheme (Home Guarantee Scheme): buy with a 5% deposit and no Lenders Mortgage Insurance, price cap $850,000 in Perth.",
    "Help to Buy: a shared-equity scheme where the government contributes part of the price, so a smaller deposit and loan can get you in.",
    "Keystart: WA's own low-deposit lender, a stepping stone for buyers who do not fit the banks yet.",
    "LMI waivers for many professions: doctors, nurses, accountants, engineers, pilots, lawyers, essential workers and more.",
    "Family guarantee: a parent's property as extra security, so you can buy sooner with a smaller deposit.",
  ];

  return (
    <div>
      <section style={{...svcS.head, ...(isMobile ? svcS.headMobile : {})}}
        role="img" aria-label="A young couple relaxing on the sofa playing video games in their home">
        <div style={{...svcS.headOverlay, ...(isMobile ? svcS.headOverlayMobile : {})}}/>
        <div style={{...svcS.headInner, ...(isMobile ? svcS.headInnerMobile : {})}}>
          <Breadcrumb items={[{label:"Home", href:window.meshHref("home"), onClick:go("home")}, {label:"What We Finance", href:window.meshHref("financial-toolkit"), onClick:go("financial-toolkit")}, {label:"First Home Buyers"}]}/>
          <div style={svcS.headCopy}>
            <Badge color="solid">First Home Buyers</Badge>
            <h1 style={svcS.h1}>First Home Buyers in WA</h1>
            <p style={svcS.lead}>For first home buyers in Perth and across WA, the process of purchasing a home can be overwhelming. We compare first home buyer loans across 40+ lenders and check every grant and scheme you qualify for. From saving for a deposit to navigating the complex world of loans and financing, it can be difficult to know where to start. There are a range of First Home Buyer benefits available to help young Australians into their first home.</p>
            <window.MeshByline onNav={onNav} style={{ margin: "0 0 6px" }}/>
            <Button size="lg" onClick={()=>onNav("contact")}>Book in for a First Home Q&A</Button>
          </div>
        </div>
      </section>

      {/* ACCREDITED LENDERS, strip under the hero */}
      <window.MeshLenderStrip/>

      <section style={svcS.body}>
        <div style={{...svcS.bodyInner, ...(isMobile ? svcS.bodyInnerMobile : {})}}>
          <div style={svcS.main}>
            <h2 style={svcS.h2}>What you could be entitled to</h2>
            <p style={svcS.p}>WA first home buyers have more help available than almost anywhere else in Australia, but the schemes have different price caps and rules that overlap and change. Here is what we check for you:</p>
            <ul style={svcS.checks}>
              {benefits.map((b,i)=>(
                <li key={i} style={svcS.checkItem}>
                  <span style={svcS.checkIcon}><Check width={15} height={15}/></span>{b}
                </li>
              ))}
            </ul>

            <Alert variant="info" title="Schemes change, we keep up so you don't have to">
              Grant amounts, price caps and stamp duty thresholds are reviewed regularly. The figures on this page are current as at late 2026. We confirm what applies to your situation before you commit.
            </Alert>

            <Card elevation="shadow" onClick={()=>onNav("wa-first-home-buyer-changes-2026")} style={svcS.updateCard}>
              <span style={svcS.updateBadge}>Latest update</span>
              <h3 style={svcS.updateH}>WA First Home Buyer Changes 2026</h3>
              <p style={svcS.updateP}>Stamp duty thresholds changed from 7 May 2026. See the new exemption limits, concessions and First Home Owner Grant property caps.</p>
              <span style={svcS.updateLink}>Read the update »</span>
            </Card>

            <h2 style={{...svcS.h2, marginTop:40}}>The First Home Owner Grant (FHOG) in WA</h2>
            <p style={svcS.p}>The FHOG is a one-off payment of $10,000 from the WA Government for eligible first home buyers who build or buy a brand-new home. It does not apply to established homes. The property cap is $800,000 in Perth and the south of the state, and $1,000,000 north of the 26th parallel. It is paid at settlement or at the first construction progress payment, so it usually helps with costs rather than forming part of your deposit.</p>
            <p style={svcS.p}>We lodge the FHOG application with your loan, so there is no separate form to chase. For the full eligibility rules, read our <L to="first-home-owner-grant-wa-2026">First Home Owner Grant WA 2026 guide</L>.</p>

            <h2 style={{...svcS.h2, marginTop:40}}>Stamp duty for WA first home buyers</h2>
            <p style={svcS.p}>Transfer duty (stamp duty) is usually the largest upfront cost after the deposit. For contracts signed from 7 May 2026, eligible first home buyers pay no duty on a home valued up to $600,000, and a concessional rate between $600,000 and $800,000. Above $800,000 the general rate applies. The concession applies to established homes as well as new ones, which is why many first home buyers in Perth look at established properties even though the FHOG only covers new builds.</p>
            <p style={svcS.p}>Our <L to="stamp-duty-calculator">WA stamp duty calculator</L> shows the duty at any price with the first home concession applied, and the <L to="calc-funding-position">funding position calculator</L> adds it to your deposit and other costs so you can see the cash you need to complete.</p>

            <h2 style={{...svcS.h2, marginTop:40}}>Low-deposit pathways: the 5% Deposit Scheme and Help to Buy</h2>
            <p style={svcS.p}>The Australian Government's 5% Deposit Scheme, part of the Home Guarantee Scheme, lets eligible first home buyers purchase with a 5% deposit while the government guarantees the rest of the usual 20%, so there is no Lenders Mortgage Insurance to pay. The price cap is $850,000 in Perth and designated regional centres, and $600,000 in the rest of WA. There is currently no income cap. A 2% deposit version exists for eligible single parents and guardians. Read more in our <L to="buy-first-home-perth-5-percent-deposit">5% deposit guide for Perth</L>.</p>
            <p style={svcS.p}>Help to Buy is different: a shared-equity scheme where the Commonwealth contributes up to 30% of the price of an established home or 40% of a new home in exchange for a share of the property. You can start with a deposit as small as 2%, your loan is smaller, and you buy back the government's share over time. Income limits and price caps apply. Our <L to="help-to-buy-wa">Help to Buy WA guide</L> explains how it works and who it suits.</p>
            <p style={svcS.p}>The three thresholds are easy to mix up: the 5% scheme price cap is $850,000 in Perth, the FHOG cap is $800,000, and the stamp duty exemption is $600,000 with a concession to $800,000. A $650,000 established home in Perth, for example, can qualify for the 5% scheme and a stamp duty concession but not the FHOG.</p>

            <h2 style={{...svcS.h2, marginTop:40}}>Keystart: WA's stepping-stone home loan</h2>
            <p style={svcS.p}>Keystart is a WA Government-backed lender set up to help people who do not yet fit the major banks' requirements. Its home loans need a much smaller deposit than a standard loan, typically from 2% in the Perth metropolitan area, and there is no Lenders Mortgage Insurance. Income and property price limits apply, and Keystart loans are available through brokers like Mesh.</p>
            <p style={svcS.p}>The trade-off is the interest rate, which is generally higher than a mainstream lender's and moves with the market. Keystart lifted its variable rate again in November 2026. Keystart is designed as a bridge rather than a destination: once you have built some equity, often after two to five years of repayments and some price growth, the aim is to refinance to a mainstream lender at a sharper rate. Keystart encourages this and does not charge exit fees for leaving.</p>
            <p style={svcS.p}>Where Keystart earns its place is when your deposit is below 5%, your income sits just outside the banks' comfort zone, or you want to stop renting now rather than in three years. We compare it side by side with the 5% Deposit Scheme, Help to Buy and a family guarantee, so you can see which route costs less over the first five years, not just the first month. If you already have a Keystart loan, our <L to="home-loan-review">free home loan review</L> checks whether you are ready to refinance out.</p>

            <h2 style={{...svcS.h2, marginTop:40}}>Home loan or family guarantee?</h2>
            <Tabs tabs={[
              {label:"Standard low-deposit", content:<p style={svcS.p}>With the Home Guarantee Scheme you may be able to buy with as little as a 5% deposit and avoid Lenders Mortgage Insurance, subject to eligibility and place availability. Our <L to="calc-borrowing-power">borrowing power calculator</L> gives you a starting point for how much you could borrow.</p>},
              {label:"Family guarantee", content:<p style={svcS.p}>A parent uses equity in their own property as additional security. It can let you buy sooner, borrow more and skip LMI, without them handing over cash. See how it works on our <L to="family-guarantee">family guarantee page</L>.</p>},
            ]}/>

            <h2 style={{...svcS.h2, marginTop:40}}>First home buyer FAQs</h2>
            <Accordion defaultOpen={[0]} items={faqs.map(f=>({question:f.q, answer:f.a}))}/>
          </div>

          <aside style={svcS.aside}>
            <Card elevation="shadow" style={{position:"sticky", top:90, padding:0}}>
              <div style={svcS.sideIcon}><Key width={26} height={26}/></div>
              <h3 style={svcS.sideH}>Talk to a real person</h3>
              <p style={svcS.sideP}>A quick, no-obligation chat is the fastest way to see where you stand.</p>
              <Button block size="md" onClick={()=>onNav("contact")}>Book a chat</Button>
              <a href="tel:+61416291241" style={svcS.sidePhone}><Phone width={16} height={16} style={{color:"var(--color-primary)"}}/> 0416 291 241</a>
            </Card>
          </aside>
        </div>
      </section>

      <section style={{padding:"0 0 64px"}}>
        <div style={{maxWidth:"var(--container-max)", margin:"0 auto", padding:"0 28px"}}>
          <p style={{fontFamily:"var(--font-display)", fontSize:19, color:"var(--navy-700)", fontWeight:600, textAlign:"center"}}>
            Let's make your homeownership dream a reality, reach out to us today!
          </p>
        </div>
      </section>
    </div>
  );
}

const svcS = {
  /* Hero image is the section background (like the homepage). On desktop a
     left-to-right gradient fades blue-50 over the text and lets the photo bleed
     in on the right. On mobile the photo is the full background behind the text,
     under a lighter top-weighted scrim so the copy stays readable. */
  head: { position:"relative", overflow:"hidden",
    background:"var(--blue-50) url(../../assets/hero-fhb-v2.jpg) right 50%/cover no-repeat" },
  headMobile: { background:"var(--blue-50) url(../../assets/fhb.jpg) center 28%/cover no-repeat" },
  headOverlay: { position:"absolute", inset:0,
    background:"linear-gradient(90deg, var(--blue-50) 0%, var(--blue-50) 38%, rgba(234,244,252,.9) 55%, rgba(234,244,252,.45) 78%, rgba(234,244,252,.08) 100%)" },
  headOverlayMobile: { background:"linear-gradient(180deg, rgba(234,244,252,.95) 0%, rgba(234,244,252,.78) 46%, rgba(234,244,252,.4) 100%)" },
  headInner: { position:"relative", maxWidth:"var(--container-max)", margin:"0 auto",
    padding:"24px 28px 64px", minHeight:380, boxSizing:"border-box" },
  headInnerMobile: { padding:"20px 20px 40px", minHeight:0 },
  headCopy: { maxWidth:600, marginTop:18 },
  h1: { fontSize:42, lineHeight:1.15, margin:"18px 0 14px", minHeight:97, color:"var(--navy-700)", letterSpacing:"-.02em" },
  lead: { fontSize:18, lineHeight:1.55, color:"var(--text-body)", margin:"0 0 28px", maxWidth:560 },
  body: { padding:"56px 0 80px" },
  bodyInner: { maxWidth:"var(--container-max)", margin:"0 auto", padding:"0 28px",
    display:"grid", gridTemplateColumns:"1fr 340px", gap:48, alignItems:"start" },
  bodyInnerMobile: { gridTemplateColumns:"1fr", padding:"0 20px", gap:32 },
  main: {},
  h2: { fontSize:28, margin:"0 0 12px", color:"var(--navy-700)" },
  p: { fontSize:16, lineHeight:1.65, color:"var(--text-body)", margin:"0 0 20px" },
  link: { color:"var(--color-primary)", fontWeight:600, textDecoration:"underline", textUnderlineOffset:3 },
  checks: { listStyle:"none", margin:"0 0 28px", padding:0, display:"grid", gap:12 },
  checkItem: { display:"flex", gap:12, alignItems:"flex-start", fontSize:16, color:"var(--text-body)" },
  checkIcon: { flex:"none", width:24, height:24, borderRadius:"50%", background:"var(--color-success)",
    color:"#fff", display:"flex", alignItems:"center", justifyContent:"center", marginTop:1 },
  updateCard: { marginTop:20, marginBottom:8, padding:"18px 22px", cursor:"pointer", display:"flex",
    flexDirection:"column", gap:6, borderLeftWidth:4, borderLeftStyle:"solid", borderLeftColor:"var(--color-primary)" },
  updateBadge: { alignSelf:"flex-start", fontSize:11, fontWeight:700, textTransform:"uppercase", letterSpacing:".05em",
    color:"var(--color-primary)", background:"var(--color-primary-soft)", padding:"3px 10px", borderRadius:999 },
  updateH: { fontFamily:"var(--font-display)", fontSize:19, color:"var(--navy-700)", margin:"4px 0 0", fontWeight:700 },
  updateP: { fontSize:15, lineHeight:1.55, color:"var(--text-body)", margin:0 },
  updateLink: { fontSize:13.5, fontWeight:600, color:"var(--color-primary)", marginTop:2 },
  aside: {},
  sideIcon: { width:52, height:52, borderRadius:"var(--radius-md)", background:"var(--color-primary-soft)",
    color:"var(--color-primary)", display:"flex", alignItems:"center", justifyContent:"center", margin:"4px 0 14px" },
  sideH: { fontFamily:"var(--font-display)", fontSize:20, margin:"0 0 6px", color:"var(--navy-700)", fontWeight:700 },
  sideP: { fontSize:14.5, color:"var(--text-muted)", margin:"0 0 18px", lineHeight:1.5 },
  sidePhone: { display:"flex", alignItems:"center", justifyContent:"center", gap:8, marginTop:14,
    fontFamily:"var(--font-display)", fontWeight:700, fontSize:15, color:"var(--navy-700)", textDecoration:"none" },
};

Object.assign(window, { MeshServiceScreen: ServiceScreen });

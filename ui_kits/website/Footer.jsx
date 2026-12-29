/* Dark navy footer, mirrors the live site (logo, licence line, links, contact). */
function Footer({ onNav }) {
  const { Mail, Phone, MapPin, Facebook, Instagram, Linkedin } = window.MeshIcons;
  const isMobile = window.useIsMobile();
  const Col = ({ title, items }) => (
    <div>
      <h5 style={ft.h}>{title}</h5>
      <ul style={ft.ul}>
        {items.map((t,i)=>(
          <li key={i}><a href={window.meshHref(t.id)} onClick={(e)=>{e.preventDefault();onNav&&onNav(t.id);}} style={ft.a}>{t.label}</a></li>
        ))}
      </ul>
    </div>
  );
  return (
    <footer style={ft.wrap}>
      <div style={{...ft.inner, ...(isMobile ? ft.innerMobile : {})}}>
        <div style={ft.brandCol}>
          <img src="../../assets/mesh-logo-white-v2.png" alt="Mesh Finance" style={{height:46}}/>
          <p style={ft.licence}>Credit Representative Number 506123 is authorised under Australian Credit Licence Number 384704.</p>
          <div style={ft.accred}>
            <span style={ft.accredChip}><img src="../../assets/afca-logo-v2.png" alt="AFCA member" style={ft.accredImg}/></span>
            <span style={ft.accredChip}><img src="../../assets/fbaa-logo-v2.png" alt="FBAA Accredited Member" style={ft.accredImg}/></span>
          </div>
          <div style={ft.social}>
            {[
              { Ic: Facebook, href: "https://www.facebook.com/meshfinance", label: "Mesh Finance on Facebook" },
              { Ic: Instagram, href: "https://www.instagram.com/mesh_finance/", label: "Mesh Finance on Instagram" },
              { Ic: Linkedin, href: "https://www.linkedin.com/in/chanel-rebello-financebroker/", label: "Mesh Finance on LinkedIn" },
            ].map(({ Ic, href, label }, i) => (
              <a key={i} href={href} aria-label={label}
                {...(href !== "#" ? { target: "_blank", rel: "noopener noreferrer" } : { onClick: (e)=>e.preventDefault() })}
                style={ft.soc}><Ic width={18} height={18}/></a>
            ))}
          </div>
        </div>
        <Col title="Calculators" items={[
          {label:"Money by Design",id:"money-by-design"},
          {label:"Borrowing Power",id:"calc-borrowing-power"},{label:"Maximum Purchase Price",id:"calc-max-purchase-price"},{label:"Funding Position",id:"calc-funding-position"},{label:"Equity Calculator",id:"equity-calculator"},{label:"Investment Property Cost",id:"calc-investment-property"},{label:"Loan Repayment",id:"calc-loan-repayment"},
          {label:"Stamp Duty Calculator",id:"stamp-duty-calculator"},{label:"Saving Calculator",id:"calc-savings"},
          {label:"Extra & Lump Sum Repayments",id:"calc-extra-repayment"},
          {label:"How Long to Repay",id:"calc-how-long"},{label:"Offset vs Redraw",id:"calc-offset-vs-redraw"},
          {label:"Debt Consolidation",id:"calc-debt-consolidation"}]}/>
        <Col title="Guides & Tools" items={[
          {label:"FAQ's",id:"faqs"},{label:"Knowledge Centre",id:"knowledge-centre"},
          {label:"Helpful Articles",id:"helpful-articles"},{label:"RBA Cash Rate",id:"rba-cash-rate"},{label:"My Credit File",id:"my-credit-file"},
          {label:"Property Profile Report",id:"property-profile-report"},
          {label:"Family Guarantee Home Loans",id:"family-guarantee"},
          {label:"Financial Hardship Support",id:"financial-hardship-support"},
          {label:"Mortgage Broker Perth",id:"mortgage-broker-perth"},
          {label:"Mortgage Broker Perth Hills",id:"mortgage-broker-perth-hills"}]}/>
        <div>
          <h5 style={ft.h}>Get in touch</h5>
          <ul style={ft.ul}>
            <li style={ft.contact}><Mail width={16} height={16} style={{color:"var(--blue-400)"}}/> <a href="mailto:hello@meshfinance.com.au" style={ft.contactLink}>hello@meshfinance.com.au</a></li>
            <li style={ft.contact}><Phone width={16} height={16} style={{color:"var(--blue-400)"}}/> <a href="tel:+61416291241" style={ft.contactLink}>0416 291 241</a></li>
            <li style={ft.contact}><MapPin width={16} height={16} style={{color:"var(--blue-400)"}}/> Suite 206, Level 2, 96 Mill Point Rd, South Perth</li>
            <li><a href="/about-us" onClick={(e)=>{e.preventDefault();onNav&&onNav("about-us");}} style={ft.a}>About us →</a></li>
            <li><a href="/referral-hub" onClick={(e)=>{e.preventDefault();onNav&&onNav("referral-hub");}} style={ft.a}>Refer a friend →</a></li>
          </ul>
        </div>
      </div>
      <div style={{...ft.bottom, ...(isMobile ? ft.bottomMobile : {})}}>
        <span>©2026 Mesh Finance. All Rights Reserved.</span>
        <span style={ft.legal}>
          <a href="/privacy-policy" onClick={(e)=>{e.preventDefault();onNav&&onNav("privacy-policy");}} style={ft.legalLink}>Privacy Policy</a>
          &nbsp;|&nbsp;
          <a href="/terms-conditions" onClick={(e)=>{e.preventDefault();onNav&&onNav("terms-conditions");}} style={ft.legalLink}>Terms &amp; Conditions</a>
          &nbsp;|&nbsp;
          <a href="/disclaimer" onClick={(e)=>{e.preventDefault();onNav&&onNav("disclaimer");}} style={ft.legalLink}>Disclaimer</a>
        </span>
      </div>
    </footer>
  );
}

const ft = {
  wrap: { background:"var(--navy-800)", color:"#fff", marginTop:"auto" },
  inner: { maxWidth:"var(--container-max)", margin:"0 auto", padding:"56px 28px 36px",
    display:"grid", gridTemplateColumns:"1.6fr 1fr 1fr 1.4fr", gap:40 },
  innerMobile: { gridTemplateColumns:"1fr", gap:32, padding:"40px 24px 28px" },
  brandCol: { display:"flex", flexDirection:"column", gap:18, alignItems:"flex-start" },
  licence: { fontSize:12.5, lineHeight:1.6, color:"rgba(255,255,255,.6)", maxWidth:300, margin:0 },
  accred: { display:"flex", gap:12, alignItems:"center", flexWrap:"wrap" },
  accredChip: { display:"inline-flex", alignItems:"center", justifyContent:"center", background:"#fff",
    borderRadius:"var(--radius-md)", padding:"8px 12px", boxShadow:"0 4px 12px -6px rgba(0,0,0,.4)" },
  accredImg: { height:34, width:"auto", maxWidth:120, objectFit:"contain", display:"block" },
  social: { display:"flex", gap:10 },
  soc: { width:38, height:38, borderRadius:"50%", background:"rgba(255,255,255,.1)", color:"var(--blue-400)",
    display:"flex", alignItems:"center", justifyContent:"center", textDecoration:"none" },
  h: { fontFamily:"var(--font-display)", fontSize:12, letterSpacing:".1em", textTransform:"uppercase",
    color:"#fff", margin:"0 0 16px", fontWeight:700 },
  ul: { listStyle:"none", margin:0, padding:0, display:"grid", gap:11 },
  a: { color:"rgba(255,255,255,.7)", textDecoration:"none", fontSize:14 },
  contactLink: { color:"inherit", textDecoration:"none" },
  contact: { display:"flex", gap:9, alignItems:"flex-start", color:"rgba(255,255,255,.7)", fontSize:13.5, lineHeight:1.45 },
  bottom: { borderTop:"1px solid rgba(255,255,255,.12)", padding:"20px 28px",
    maxWidth:"var(--container-max)", margin:"0 auto", display:"flex", justifyContent:"space-between",
    fontSize:12.5, color:"rgba(255,255,255,.55)" },
  bottomMobile: { flexDirection:"column", gap:8, padding:"20px 24px", textAlign:"center" },
  legal: { color:"rgba(255,255,255,.55)" },
  legalLink: { color:"rgba(255,255,255,.75)", textDecoration:"none" },
};

Object.assign(window, { MeshFooter: Footer });

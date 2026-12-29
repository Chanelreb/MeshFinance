/* Mortgage Broker Perth (/mortgage-broker-perth): the local landing page for
   the head keyword, grown out of the old Areas We Serve page (which now 301s
   here). Built from Search Console data showing suburb-level searches, and
   from Chanel's own description of where she works: the Hills through South
   Perth and beyond, the whole of Perth really. Order: hero with proof strip,
   what we help with, region sections with suburb lists, office map and hours,
   Chanel's card, Google reviews, how appointments work, client stories, FAQs,
   closing CTA. Suburb chips become links once suburb pages exist. */
const AREAS = {
  eyebrow: "Mortgage broker Perth",
  title: "Your Perth mortgage broker, from the Hills to the river and beyond",
  lead: "Our office is in South Perth, our roots are in the Perth Hills, and our clients are right across Perth. First home, refinance, investment, debt consolidation or a bank that said no: we compare 40+ lenders and explain the numbers plainly. Meet us in person, by phone or by video, wherever you are.",
  proof: [
    { v: "17 years", l: "as a Perth broker" },
    { v: "500+", l: "loans settled" },
    { v: "40+", l: "lenders compared" },
    { v: "5.0", l: "on Google" },
  ],
  services: {
    h: "What we help Perth people with",
    lead: "Most of the people who call us fit one of these. If you don't, call anyway, we'll point you in the right direction.",
    items: [
      { icon: "Home", t: "Home loans", b: "Buying, upgrading or building. We compare the panel and structure the loan around your life, not the bank's.", id: "home-loans" },
      { icon: "Key", t: "First home buyers", b: "WA's stamp duty exemption, the First Home Owner Grant and the 5% Deposit Scheme, explained for Perth prices.", id: "first-home-buyers" },
      { icon: "Refi", t: "Refinancing", b: "A free review of what you're paying against what the same lender offers new customers. If staying put is right, we'll say so.", id: "refinance-home-loans" },
      { icon: "Coins", t: "Debt consolidation", b: "Cards, car loans and buy-now-pay-later rolled into the mortgage, with a plan so it doesn't creep back.", id: "debt-consolidation-loans" },
      { icon: "Shield", t: "After a bank said no", b: "Defaults, arrears, a thin file or a messy year. Specialist lenders look at the whole story, and we plan the way back to a mainstream rate.", id: "bad-credit-home-loans" },
      { icon: "Building", t: "Investment property", b: "First investment property or the next one. Structure, equity, and what it really costs you each week under the 2027 tax rules.", id: "investment-home-loans" },
    ],
  },
  regions: [
    {
      h: "Perth Hills",
      body: [
        "Chanel was born and raised in the Hills and still lives there with her family, so this is home turf. We regularly help first home buyers, upgraders and investors across the Hills, and we watch the local market closely.",
        "Hills properties often come with larger blocks, older homes and the odd quirk a lender needs explained properly. Knowing the area helps us pick lenders who are comfortable with it.",
      ],
      suburbs: ["Kalamunda", "Maida Vale", "High Wycombe", "Forrestfield", "Gooseberry Hill", "Lesmurdie", "Mundaring", "Darlington", "Glen Forrest"],
      links: [{ label: "Mortgage broker Perth Hills", id: "mortgage-broker-perth-hills" }, { label: "Forrestfield property market 2026", id: "forrestfield-property-market-2026" }, { label: "First home buyers", id: "first-home-buyers" }],
    },
    {
      h: "South Perth and the inner south",
      body: [
        "Our office is at Suite 206, Level 2, 96 Mill Point Road, South Perth, a few minutes from Como, Applecross, Victoria Park and the CBD. Face-to-face appointments are by arrangement, with parking nearby.",
        "Inner-south clients tend to be refinancing, upgrading or buying an investment property, often using the equity they have built up. We compare the options across 40+ lenders and explain the numbers plainly.",
      ],
      suburbs: ["South Perth", "Como", "Applecross", "Ardross", "Attadale", "Myaree", "Victoria Park", "Cannington", "Gosnells"],
      links: [{ label: "Refinance your home loan", id: "refinance-home-loans" }, { label: "Home equity calculator", id: "equity-calculator" }],
    },
    {
      h: "Everywhere else in Perth, and regional WA",
      body: [
        "North of the river and beyond, from Subiaco, Dianella and Innaloo up to Joondalup and Yanchep, and south through Bibra Lake and Atwell to Rockingham and Mandurah, we work online with clients across the whole metro area. Phone, email and video appointments mean distance makes no difference to the service.",
        "Regional clients work with us the same way, with lender valuations arranged locally and documents signed online.",
      ],
      suburbs: ["Subiaco", "Swanbourne", "Innaloo", "Doubleview", "Dianella", "Joondalup", "Yanchep", "Bibra Lake", "Atwell", "Rockingham", "Mandurah"],
      links: [{ label: "Home loans", id: "home-loans" }, { label: "Investment property loans", id: "investment-home-loans" }, { label: "Calculators and tools", id: "calculator-hub" }],
    },
  ],
  office: {
    h: "Our South Perth office",
    address: "Suite 206, Level 2, 96 Mill Point Road, South Perth WA 6151",
    hours: "Monday to Friday, 9am to 5pm, and after hours by arrangement.",
    ticks: ["In-person appointments by arrangement", "Phone and video appointments across Perth and WA", "Documents signed online, no printing"],
  },
  broker: {
    h: "Who you'll be talking to",
    name: "Chanel Harris",
    role: "Founder and Finance Broker",
    photo: "../../assets/1.png", photoPos: "center 18%", photoZoom: "150%",
    body: "Chanel has been a Perth asset finance and mortgage broker for 17 years, with a mathematics and statistics degree behind the numbers and a Hills upbringing behind the local knowledge. She explains everything clearly, without the jargon, and stays in your corner well beyond settlement. Jason and Kerwin keep the paperwork moving so nothing stalls.",
    link: { label: "Meet the whole team", id: "about-us" },
  },
  reviews: {
    h: "What Perth clients say",
    lead: "Live from our Google profile. Every review is from a real client, and we read all of them.",
  },
  how: {
    h: "How appointments work",
    steps: [
      { t: "Choose how we meet", b: "In person at South Perth, by phone, or by video. Evenings and some weekends are available by arrangement." },
      { t: "We compare the market", b: "Your situation against 40+ banks and specialist lenders, with the numbers explained so you can decide." },
      { t: "We handle the rest", b: "Application, lender follow-up and settlement, with you kept in the loop the whole way." },
    ],
  },
  stories: {
    h: "Client stories",
    lead: "Three of the situations we see most often in Perth, and how they played out.",
    ids: ["cs-first-home-buyers-get-ready", "cs-after-a-bank-says-no", "cs-refinance-with-confidence"],
  },
  closing: "Wherever you are in Perth, the first conversation is free and there's no obligation. Tell us where you're at and we'll tell you what's possible.",
};


/* Mortgage Broker Perth Hills (/mortgage-broker-perth-hills): the first local
   page under the Perth landing page, for the Hills searches the competitor
   reports keep flagging (Aussie Kalamunda, Citrus, Ashfield and others target
   these suburbs by name). Same component, different sections: suburbs instead
   of regions, "meeting up here" instead of the office map, a lending notes
   block and a local market block. Chanel's own story goes in broker.body. */
const HILLS = {
  route: "mortgage-broker-perth-hills",
  crumbs: [{ label: "Mortgage Broker Perth", id: "mortgage-broker-perth" }, { label: "Perth Hills" }],
  eyebrow: "Mortgage broker Perth Hills",
  title: "Your Perth Hills mortgage broker, born and raised up here",
  lead: "Chanel grew up in the Hills and still lives here with her family, so Kalamunda, Forrestfield, Mundaring and the suburbs in between aren't a service area to us, they're home. We compare 40+ lenders, we know which ones are comfortable with bigger blocks, older homes and bushfire-zone builds, and we explain the numbers plainly. Appointments are local, by video, or at our South Perth office.",
  proof: [
    { v: "17 years", l: "as a Perth broker" },
    { v: "Hills local", l: "born, raised, still here" },
    { v: "40+", l: "lenders compared" },
    { v: "5.0", l: "on Google" },
  ],
  services: {
    h: "What Hills clients come to us for",
    lead: "The same things as anyone in Perth, with a few local twists. If yours isn't here, call anyway.",
    items: [
      { icon: "Home", t: "Buying in the Hills", b: "Established homes on big blocks, from Forrestfield up to Mundaring. We match the property to lenders whose valuers know the area.", id: "home-loans" },
      { icon: "Key", t: "First home buyers", b: "Forrestfield, High Wycombe and Maida Vale are where a lot of first homes in the Hills start. The WA duty exemption and 5% Deposit Scheme, worked for local prices.", id: "first-home-buyers" },
      { icon: "Refi", t: "Refinancing", b: "If you've been with the same bank since you built, you're probably paying for it. A free review against 40+ lenders, and we'll say if staying put is right.", id: "refinance-home-loans" },
      { icon: "Building", t: "Building, extending, renovating", b: "Land and build in the new estates, or an extension, shed or granny flat on the block you already own. Construction loans and equity releases, explained.", id: "construction-home-loans" },
      { icon: "Coins", t: "Debt consolidation", b: "Cards, car loans and buy-now-pay-later rolled into the mortgage, with both numbers shown: the new repayment and the total cost.", id: "debt-consolidation-loans" },
      { icon: "Shield", t: "After a bank said no", b: "Defaults, a thin file, self-employed income or a messy year. Specialist lenders look at the whole story, and we plan the way back to a mainstream rate.", id: "bad-credit-home-loans" },
    ],
  },
  suburbs: {
    h: "Suburbs we work in every week",
    lead: "From the foothills to the top of the scarp and out to Chidlow. If your suburb isn't listed, we still cover it.",
    list: ["Kalamunda", "Gooseberry Hill", "Lesmurdie", "Walliston", "Bickley", "Carmel", "Pickering Brook", "Maida Vale", "High Wycombe", "Forrestfield", "Wattle Grove", "Mundaring", "Darlington", "Glen Forrest", "Mahogany Creek", "Parkerville", "Stoneville", "Mount Helena", "Chidlow", "Sawyers Valley", "Roleystone", "Kelmscott"],
  },
  lending: {
    h: "Lending in the Hills: what's different",
    lead: "Most Hills loans are ordinary home loans. A few local features change which lender you should apply to, and that's where knowing the area earns its keep.",
    items: [
      { t: "Block size", b: "Most lenders treat blocks up to about two hectares as standard residential lending. Above that, some lower the maximum loan-to-value ratio or move you onto a rural policy with different rules. On a five-acre block in Bickley or Pickering Brook, which lender you apply to matters more than the advertised rate." },
      { t: "Bushfire-prone areas", b: "Much of the Hills is mapped as bushfire prone. That doesn't stop a loan, but a new build or an extension carries a Bushfire Attack Level rating that pushes the construction cost up, and the loan budget needs to allow for it. Lenders will also want building insurance in place from settlement, so get a quote early." },
      { t: "Septic, tank water and no gas", b: "Normal from Mundaring to Parkerville and no problem for most lenders. The valuer notes it, and a few lenders ask a question or two. We know which ones don't." },
      { t: "Older homes and fewer comparable sales", b: "A 1970s brick home with a pool, a shed and a sloping quarter-acre is harder to value than a villa in Como, because there are fewer similar sales nearby. When the valuation matters, we use lenders with local valuers or order an upfront valuation before you commit." },
      { t: "The new estates", b: "Forrestfield, High Wycombe and Wattle Grove are where most Hills first homes are being built. Land and build contracts, progress payments and the First Home Owner Grant for new builds all have timing rules, and we've done plenty of them." },
    ],
  },
  meet: {
    h: "Meeting up here",
    body: [
      "We don't have a Hills shopfront. Chanel lives locally, so Hills appointments are by arrangement: at a café in Kalamunda, at your kitchen table, or by video in the evening once the kids are down. If you'd rather come to us, our office is at Suite 206, Level 2, 96 Mill Point Road, South Perth, twenty five minutes down Welshpool Road.",
    ],
    ticks: ["Local appointments by arrangement, evenings included", "Phone and video for everything in between", "Documents signed online, no printing"],
  },
  market: {
    h: "The Hills market right now",
    body: [
      "The foothills had a strong run. Forrestfield's median house value reached $738,824 in September 2026, up 11.7% in a year, with homes selling in a median of 11 days and renting for around $675 a week. Since then Perth as a whole has cooled: Cotality's index fell 7.2% in the three months to November, and the Hills haven't been immune.",
      "For owners that means your equity is probably still well up on where it was three years ago, but a valuation today will be lower than one from winter. For buyers it means more choice and a little more room to negotiate than there has been for years. Either way, the numbers are worth checking before you decide anything.",
    ],
    links: [{ label: "Forrestfield property market 2026", id: "forrestfield-property-market-2026" }, { label: "Perth home values fell 7.2%: what it means", id: "perth-home-values-fall-2026" }, { label: "Home equity calculator", id: "equity-calculator" }],
  },
  broker: {
    h: "Who you'll be talking to",
    name: "Chanel Harris",
    role: "Founder and Finance Broker",
    photo: "../../assets/1.png", photoPos: "center 18%", photoZoom: "150%",
    body: "Chanel was born and raised in the Perth Hills and still lives here with her husband, their two kids and two dogs. She's been a Perth asset finance and mortgage broker for 17 years, with a mathematics and statistics degree behind the numbers. Most of her Hills clients come by word of mouth, from school gates, sports clubs and the neighbours, which is the kind of referral you only get by doing the job properly. Jason and Kerwin keep the paperwork moving so nothing stalls.",
    link: { label: "Meet the whole team", id: "about-us" },
  },
  reviews: {
    h: "What clients say",
    lead: "Live from our Google profile. Every review is from a real client, and we read all of them.",
  },
  how: {
    h: "How appointments work",
    steps: [
      { t: "Choose how we meet", b: "Locally in the Hills by arrangement, by video, or at South Perth. Evenings and some weekends are available." },
      { t: "We compare the market", b: "Your situation and your property against 40+ banks and specialist lenders, with the numbers explained so you can decide." },
      { t: "We handle the rest", b: "Application, valuation, lender follow-up and settlement, with you kept in the loop the whole way." },
    ],
  },
  stories: {
    h: "Client stories",
    lead: "Three situations we see a lot of in the Hills, and how they played out.",
    ids: ["cs-upgrade-their-home", "cs-first-home-buyers-get-ready", "cs-refinance-with-confidence"],
  },
  faqKey: "mortgage-broker-perth-hills",
  closingTitle: "Hills local, Perth-wide lender panel",
  closing: "The first conversation is free, local and without obligation. Tell us where you're at and we'll tell you what's possible.",
};

/* Chanel's headshot, with the same framing as the About page. Falls back to
   initials if the image fails. */
function BrokerPhoto({ b }) {
  const [failed, setFailed] = React.useState(false);
  if (failed) return <div style={arS.avatar}><span style={arS.avatarInitials}>CH</span></div>;
  return (
    <div role="img" aria-label={"Photo of " + b.name} style={{ ...arS.avatar, backgroundImage: `url(${b.photo})`, backgroundSize: b.photoZoom || "cover", backgroundPosition: b.photoPos || "center", backgroundRepeat: "no-repeat" }}>
      <img src={b.photo} alt="" aria-hidden="true" style={{ display: "none" }} onError={() => setFailed(true)}/>
    </div>
  );
}

function GoogleReviewsEmbed() {
  const ref = React.useRef(null);
  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const s = document.createElement("script");
    s.src = "https://cdn.trustindex.io/loader.js?1f3f74d765942510b78680b7215";
    s.async = true;
    s.defer = true;
    el.appendChild(s);
  }, []);
  return <div ref={ref} role="region" aria-label="Google reviews for Mesh Finance"/>;
}

function AreasScreen({ onNav, page }) {
  const DS = window.MeshFinanceDesignSystem_5c98d0;
  const { Badge, Button, Card, Breadcrumb, Accordion } = DS;
  const { MapPin, Check, Phone, ArrowRight, Clock } = window.MeshIcons;
  const isMobile = window.useIsMobile();
  const d = page || AREAS;
  const studies = window.MeshContent.caseStudies || {};
  const go = (id) => (e) => { e.preventDefault(); onNav(id); };

  return (
    <div>
      <section style={arS.head}>
        <div style={{...arS.headInner, ...(isMobile ? arS.headInnerMobile : {})}}>
          <div style={arS.headCopy}>
            <Breadcrumb items={[
              {label:"Home", href:window.meshHref("home"), onClick:go("home")},
              ...(d.crumbs || [{ label: "Mortgage Broker Perth" }]).map((c) => c.id ? {label:c.label, href:window.meshHref(c.id), onClick:go(c.id)} : {label:c.label}),
            ]}/>
            <Badge color="solid">{d.eyebrow}</Badge>
            <h1 style={arS.h1}>{d.title}</h1>
            <p style={arS.lead}>{d.lead}</p>
            <window.MeshByline onNav={onNav}/>
            <div style={{...arS.heroBtns, ...(isMobile ? arS.heroBtnsMobile : {})}}>
              <Button size="lg" onClick={()=>onNav("contact")} iconRight={<ArrowRight width={18} height={18}/>}>Book a free chat</Button>
              <a href="tel:+61416291241" style={arS.callBtn}><Phone width={16} height={16}/> 0416 291 241</a>
            </div>
            <div style={{...arS.proofRow, ...(isMobile ? arS.proofRowMobile : {})}}>
              {d.proof.map((p, i) => (
                <div key={i} style={arS.proofItem}><span style={arS.proofV}>{p.v}</span><span style={arS.proofL}>{p.l}</span></div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <window.MeshLenderStrip/>

      <section style={arS.body}>
        <div style={{...arS.bodyInner, ...(isMobile ? arS.bodyInnerMobile : {})}}>

          <h2 style={arS.h2}>{d.services.h}</h2>
          <p style={arS.p}>{d.services.lead}</p>
          <div style={{...arS.svcGrid, ...(isMobile ? arS.svcGridMobile : {})}}>
            {d.services.items.map((s, i) => {
              const Icon = window.MeshIcons[s.icon] || MapPin;
              return (
                <a key={i} href={window.meshHref(s.id)} onClick={go(s.id)} style={arS.svcCard}>
                  <span style={arS.svcIcon}><Icon width={20} height={20}/></span>
                  <span style={arS.svcT}>{s.t}</span>
                  <span style={arS.svcB}>{s.b}</span>
                  <span style={arS.svcMore}>Find out more →</span>
                </a>
              );
            })}
          </div>

          {d.suburbs && (
            <div>
              <h2 style={{...arS.h2, marginTop:44}}>{d.suburbs.h}</h2>
              <p style={arS.p}>{d.suburbs.lead}</p>
              <div style={arS.chips} role="group" aria-label="Suburbs we serve in the Perth Hills">
                {d.suburbs.list.map((sName, j) => <span key={j} style={arS.chip}>{sName}</span>)}
              </div>
            </div>
          )}

          {d.lending && (
            <div>
              <h2 style={{...arS.h2, marginTop:44}}>{d.lending.h}</h2>
              <p style={arS.p}>{d.lending.lead}</p>
              <div style={arS.wayGrid}>
                {d.lending.items.map((it, i) => (
                  <div key={i} style={{...arS.wayCard, background:"#fff", border:"1px solid var(--border-subtle)"}}>
                    <span style={arS.wayBadge}><Check width={14} height={14}/></span>
                    <div>
                      <div style={arS.wayT}>{it.t}</div>
                      <div style={arS.wayB}>{it.b}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {d.regions && <h2 style={{...arS.h2, marginTop:44}}>Where we work</h2>}
          {(d.regions || []).map((r, i) => (
            <Card key={i} elevation="shadow" style={arS.regionCard}>
              <div style={arS.regionHead}>
                <span style={arS.regionIcon}><MapPin width={20} height={20}/></span>
                <h3 style={arS.h3}>{r.h}</h3>
              </div>
              {r.body.map((p, j) => <p key={j} style={arS.p}>{p}</p>)}
              <div style={arS.chips} role="group" aria-label={"Suburbs we serve in " + r.h}>
                {r.suburbs.map((sName, j) => <span key={j} style={arS.chip}>{sName}</span>)}
              </div>
              <div style={arS.linkRow}>
                {r.links.map((l, j) => (
                  <a key={j} href={window.meshHref(l.id)} onClick={go(l.id)} style={arS.linkBtn}>{l.label} →</a>
                ))}
              </div>
            </Card>
          ))}

          {d.meet && (
            <div>
              <h2 style={{...arS.h2, marginTop:44}}>{d.meet.h}</h2>
              {d.meet.body.map((p, j) => <p key={j} style={arS.p}>{p}</p>)}
              <ul style={arS.tickList}>
                {d.meet.ticks.map((t, i) => (
                  <li key={i} style={arS.tickItem}><span style={arS.tick}><Check width={12} height={12}/></span>{t}</li>
                ))}
              </ul>
              <div style={arS.linkRow}>
                <a href="tel:+61416291241" style={arS.linkBtn}>Call 0416 291 241 →</a>
                <a href="mailto:hello@meshfinance.com.au" style={arS.linkBtn}>hello@meshfinance.com.au →</a>
                <a href={window.meshHref("contact")} onClick={go("contact")} style={arS.linkBtn}>Book a time →</a>
              </div>
            </div>
          )}

          {d.market && (
            <div>
              <h2 style={{...arS.h2, marginTop:44}}>{d.market.h}</h2>
              {d.market.body.map((p, j) => <p key={j} style={arS.p}>{p}</p>)}
              <div style={arS.linkRow}>
                {d.market.links.map((l, j) => (
                  <a key={j} href={window.meshHref(l.id)} onClick={go(l.id)} style={arS.linkBtn}>{l.label} →</a>
                ))}
              </div>
            </div>
          )}

          {d.office && <h2 style={{...arS.h2, marginTop:44}}>{d.office.h}</h2>}
          {d.office && <div style={{...arS.officeGrid, ...(isMobile ? arS.officeGridMobile : {})}}>
            <iframe
              title="Mesh Finance office location, South Perth"
              style={arS.map}
              src="https://www.google.com/maps?q=96%20Mill%20Point%20Road%2C%20South%20Perth%20WA%206151&z=14&output=embed"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
            <div style={arS.officeCopy}>
              <p style={arS.p}>{d.office.address}</p>
              <p style={{...arS.p, display:"flex", gap:8, alignItems:"flex-start"}}><span style={{color:"var(--color-primary)", flex:"none", marginTop:3}}><Clock width={16} height={16}/></span><span>{d.office.hours}</span></p>
              <ul style={arS.tickList}>
                {d.office.ticks.map((t, i) => (
                  <li key={i} style={arS.tickItem}><span style={arS.tick}><Check width={12} height={12}/></span>{t}</li>
                ))}
              </ul>
              <div style={arS.linkRow}>
                <a href="https://www.google.com/maps/dir/?api=1&destination=96%20Mill%20Point%20Road%2C%20South%20Perth%20WA%206151"
                   target="_blank" rel="noopener noreferrer" style={arS.linkBtn}>Get directions →</a>
                <a href="tel:+61416291241" style={arS.linkBtn}>Call 0416 291 241 →</a>
                <a href="mailto:hello@meshfinance.com.au" style={arS.linkBtn}>hello@meshfinance.com.au →</a>
              </div>
            </div>
          </div>}

          <h2 style={{...arS.h2, marginTop:44}}>{d.broker.h}</h2>
          <Card elevation="shadow" style={{...arS.brokerCard, ...(isMobile ? arS.brokerCardMobile : {})}}>
            <BrokerPhoto b={d.broker}/>
            <div style={{minWidth:0}}>
              <div style={arS.brokerName}>{d.broker.name}</div>
              <div style={arS.brokerRole}>{d.broker.role}</div>
              <p style={{...arS.p, marginBottom:10}}>{d.broker.body}</p>
              <a href={window.meshHref(d.broker.link.id)} onClick={go(d.broker.link.id)} style={arS.linkBtn}>{d.broker.link.label} →</a>
            </div>
          </Card>

          <h2 style={{...arS.h2, marginTop:44}}>{d.reviews.h}</h2>
          <p style={arS.p}>{d.reviews.lead}</p>
          <div style={arS.reviewsWrap}><GoogleReviewsEmbed/></div>

          <h2 style={{...arS.h2, marginTop:44}}>{d.how.h}</h2>
          <div style={arS.wayGrid}>
            {d.how.steps.map((w, i) => (
              <div key={i} style={arS.wayCard}>
                <span style={arS.wayBadge}>{i+1}</span>
                <div>
                  <div style={arS.wayT}>{w.t}</div>
                  <div style={arS.wayB}>{w.b}</div>
                </div>
              </div>
            ))}
          </div>

          <h2 style={{...arS.h2, marginTop:44}}>{d.stories.h}</h2>
          <p style={arS.p}>{d.stories.lead}</p>
          <div style={{...arS.storyGrid, ...(isMobile ? arS.storyGridMobile : {})}}>
            {d.stories.ids.map((id) => studies[id]).filter(Boolean).map((cs, i) => (
              <a key={i} href={window.meshHref(d.stories.ids[i])} onClick={go(d.stories.ids[i])} style={arS.storyCard}>
                <span style={arS.storyTag}>{cs.tag}</span>
                <span style={arS.storyT}>{cs.cardTitle}</span>
                <span style={arS.storyB}>{cs.teaser}</span>
                <span style={arS.svcMore}>Read the story →</span>
              </a>
            ))}
          </div>

          <h2 style={{...arS.h2, marginTop:44}}>Frequently asked questions</h2>
          <Accordion defaultOpen={[0]} items={(window.MeshContent.pageFaqs[d.faqKey || "mortgage-broker-perth"] || []).map(f=>({question:f.q, answer:f.a}))}/>

          <window.MeshClosingCta style={{marginTop:44}} title={d.closingTitle || "Wherever you are in Perth, let's talk"}
            actions={<Button size="lg" onClick={()=>onNav("contact")}>Book a free chat</Button>}>{d.closing}</window.MeshClosingCta>
        </div>
      </section>
    </div>
  );
}

const arS = {
  head: { background:"var(--blue-50)" },
  headInner: { maxWidth:"var(--container-max)", margin:"0 auto", padding:"32px 28px 48px" },
  headInnerMobile: { padding:"24px 20px 36px" },
  headCopy: { display:"flex", flexDirection:"column", gap:10, alignItems:"flex-start", maxWidth:780 },
  h1: { fontSize:38, lineHeight:1.15, margin:"6px 0 0", color:"var(--navy-700)", letterSpacing:"-.02em" },
  lead: { fontSize:17, lineHeight:1.6, color:"var(--text-body)", margin:"6px 0 0", maxWidth:700 },
  heroBtns: { marginTop:10, display:"flex", gap:14, alignItems:"center", flexWrap:"wrap" },
  heroBtnsMobile: { flexDirection:"column", alignItems:"stretch", width:"100%" },
  callBtn: { display:"inline-flex", alignItems:"center", justifyContent:"center", gap:8, fontWeight:700, color:"var(--navy-700)", textDecoration:"none", fontSize:16, padding:"12px 18px", border:"1.5px solid var(--border-subtle)", borderRadius:"var(--radius-md)", background:"#fff" },
  proofRow: { display:"flex", gap:28, marginTop:18, flexWrap:"wrap" },
  proofRowMobile: { gap:16, display:"grid", gridTemplateColumns:"1fr 1fr", width:"100%" },
  proofItem: { display:"flex", flexDirection:"column" },
  proofV: { fontFamily:"var(--font-display)", fontWeight:800, fontSize:24, color:"var(--navy-700)", lineHeight:1.1 },
  proofL: { fontSize:13, color:"var(--text-muted)", marginTop:2 },

  body: { padding:"48px 0 80px" },
  bodyInner: { maxWidth:"860px", margin:"0 auto", padding:"0 28px" },
  bodyInnerMobile: { padding:"0 20px" },
  h2: { fontSize:24, margin:"0 0 16px", color:"var(--navy-700)" },
  h3: { fontSize:20, margin:0, color:"var(--navy-700)" },
  p: { fontSize:16, lineHeight:1.65, color:"var(--text-body)", margin:"0 0 14px" },

  svcGrid: { display:"grid", gridTemplateColumns:"repeat(3, minmax(0,1fr))", gap:14, marginTop:4 },
  svcGridMobile: { gridTemplateColumns:"1fr" },
  svcCard: { display:"flex", flexDirection:"column", gap:6, padding:"18px 18px 16px", background:"#fff", border:"1px solid var(--border-subtle)", borderRadius:"var(--radius-md)", textDecoration:"none", color:"inherit", boxShadow:"var(--shadow-sm)" },
  svcIcon: { width:38, height:38, borderRadius:"var(--radius-md)", background:"var(--color-primary-soft)", color:"var(--color-primary)", display:"flex", alignItems:"center", justifyContent:"center", marginBottom:4 },
  svcT: { fontWeight:700, color:"var(--navy-700)", fontSize:16 },
  svcB: { fontSize:14, lineHeight:1.55, color:"var(--text-body)", flex:1 },
  svcMore: { color:"var(--blue-500)", fontWeight:600, fontSize:13.5, marginTop:4 },

  regionCard: { padding:"26px 26px 22px", marginBottom:18 },
  regionHead: { display:"flex", alignItems:"center", gap:12, marginBottom:10 },
  regionIcon: { flex:"none", width:40, height:40, borderRadius:"var(--radius-md)", background:"var(--color-primary-soft)",
    color:"var(--color-primary)", display:"flex", alignItems:"center", justifyContent:"center" },
  chips: { display:"flex", flexWrap:"wrap", gap:8, margin:"4px 0 14px" },
  chip: { fontSize:13, fontWeight:600, color:"var(--navy-700)", background:"var(--blue-50)", border:"1px solid var(--border-subtle)",
    borderRadius:999, padding:"5px 12px" },
  linkRow: { display:"flex", flexWrap:"wrap", gap:"8px 18px" },
  linkBtn: { color:"var(--blue-500)", fontWeight:600, textDecoration:"none", fontSize:14.5 },

  officeGrid: { display:"grid", gridTemplateColumns:"minmax(0,1.1fr) minmax(0,.9fr)", gap:24, alignItems:"center" },
  officeGridMobile: { gridTemplateColumns:"minmax(0,1fr)" },
  map: { width:"100%", minHeight:280, border:0, display:"block", borderRadius:"var(--radius-lg)", boxShadow:"var(--shadow-md)" },
  officeCopy: { minWidth:0 },
  tickList: { listStyle:"none", margin:"0 0 14px", padding:0, display:"grid", gap:8 },
  tickItem: { display:"flex", gap:10, alignItems:"flex-start", fontSize:15, lineHeight:1.5, color:"var(--text-body)" },
  tick: { flex:"none", width:20, height:20, borderRadius:"50%", background:"var(--color-success)", color:"#fff",
    display:"flex", alignItems:"center", justifyContent:"center", marginTop:2 },

  brokerCard: { display:"flex", gap:22, alignItems:"flex-start", padding:"24px 26px" },
  brokerCardMobile: { flexDirection:"column", alignItems:"center", textAlign:"center" },
  avatar: { flex:"none", width:112, height:112, borderRadius:"50%", background:"var(--blue-50)", border:"3px solid #fff", boxShadow:"var(--shadow-md)", display:"flex", alignItems:"center", justifyContent:"center" },
  avatarInitials: { fontFamily:"var(--font-display)", fontWeight:800, fontSize:30, color:"var(--navy-700)" },
  brokerName: { fontFamily:"var(--font-display)", fontWeight:700, fontSize:20, color:"var(--navy-700)" },
  brokerRole: { fontSize:14, color:"var(--text-muted)", margin:"2px 0 10px", fontWeight:600 },

  reviewsWrap: { background:"#fff", border:"1px solid var(--border-subtle)", borderRadius:"var(--radius-lg)", padding:"12px 16px", minHeight:120 },

  wayGrid: { display:"grid", gap:14, marginBottom:8 },
  wayCard: { display:"flex", gap:14, padding:"16px 18px", background:"var(--blue-50)", borderRadius:"var(--radius-md)" },
  wayBadge: { flex:"none", width:30, height:30, borderRadius:"50%", background:"var(--color-primary)", color:"#fff",
    display:"flex", alignItems:"center", justifyContent:"center", fontFamily:"var(--font-display)", fontWeight:700, fontSize:14 },
  wayT: { fontWeight:700, color:"var(--navy-700)", marginBottom:4, fontSize:15.5 },
  wayB: { fontSize:14.5, color:"var(--text-body)", lineHeight:1.55 },

  storyGrid: { display:"grid", gridTemplateColumns:"repeat(3, minmax(0,1fr))", gap:14 },
  storyGridMobile: { gridTemplateColumns:"1fr" },
  storyCard: { display:"flex", flexDirection:"column", gap:8, padding:"18px 18px 16px", background:"var(--blue-50)", borderRadius:"var(--radius-md)", textDecoration:"none", color:"inherit" },
  storyTag: { fontSize:11.5, fontWeight:700, letterSpacing:".04em", textTransform:"uppercase", color:"var(--color-primary)" },
  storyT: { fontWeight:700, color:"var(--navy-700)", fontSize:15.5, lineHeight:1.3 },
  storyB: { fontSize:14, lineHeight:1.55, color:"var(--text-body)", flex:1 },
};

function HillsScreen({ onNav }) { return <AreasScreen onNav={onNav} page={HILLS}/>; }
Object.assign(window, { MeshAreasScreen: AreasScreen, MeshHillsScreen: HillsScreen });

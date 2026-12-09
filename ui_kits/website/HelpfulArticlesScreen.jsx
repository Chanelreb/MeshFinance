/* Helpful Articles. Newest first, always: a "Latest" strip of the three most
   recent pieces, then every article under topic filters (chips), with the full
   list in a sidebar. Topics come from each listing entry's `topic` field in
   content-data.js; the order of entries there no longer matters. */
function HelpfulArticlesScreen({ onNav }) {
  const { useState } = React;
  const DS = window.MeshFinanceDesignSystem_5c98d0;
  const { Badge, Card, Button, Breadcrumb } = DS;
  const isMobile = window.useIsMobile();
  const items = window.meshArticlesByDate();
  const topics = window.MeshContent.articleTopics;
  const [topic, setTopic] = useState("all");

  const latest = items.slice(0, 3);
  const shown = topic === "all" ? items : items.filter((a) => a.topic === topic);
  const go = (slug) => (e) => { e.preventDefault(); e.stopPropagation(); onNav(slug); };

  const renderCard = (a, compact) => (
    <Card key={a.slug} elevation="shadow" style={{...haS.card, ...(compact ? haS.cardCompact : {}), ...(a.featured ? haS.cardFeatured : {})}} onClick={()=>onNav(a.slug)}>
      <div style={haS.cardMeta}>
        <span style={haS.date}>{a.updated && a.updated !== a.date ? "Updated " + a.updated : a.date}</span>
        {a.topic && <span style={haS.topicTag}>{a.topic}</span>}
        {a.featured && <span style={haS.featBadge}>Essential guide</span>}
      </div>
      <h3 style={{...haS.title, ...(compact ? haS.titleCompact : {})}}><a href={window.meshHref(a.slug)} style={haS.titleLink} onClick={go(a.slug)}>{a.title}</a></h3>
      {!compact && <p style={haS.body}>{a.body}</p>}
      <a href={window.meshHref(a.slug)} style={haS.readMore} onClick={go(a.slug)} aria-label={"Read more: " + a.title}>Read More »</a>
    </Card>
  );

  return (
    <div>
      <section style={haS.head}>
        <div style={haS.headInner}>
          <Breadcrumb items={[
            {label:"Home", href:window.meshHref("home"), onClick:(e)=>{e.preventDefault();onNav("home");}},
            {label:"Guides and Tools", href:window.meshHref("knowledge-centre"), onClick:(e)=>{e.preventDefault();onNav("knowledge-centre");}},
            {label:"Helpful Articles"},
          ]}/>
          <Badge color="blue" dot>Articles</Badge>
          <h1 style={haS.h1}>Helpful Articles</h1>
          <p style={haS.lead}>Plain-English guides on WA schemes, rates, refinancing and family money, written by Chanel and kept current. Newest first.</p>
        </div>
      </section>

      <section style={haS.bodySection}>
      <div style={{...haS.inner, ...(isMobile ? haS.innerMobile : {})}}>
        <div style={haS.main}>
          <h2 style={haS.groupH}>Latest</h2>
          <div style={{...haS.latestGrid, ...(isMobile ? haS.latestGridMobile : {})}}>
            {latest.map((a) => renderCard(a, false))}
          </div>

          <h2 style={{...haS.groupH, marginTop:40}}>Browse by topic</h2>
          <div style={haS.chips} role="group" aria-label="Filter articles by topic">
            {[{ id:"all", label:"All articles" }].concat(topics.map((t)=>({ id:t, label:t }))).map((t) => (
              <button key={t.id} type="button" onClick={()=>setTopic(t.id)} aria-pressed={topic===t.id}
                style={{...haS.chip, ...(topic===t.id ? haS.chipOn : {})}}>{t.label}</button>
            ))}
          </div>
          <div style={haS.list}>
            {shown.map((a) => renderCard(a, true))}
          </div>

          <div style={haS.cta}>
            <span style={haS.ctaTxt}>Want the full story on any of these? Reach out and we'll talk it through.</span>
            <Button onClick={()=>onNav("contact")}>Get in touch</Button>
          </div>
        </div>

        <aside style={haS.aside}>
          <Card elevation="shadow" style={{position:"sticky", top:90, padding:20}}>
            <h3 style={haS.sideH}>All articles</h3>
            <div style={haS.sideList}>
              {items.map((a,i)=>(
                <a key={i} href={window.meshHref(a.slug)} onClick={(e)=>{e.preventDefault();onNav(a.slug);}} style={haS.sideItem}>
                  <span style={haS.sideDate}>{a.date}</span>
                  <span style={haS.sideTitle}>{a.title}</span>
                </a>
              ))}
            </div>
          </Card>
        </aside>
      </div>
      </section>
    </div>
  );
}

const haS = {
  head: { background:"var(--blue-50)" },
  headInner: { maxWidth:"var(--container-max)", margin:"0 auto", padding:"48px 28px 52px",
    display:"flex", flexDirection:"column", gap:16, alignItems:"flex-start" },
  bodySection: { background:"var(--surface-page)", padding:"56px 0 72px" },
  inner: { maxWidth:"var(--container-max)", margin:"0 auto", padding:"0 28px",
    display:"grid", gridTemplateColumns:"1fr 320px", gap:44, alignItems:"start" },
  innerMobile: { gridTemplateColumns:"1fr", padding:"0 20px", gap:28 },
  main: { maxWidth:760, minWidth:0 },
  h1: { fontSize:38, margin:0, color:"var(--navy-700)", letterSpacing:"-.02em" },
  lead: { fontSize:17, lineHeight:1.6, color:"var(--text-body)", margin:0, maxWidth:720 },
  groupH: { fontFamily:"var(--font-display)", fontSize:20, color:"var(--navy-700)", margin:"0 0 16px", fontWeight:700,
    borderBottomWidth:1, borderBottomStyle:"solid", borderBottomColor:"var(--border-subtle)", paddingBottom:8 },
  latestGrid: { display:"grid", gridTemplateColumns:"1fr", gap:16 },
  latestGridMobile: { gridTemplateColumns:"1fr" },
  list: { display:"grid", gap:12, marginBottom:0 },
  chips: { display:"flex", flexWrap:"wrap", gap:8, margin:"0 0 18px" },
  chip: { fontFamily:"var(--font-body)", fontSize:13.5, fontWeight:600, color:"var(--navy-700)", background:"#fff",
    border:"1px solid var(--border-subtle)", borderRadius:999, padding:"7px 14px", cursor:"pointer" },
  chipOn: { background:"var(--color-primary)", borderColor:"var(--color-primary)", color:"#fff" },
  card: { padding:26, display:"flex", flexDirection:"column", gap:6, cursor:"pointer" },
  cardCompact: { padding:"18px 22px" },
  cardFeatured: { borderLeftWidth:4, borderLeftStyle:"solid", borderLeftColor:"var(--color-primary)" },
  cardMeta: { display:"flex", flexWrap:"wrap", alignItems:"center", gap:10 },
  date: { fontSize:12.5, color:"var(--text-subtle)", fontWeight:600, textTransform:"uppercase", letterSpacing:".04em" },
  topicTag: { fontSize:11.5, fontWeight:700, color:"var(--color-primary)", background:"var(--color-primary-soft)", padding:"2px 9px", borderRadius:999 },
  featBadge: { fontSize:11, fontWeight:700, textTransform:"uppercase", letterSpacing:".05em",
    color:"var(--navy-700)", background:"var(--blue-50)", padding:"3px 10px", borderRadius:999 },
  title: { fontFamily:"var(--font-display)", fontSize:19, color:"var(--navy-700)", margin:"2px 0 4px", fontWeight:700 },
  titleCompact: { fontSize:16.5, margin:"2px 0 2px" },
  titleLink: { color:"inherit", textDecoration:"none" },
  body: { fontSize:15, color:"var(--text-body)", lineHeight:1.55, margin:0 },
  readMore: { fontSize:13.5, fontWeight:600, color:"var(--color-primary)", marginTop:4, textDecoration:"none", alignSelf:"flex-start" },
  cta: { padding:"22px 28px", background:"var(--blue-50)", borderRadius:"var(--radius-lg)", marginTop:36,
    display:"flex", alignItems:"center", justifyContent:"space-between", gap:20, flexWrap:"wrap" },
  ctaTxt: { fontFamily:"var(--font-display)", fontWeight:600, fontSize:16, color:"var(--navy-700)" },

  aside: {},
  sideH: { fontFamily:"var(--font-display)", fontSize:15, textTransform:"uppercase", letterSpacing:".04em",
    color:"var(--navy-700)", margin:"0 0 14px", fontWeight:700 },
  sideList: { display:"grid", gap:4 },
  sideItem: { display:"flex", flexDirection:"column", gap:2, textDecoration:"none", padding:"10px 10px", borderRadius:"var(--radius-sm)" },
  sideDate: { fontSize:11.5, color:"var(--text-subtle)", fontWeight:600, textTransform:"uppercase" },
  sideTitle: { fontSize:13.5, color:"var(--text-strong)", fontWeight:600, lineHeight:1.35 },
};

/* Listing sorted newest first by the "d Month yyyy" date on each entry. Shared
   with the article sidebar so every list on the site agrees. */
function meshArticlesByDate() {
  const list = window.MeshContent.helpfulArticles.slice();
  /* Order by the most recent of published and updated dates, so a refreshed
     article comes back to the front of the list. */
  const ts = (a) => { const t = Date.parse(a.updated || a.date); return isNaN(t) ? 0 : t; };
  return list.sort((a, b) => ts(b) - ts(a));
}

Object.assign(window, { MeshHelpfulArticlesScreen: HelpfulArticlesScreen, meshArticlesByDate });

/* Article detail, data-driven from window.MeshContent.articles[slug].
   Sidebar duplicates the full article list for quick navigation. */
function ArticleScreen({ onNav, slug }) {
  const { useEffect } = React;
  const DS = window.MeshFinanceDesignSystem_5c98d0;
  const { Breadcrumb, Badge, Button, Card } = DS;
  const d = window.MeshContent.articles[slug];
  const all = window.meshArticlesByDate();
  const isMobile = window.useIsMobile();

  /* Article structured data (JSON-LD) for rich results. Injected per article
     and cleaned up on unmount or when navigating to another article. */
  useEffect(() => {
    if (!d) return;
    const site = (typeof MESH_SITE !== "undefined" && MESH_SITE) || window.location.origin;
    const url = site + "/" + slug;
    const desc = (typeof MESH_DESCRIPTIONS !== "undefined" && MESH_DESCRIPTIONS[slug]) || d.intro || "";
    let iso = "";
    try {
      const dt = new Date(d.date);
      if (!isNaN(dt.getTime())) {
        const p = (n) => String(n).padStart(2, "0");
        iso = dt.getFullYear() + "-" + p(dt.getMonth() + 1) + "-" + p(dt.getDate());
      }
    } catch {}
    const data = {
      "@context": "https://schema.org",
      "@type": "Article",
      "headline": d.title,
      "description": desc,
      "image": site + "/assets/hero-home.jpg",
      "author": { "@type": "Person", "name": "Chanel Harris" },
      "publisher": {
        "@type": "Organization",
        "name": "Mesh Finance",
        "logo": { "@type": "ImageObject", "url": site + "/assets/mesh-logo.png" },
      },
      "mainEntityOfPage": { "@type": "WebPage", "@id": url },
      "url": url,
    };
    if (iso) { data.datePublished = iso; data.dateModified = iso; }
    if (d.updated) { try { const u = new Date(d.updated); if (!isNaN(u.getTime())) { const p = (n) => String(n).padStart(2, "0"); data.dateModified = u.getFullYear() + "-" + p(u.getMonth() + 1) + "-" + p(u.getDate()); } } catch {} }
    const prev = document.getElementById("mesh-article-schema");
    if (prev) prev.remove();
    const el = document.createElement("script");
    el.type = "application/ld+json";
    el.id = "mesh-article-schema";
    el.textContent = JSON.stringify(data);
    document.head.appendChild(el);
    return () => { const e = document.getElementById("mesh-article-schema"); if (e) e.remove(); };
  }, [slug]);

  if (!d) return null;

  /* Render a rich-text value: either a plain string, or an array of runs where
     each run is a string, a { t, to } internal link, or a { t, href } external
     link. Internal links drive client-side navigation; external links open in a
     new tab. Both are real crawlable <a href>. */
  const rt = (content) => Array.isArray(content)
    ? content.map((run, ri) => {
        if (typeof run === "string") return run;
        if (run.strong) return <strong key={ri} style={artS.strong}>{run.t}</strong>;
        if (run.href) return (
          <a key={ri} href={run.href} target="_blank" rel="noopener noreferrer" style={artS.link}>{run.t}</a>
        );
        return (
          <a key={ri} href={window.meshHref(run.to)} style={artS.link}
             onClick={(e)=>{e.preventDefault(); onNav(run.to);}}>{run.t}</a>
        );
      })
    : content;

  return (
    <div>
      <section style={artS.head}>
        <div style={artS.headInner}>
          <Breadcrumb items={[
            {label:"Home", href:window.meshHref("home"), onClick:(e)=>{e.preventDefault();onNav("home");}},
            {label:"Helpful Articles", href:window.meshHref("helpful-articles"), onClick:(e)=>{e.preventDefault();onNav("helpful-articles");}},
            {label:d.title}]}/>
          <Badge color="blue" dot>{d.date}</Badge>
          <h1 style={artS.h1}>{d.title}</h1>
          {d.subtitle && <p style={artS.subtitle}>{d.subtitle}</p>}
          <p style={artS.byline}>Written by <strong>Chanel Harris</strong>, Finance Broker, Mesh Finance. Published {d.date}{d.updated && d.updated !== d.date ? ", updated " + d.updated : ""}.</p>
          <p style={artS.lead}>{d.intro}</p>
        </div>
      </section>
      <section style={artS.bodySection}>
      <div style={{...artS.inner, ...(isMobile ? artS.innerMobile : {})}}>
        <div style={artS.main}>
          {d.blocks.map((b,i)=>(
            <div key={i} style={artS.block}>
              {b.h && <h2 style={artS.h2}>{b.h}</h2>}
              {b.body && (Array.isArray(b.body)
                ? b.body.map((para,k)=>(
                    <p key={k} style={{...artS.p, marginBottom: k < b.body.length-1 ? 12 : 0}}>{rt(para)}</p>))
                : <p style={artS.p}>{rt(b.body)}</p>)}
              {b.table && (
                <div style={artS.tableWrap}>
                  <table style={artS.table}>
                    {b.table.headers && (
                      <thead><tr>
                        {b.table.headers.map((hd,k)=>(
                          <th key={k} style={{...artS.th, textAlign:(b.table.align&&b.table.align[k])||"left"}}>{hd}</th>
                        ))}
                      </tr></thead>
                    )}
                    <tbody>
                      {b.table.rows.map((row,r)=>(
                        <tr key={r}>
                          {row.map((cell,c)=>(
                            <td key={c} style={{...artS.td, textAlign:(b.table.align&&b.table.align[c])||"left",
                              ...(c===0?artS.tdFirst:{})}}>{rt(cell)}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              {b.list && (
                <ul style={artS.list}>
                  {b.list.map((item,j)=>(<li key={j} style={artS.listItem}>{rt(item)}</li>))}
                </ul>
              )}
              {b.numbered && (
                <div style={artS.numGrid}>
                  {b.numbered.map((n,j)=>(
                    <div key={j} style={artS.numCard}>
                      <span style={artS.numBadge}>{(b.start || 1) + j}</span>
                      <div>
                        <div style={artS.numT}>{rt(n.t)}</div>
                        <div style={artS.numB}>{rt(n.b)}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}

          <window.MeshClosingCta style={{marginTop:32}} actions={<React.Fragment>
              <Button size="lg" onClick={()=>onNav("contact")}>Reach out now for a chat!</Button>
              {d.ctaCalc && <Button variant="secondary" size="lg" onClick={()=>onNav(d.ctaCalc.route)}>{d.ctaCalc.label}</Button>}
            </React.Fragment>}>{rt(d.closing)}</window.MeshClosingCta>

          {d.disclaimer && <p style={artS.disclaimer}>{d.disclaimer}</p>}
        </div>

        <aside style={artS.aside}>
          <Card elevation="shadow" style={{position:"sticky", top:90, padding:20}}>
            <h3 style={artS.sideH}>Helpful Articles</h3>
            <div style={artS.sideList}>
              {all.map((a,i)=>(
                <a key={i} href={window.meshHref(a.slug)} onClick={(e)=>{e.preventDefault();onNav(a.slug);}}
                  style={{...artS.sideItem, ...(a.slug===slug?artS.sideItemActive:{})}}>
                  <span style={artS.sideDate}>{a.updated && a.updated !== a.date ? "Updated " + a.updated : a.date}</span>
                  <span style={artS.sideTitle}>{a.title}</span>
                </a>
              ))}
            </div>
            <a href={window.meshHref("helpful-articles")} onClick={(e)=>{e.preventDefault();onNav("helpful-articles");}} style={artS.sideAll}>View all articles →</a>
          </Card>
        </aside>
      </div>
      </section>
    </div>
  );
}

const artS = {
  head: { background:"var(--blue-50)" },
  headInner: { maxWidth:"var(--container-max)", margin:"0 auto", padding:"28px 28px 44px" },
  bodySection: { background:"var(--surface-page)", padding:"48px 0 80px" },
  inner: { maxWidth:"var(--container-max)", margin:"0 auto", padding:"0 28px",
    display:"grid", gridTemplateColumns:"1fr 320px", gap:44, alignItems:"start" },
  innerMobile: { gridTemplateColumns:"1fr", padding:"0 20px", gap:28 },
  main: { maxWidth:720 },
  h1: { fontSize:34, margin:"14px 0 8px", color:"var(--navy-700)", letterSpacing:"-.02em", lineHeight:1.15, maxWidth:820 },
  subtitle: { fontSize:17, color:"var(--color-primary)", fontWeight:600, margin:"0 0 12px" },
  byline: { fontSize:13.5, color:"var(--text-subtle)", margin:"0 0 14px" },
  lead: { fontSize:16.5, lineHeight:1.65, color:"var(--text-body)", margin:0, maxWidth:820 },
  block: { marginTop:28 },
  h2: { fontSize:21, margin:"0 0 10px", color:"var(--navy-700)" },
  p: { fontSize:15.5, lineHeight:1.65, color:"var(--text-body)", margin:0 },
  list: { listStyle:"disc", margin:"14px 0 0", padding:"0 0 0 20px", display:"grid", gap:8 },
  listItem: { fontSize:15, lineHeight:1.55, color:"var(--text-body)" },
  tableWrap: { overflowX:"auto", margin:"16px 0 0", WebkitOverflowScrolling:"touch",
    border:"1px solid var(--border-subtle)", borderRadius:"var(--radius-md)" },
  table: { borderCollapse:"collapse", width:"100%", fontSize:14.5, minWidth:440 },
  th: { padding:"11px 16px", background:"var(--blue-50)", color:"var(--navy-700)", fontWeight:700,
    fontSize:13, letterSpacing:".01em", borderBottom:"2px solid var(--border-subtle)", whiteSpace:"nowrap" },
  td: { padding:"11px 16px", borderBottom:"1px solid var(--border-subtle)", color:"var(--text-body)",
    whiteSpace:"nowrap", fontVariantNumeric:"tabular-nums" },
  tdFirst: { fontWeight:600, color:"var(--text-strong)" },
  closingBtns: { display:"flex", gap:12, flexWrap:"wrap", alignItems:"center" },
  disclaimer: { fontSize:12.5, lineHeight:1.55, color:"var(--text-subtle)", fontStyle:"italic", margin:"22px 0 0" },
  link: { color:"var(--color-primary)", fontWeight:600, textDecoration:"underline", textUnderlineOffset:2 },
  numGrid: { display:"grid", gap:14, marginTop:14 },
  strong: { color:"var(--navy-700)", fontWeight:700 },
  numCard: { display:"flex", gap:14, padding:"14px 16px", background:"var(--blue-50)", borderRadius:"var(--radius-md)" },
  numBadge: { flex:"none", width:28, height:28, borderRadius:"50%", background:"var(--color-primary)", color:"#fff",
    display:"flex", alignItems:"center", justifyContent:"center", fontFamily:"var(--font-display)", fontWeight:700, fontSize:13 },
  numT: { fontWeight:700, color:"var(--navy-700)", marginBottom:3, fontSize:15 },
  numB: { fontSize:14, color:"var(--text-body)", lineHeight:1.5 },
  closingCard: { display:"flex", flexDirection:"column", gap:44, alignItems:"flex-start", padding:"26px 28px", background:"#fff", marginTop:32 },
  closingP: { fontFamily:"var(--font-display)", fontSize:17, lineHeight:1.45, color:"var(--navy-700)", fontWeight:600, margin:"0 0 16px" },

  aside: {},
  sideH: { fontFamily:"var(--font-display)", fontSize:15, textTransform:"uppercase", letterSpacing:".04em",
    color:"var(--navy-700)", margin:"0 0 14px", fontWeight:700 },
  sideList: { display:"grid", gap:4 },
  sideItem: { display:"flex", flexDirection:"column", gap:2, textDecoration:"none", padding:"10px 10px",
    borderRadius:"var(--radius-sm)" },
  sideItemActive: { background:"var(--blue-50)" },
  sideDate: { fontSize:11.5, color:"var(--text-subtle)", fontWeight:600, textTransform:"uppercase" },
  sideTitle: { fontSize:13.5, color:"var(--text-strong)", fontWeight:600, lineHeight:1.35 },
  sideAll: { display:"block", marginTop:10, fontSize:13.5, fontWeight:600, color:"var(--color-primary)", textDecoration:"none" },
};

Object.assign(window, { MeshArticleScreen: ArticleScreen });

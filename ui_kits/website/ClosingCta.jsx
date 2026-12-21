/* The closing call-to-action card used at the bottom of articles, loan pages,
   the cash rate page and the guide pages: a short line of copy and one or two
   buttons.

   Why this exists: the design system's Card wraps its children in a padded
   inner element, so page-level styles that set display:flex, gap and padding
   on the Card itself never reached the content. The result was doubled
   padding and no space between the text and the buttons. This component owns
   the layout once, with the Card's own padding switched off, so every page
   gets the same spacing and a fix here fixes them all.

   Props: title (optional heading), children (the copy; string or rich nodes),
   actions (one or more <Button>s), style (outer overrides such as marginTop). */
function ClosingCta({ title, children, actions, style }) {
  const DS = window.MeshFinanceDesignSystem_5c98d0;
  const { Card } = DS;
  const isMobile = window.useIsMobile();
  return (
    <Card elevation="shadow" padded={false} style={style}>
      <div style={{...ctaS.inner, ...(isMobile ? ctaS.innerMobile : {})}}>
        <div style={ctaS.copy}>
          {title && <h3 style={ctaS.h}>{title}</h3>}
          <p style={title ? ctaS.pBody : ctaS.pLead}>{children}</p>
        </div>
        <div style={ctaS.actions}>{actions}</div>
      </div>
    </Card>
  );
}

const ctaS = {
  inner: { padding:"28px 32px", display:"flex", flexDirection:"column", gap:22, alignItems:"flex-start", background:"#fff" },
  innerMobile: { padding:"22px 20px", gap:18 },
  copy: { maxWidth:720 },
  h: { fontFamily:"var(--font-display)", fontSize:20, color:"var(--navy-700)", margin:"0 0 8px", fontWeight:700 },
  pLead: { fontFamily:"var(--font-display)", fontSize:18, lineHeight:1.45, color:"var(--navy-700)", fontWeight:600, margin:0 },
  pBody: { fontSize:16, lineHeight:1.55, color:"var(--text-body)", margin:0 },
  actions: { display:"flex", gap:12, flexWrap:"wrap", alignItems:"center" },
};

Object.assign(window, { MeshClosingCta: ClosingCta });

/* "Written by Chanel Harris ... Reviewed <date>" line for service pages and the
   Perth landing page. Details come from MeshContent.authorReview; a page can
   pass its own `reviewed` date. Mirrors the article byline so people (and
   search engines) see the same name, qualifications and date everywhere. */
function MeshByline({ onNav, reviewed, style }) {
  const a = window.MeshContent.authorReview || {};
  const go = (e) => { e.preventDefault(); if (onNav) onNav("about-us"); };
  return (
    <p style={{ fontSize: 13.5, lineHeight: 1.5, color: "var(--text-subtle)", margin: "8px 0 0", ...(style || {}) }}>
      Written by <a href={window.meshHref("about-us")} onClick={go} style={{ color: "var(--navy-700)", fontWeight: 700, textDecoration: "none" }}>{a.name}</a>, {a.role}, {a.quals}, {a.experience}. {a.credit}. Reviewed {reviewed || a.reviewed}.
    </p>
  );
}
Object.assign(window, { MeshByline });

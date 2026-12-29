/* App shell, routes between screens via the URL (History API), so every screen
   has a real address for indexing, sharing, reload, and back/forward. */

/* "/home-loans" -> "home-loans"; "/" -> "home". Tolerates being served from
   the app's file path (/ui_kits/website/...) as well as clean root routes. */
/* All per-route SEO metadata (titles, descriptions, aliases, no-index list)
   lives in seo-data.js (window.MeshSEO), shared with the Node build so the
   prerendered HTML and the live app always agree. */
const MESH_SEO = (typeof window !== "undefined" && window.MeshSEO) || {};
const MESH_ROUTE_ALIASES = MESH_SEO.aliases || {};

function meshRouteFromLocation() {
  let p = window.location.pathname.replace(/\/+$/, "");
  p = p.replace(/^.*\/ui_kits\/website/, "").replace(/\/index\.html$/, "");
  const seg = p.replace(/^\//, "") || "home";
  return MESH_ROUTE_ALIASES[seg] || seg;
}

/* Default titles for screens that don't set their own (LoanScreen and
   CaseStudyScreen manage document.title themselves). See seo-data.js. */
const MESH_TITLES = MESH_SEO.titles || {};

/* Per-page meta descriptions for SEO. Routes without an entry keep the
   default description set in index.html. See seo-data.js. */
const MESH_DESCRIPTIONS = MESH_SEO.descriptions || {};

/* Live-updated <head> tags for the single-page app: canonical URL, Open Graph
   and Twitter cards keep pace with client-side navigation so each route shares
   and indexes as its own page. */
const MESH_SITE = MESH_SEO.site || "https://meshfinance.com.au";
const MESH_NOINDEX = MESH_SEO.noindex || [];

/* Scripts that only some routes need. They are not in index.html; the App loads
   them the first time a route that needs them is rendered (and shows a blank
   main area for the few hundred ms it takes). Keyed by the window global each
   file defines, so an already-present engine is never fetched twice. */
const MESH_LAZY_SCRIPTS = {
  MeshCalc: "calculator-engine.js",
  MeshBudget: "budget-engine.js",
  MeshBudgetPdf: "budget-pdf.js",
};
const meshLazyLoading = {};
function meshEnsureGlobals(names) {
  const v = (document.querySelector('meta[name="mesh-build"]') || {}).content;
  return Promise.all(names.map((name) => {
    if (window[name]) return Promise.resolve();
    if (!meshLazyLoading[name]) {
      meshLazyLoading[name] = new Promise((resolve, reject) => {
        const s = document.createElement("script");
        s.src = MESH_LAZY_SCRIPTS[name] + (v ? "?v=" + v : "");
        s.onload = resolve;
        s.onerror = () => { delete meshLazyLoading[name]; reject(new Error("Failed to load " + s.src)); };
        document.body.appendChild(s);
      });
    }
    return meshLazyLoading[name];
  }));
}

function meshUpsertMeta(attr, key, value) {
  if (!value) return;
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) { el = document.createElement("meta"); el.setAttribute(attr, key); document.head.appendChild(el); }
  el.setAttribute("content", value);
}

function meshUpsertCanonical(href) {
  let el = document.head.querySelector('link[rel="canonical"]');
  if (!el) { el = document.createElement("link"); el.setAttribute("rel", "canonical"); document.head.appendChild(el); }
  el.setAttribute("href", href);
}

/* Simple 404 for unknown routes. Kept out of the index via noindex (set in the
   title effect below) instead of silently showing the homepage. */
function MeshNotFoundScreen({ onNav }) {
  const { Button } = window.MeshFinanceDesignSystem_5c98d0;
  return (
    <section style={{ maxWidth:640, margin:"0 auto", padding:"80px 28px", textAlign:"center" }}>
      <div style={{ fontFamily:"var(--font-display)", fontSize:64, fontWeight:800, color:"var(--blue-500)", lineHeight:1 }}>404</div>
      <h1 style={{ fontFamily:"var(--font-display)", fontSize:28, color:"var(--navy-700)", margin:"14px 0 10px" }}>Page not found</h1>
      <p style={{ fontSize:16, lineHeight:1.6, color:"var(--text-body)", margin:"0 0 24px" }}>
        Sorry, we couldn't find that page. It may have moved. Try our home page, or get in touch and we'll point you the right way.
      </p>
      <div style={{ display:"flex", gap:12, justifyContent:"center", flexWrap:"wrap" }}>
        <Button size="lg" onClick={()=>onNav("home")}>Back to home</Button>
        <Button variant="secondary" size="lg" onClick={()=>onNav("contact")}>Contact us</Button>
      </div>
    </section>
  );
}

function App() {
  const { useState, useEffect, useRef } = React;
  const [route, setRoute] = useState(meshRouteFromLocation());
  const firstRender = useRef(true);

  const onNav = (id) => {
    id = MESH_ROUTE_ALIASES[id] || id;
    setRoute(id);
    const path = id === "home" ? "/" : "/" + id;
    if (window.location.pathname !== path) window.history.pushState({}, "", path);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  /* Route classification, used for rendering, per-page titles and 404 handling. */
  const loanSlugs = ["home-loans","refinance-home-loans","construction-home-loans","investment-home-loans","bad-credit-home-loans","personal-loans","car-loans","leisure-loans","debt-consolidation-loans"];
  const caseStudySlugs = window.MeshContent.caseStudies || {};
  const calcKinds = { "calc-loan-repayment":"loan-repayment", "calc-interest-only":"interest-only",
    "stamp-duty-calculator":"stamp-duty", "calc-borrowing-power":"borrowing-power", "calc-savings":"savings", "calc-extra-repayment":"extra-repayment",
    "calc-how-long":"how-long", "calc-offset-vs-redraw":"offset-vs-redraw", "calc-debt-consolidation":"debt-consolidation", "calc-investment-property":"investment-property",
    "calc-max-purchase-price":"max-purchase-price", "calc-funding-position":"funding-position", "equity-calculator":"equity" };
  const screenMap = {
    "financial-toolkit": window.MeshFinancialToolkitScreen,
    "who-we-help": window.MeshWhoWeHelpScreen,
    "first-home-buyers": window.MeshServiceScreen,
    "family-guarantee": window.MeshFamilyGuaranteeScreen,
    "ato-debt": window.MeshAtoDebtScreen,
    "calculator-hub": window.MeshCalculatorHubScreen,
    "money-by-design": window.MeshMoneyByDesignScreen,
    "faqs": window.MeshFAQScreen,
    "knowledge-centre": window.MeshKnowledgeCentreScreen,
    "helpful-articles": window.MeshHelpfulArticlesScreen,
    "my-credit-file": window.MeshMyCreditFileScreen,
    "financial-hardship-support": window.MeshHardshipSupportScreen,
    "property-profile-report": window.MeshPropertyProfileReportScreen,
    "request-report": window.MeshRequestReportScreen,
    "referral-hub": window.MeshReferralHubScreen,
    "contact": window.MeshContactScreen,
    "about-us": window.MeshAboutScreen,
    "mortgage-broker-perth": window.MeshAreasScreen,
    "mortgage-broker-perth-hills": window.MeshHillsScreen,
    "rba-cash-rate": window.MeshRbaCashRateScreen,
    "privacy-policy": window.MeshPrivacyPolicyScreen,
    "terms-conditions": window.MeshTermsConditionsScreen,
    "disclaimer": window.MeshDisclaimerScreen,
    "family-finance-check": window.MeshFamilyFinanceCheckScreen,
    "ffc-thank-you": window.MeshFFCThankYouScreen,
    "family-finance-check-booking": window.MeshFFCBookingScreen,
    "first-home-buyer-plan": window.MeshFirstHomeBuyerPlanScreen,
    "fhb-thank-you": window.MeshFHBPThankYouScreen,
    "first-home-buyer-plan-booking": window.MeshFHBPBookingScreen,
    "home-loan-review": window.MeshHomeLoanReviewScreen,
    "hlr-thank-you": window.MeshHLRThankYouScreen,
    "home-loan-review-booking": window.MeshHLRBookingScreen,
    "booking-confirmed": window.MeshThankYouScreen,
  };
  const isArticle = !!window.MeshContent.articles[route];

  /* On-demand engines: calculators need MeshCalc, Money by Design needs the
     budget engine and its PDF export. Render nothing for that route until the
     script has arrived (a no-op when it is already on the page). */
  const needsGlobals = calcKinds[route] ? ["MeshCalc"]
    : route === "money-by-design" ? ["MeshBudget", "MeshBudgetPdf"] : [];
  const globalsReady = needsGlobals.every((n) => !!window[n]);

  /* The build bakes a static copy of the page into #ssr so it paints before
     any script runs. Remove it in the same frame the live app first renders
     real content (a layout effect runs before paint), so there is no flash. */
  const { useLayoutEffect } = React;
  useLayoutEffect(() => {
    if (!globalsReady) return;
    const ssr = document.getElementById("ssr");
    if (ssr) ssr.remove();
  }, [globalsReady]);
  const [, bump] = useState(0);
  useEffect(() => {
    if (globalsReady) return;
    let live = true;
    meshEnsureGlobals(needsGlobals).then(() => { if (live) bump((n) => n + 1); })
      .catch((e) => { console.error(e); if (live) bump((n) => n + 1); });
    return () => { live = false; };
  }, [route, globalsReady]);
  const known = route === "home" || loanSlugs.includes(route) || !!caseStudySlugs[route]
    || !!calcKinds[route] || isArticle || !!screenMap[route];

  /* Back/forward buttons re-read the route from the URL. */
  useEffect(() => {
    const onPop = () => setRoute(meshRouteFromLocation());
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  /* Per-page titles + meta. Self-titling screens (loans, case studies, articles)
     are deliberately absent from MESH_TITLES so this effect never fights theirs.
     Unknown routes render the 404 screen and are marked noindex. */
  useEffect(() => {
    if (!known) {
      document.title = "Page not found | Mesh Finance";
      meshUpsertMeta("name", "robots", "noindex, nofollow");
      return;
    }
    if (MESH_TITLES[route]) document.title = MESH_TITLES[route];
    const meta = document.querySelector('meta[name="description"]');
    const desc = MESH_DESCRIPTIONS[route] || (meta && (meta.dataset.default || meta.getAttribute("content"))) || "";
    if (meta && desc) meta.setAttribute("content", desc);

    /* Self-referencing canonical + social tags, mirroring the final title that
       any self-titling child screen has already set by the time this runs. */
    const url = MESH_SITE + (route === "home" ? "/" : "/" + route);
    meshUpsertCanonical(url);
    meshUpsertMeta("property", "og:url", url);
    meshUpsertMeta("property", "og:title", document.title);
    meshUpsertMeta("property", "og:description", desc);
    meshUpsertMeta("name", "twitter:title", document.title);
    meshUpsertMeta("name", "twitter:description", desc);
    meshUpsertMeta("name", "robots", MESH_NOINDEX.includes(route) ? "noindex, nofollow" : "index, follow");

    /* Virtual pageview for Google Tag Manager. GTM's All Pages trigger fires
       only on a full page load, so in this single-page app it never sees in-app
       navigation. Pushing this on each route change lets GTM fire the Meta Pixel
       and URL-based conversions on SPA navigation (e.g. landing on the booking
       page after the lead form). Skipped on the initial load, which GTM's own
       All Pages trigger already covers. */
    if (firstRender.current) {
      firstRender.current = false;
    } else {
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({
        event: "spa_pageview",
        page_path: route === "home" ? "/" : "/" + route,
        page_location: window.location.href,
        page_title: document.title,
      });
    }
  }, [route]);

  let content;
  if (!known) {
    content = <MeshNotFoundScreen onNav={onNav}/>;
  } else if (!globalsReady) {
    content = <div style={{ minHeight:"60vh" }} aria-busy="true"/>;
  } else if (loanSlugs.includes(route)) {
    content = <window.MeshLoanScreen onNav={onNav} slug={route}/>;
  } else if (caseStudySlugs[route]) {
    content = <window.MeshCaseStudyScreen key={route} onNav={onNav} slug={route}/>;
  } else if (calcKinds[route]) {
    content = <window.MeshCalculatorScreen key={calcKinds[route]} onNav={onNav} kind={calcKinds[route]}/>;
  } else if (isArticle) {
    content = <window.MeshArticleScreen onNav={onNav} slug={route}/>;
  } else {
    const Screen = screenMap[route] || window.MeshHomeScreen;
    content = <Screen onNav={onNav}/>;
  }

  /* Campaign landing pages hide the site header and footer so they stay
     focused on conversion (they carry their own logo and compliance text). */
  const bare = MESH_BARE_ROUTES.includes(route);

  return (
    <div style={{ minHeight:"100vh", display:"flex", flexDirection:"column" }}>
      {!bare && <window.MeshHeader onNav={onNav} current={route}/>}
      <main style={{ flex:1 }}>{content}</main>
      {!bare && <window.MeshFooter onNav={onNav}/>}
      {!bare && <window.MeshChatWidget onNav={onNav}/>}
    </div>
  );
}

const MESH_BARE_ROUTES = ["family-finance-check", "ffc-thank-you", "family-finance-check-booking",
  "first-home-buyer-plan", "fhb-thank-you", "first-home-buyer-plan-booking",
  "home-loan-review", "hlr-thank-you", "home-loan-review-booking"];

/* Mount. The build bakes a rendered copy of the page into #ssr (a desktop and
   a phone variant). When the live app can render the same tree straight away,
   React adopts (hydrates) the matching copy rather than drawing a second one,
   so the browser's first paint of the hero stays the one that counts for
   Largest Contentful Paint. Routes that must wait for an on-demand engine, and
   pages without a baked copy, mount into #root as before and the static copy
   is removed on first render (see the layout effect in App). */
(function mountMeshApp() {
  const rootEl = document.getElementById("root");
  const ssr = document.getElementById("ssr");
  const route = meshRouteFromLocation();
  const needsEngine = /^calc-/.test(route) || ["stamp-duty-calculator", "equity-calculator", "money-by-design"].includes(route);
  const wantMobile = window.innerWidth <= 860;
  const copy = ssr && ssr.querySelector(wantMobile ? ".ssr-mobile" : ".ssr-desktop");
  if (copy && copy.firstElementChild && !needsEngine && ReactDOM.hydrateRoot) {
    const other = ssr.querySelector(wantMobile ? ".ssr-desktop" : ".ssr-mobile");
    if (other) other.remove();
    ssr.id = "ssr-live";
    if (rootEl) rootEl.remove();
    copy.removeAttribute("class");
    copy.id = "root";
    ReactDOM.hydrateRoot(copy, <App/>, {
      onRecoverableError: (err) => { console.warn("Mesh: hydration fell back to a client render on /" + route, err && err.message); },
    });
    return;
  }
  ReactDOM.createRoot(rootEl).render(<App/>);
})();

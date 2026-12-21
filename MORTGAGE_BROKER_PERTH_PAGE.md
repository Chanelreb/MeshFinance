# Mortgage Broker Perth landing page + RBA January article

Spec written 21 December 2026 from the 21 December competitor report. Two pieces of work.

## 1. "Mortgage Broker Perth" landing page

**Why.** Search Console has the site at position 41.9 for "mortgage broker perth" with the homepage as the only page aimed at it. Finspo and Strategic Mortgages both rank a dedicated Perth URL. Areas We Serve is the natural hub and already has the regions, office, appointment steps and FAQs; it becomes the parent for suburb pages later.

**URL.** New route `mortgage-broker-perth`. `areas-we-serve` becomes a 301 alias to it (same pattern as `/blog`). Nav label stays "Areas We Serve" under Connect With Us, footer link updated.

**Title and description.**
- Title: `Mortgage Broker Perth | Local Broker, 40+ Lenders, 5.0 on Google | Mesh Finance`
- Description: `Mesh Finance is a Perth mortgage broker in South Perth with roots in the Hills. First home, refinance, bad credit, investment and debt consolidation across every Perth suburb, 40+ lenders, free first chat.`

**Page order (top to bottom).**
1. Hero: eyebrow "Mortgage broker Perth", H1 "Your Perth mortgage broker, from the Hills to the river and beyond", lead, proof strip (17 years, 500+ loans, 40+ lenders, 5.0 Google), two buttons: Book a free chat, Call.
2. "What we help Perth people with": six tiles to the core services (home loans, first home buyers, refinance, debt consolidation, bad credit, investment), each one line, each linking to the service page.
3. Regions and suburbs (existing three region blocks, kept as is). Suburb names are plain text until suburb pages exist, then they become links.
4. Office and hours: address, map link, "Mon to Fri, and after hours by arrangement", phone, email. Reuses the existing office card.
5. Meet the team: Chanel, Jason, Kerwin with the About page photos and one-line roles, linking to About Us.
6. Reviews: the homepage's live Google review feed, with a link to leave a review.
7. How appointments work (existing three steps).
8. Client stories: three case study cards (first home buyers, after a bank says no, refinance).
9. FAQs: the existing five plus three new ones with FAQ schema: "Do you charge a fee?", "Do you help with bad credit?", "Which Perth suburbs do you cover?".
10. Closing CTA (existing).

**Schema.** LocalBusiness (name, address, phone, hours, areaServed = Perth), FAQPage, BreadcrumbList.

**Internal links in.** Homepage footer "Areas We Serve" link, About page, each service page's Related row gets "Mortgage broker Perth" at the end, Forrestfield article.

**Not in scope.** Suburb pages (next job), a map embed (link to Google Maps only), new photography.

## 2. Article: "RBA holds at 4.85%: what Perth borrowers should check before February"

**Slug.** `rba-december-2026-hold-perth-january-checklist`. Topic "Interest rates". Date 22 December 2026.

**Angle.** The hold is not nothing. It is a six-week window before 9 February to fix the things a rate rise would have exposed. Written for three readers: variable borrowers, anyone with a fixed term ending in 2027, and first home buyers.

**Sections.**
1. What happened on 8 December (short, links to the RBA page).
2. What it does to your repayment: the same table as the RBA page ($500k, $600k, $750k at 6.50%, a 0.25% rise, a 1.00% rise, a 0.25% cut).
3. Check one: your actual rate against your lender's new-customer rate. How to find both, the typical gap, the retention call script.
4. Check two: a fixed term ending in 2027. What the revert rate is, when to start (60 days out), refix or go variable, the break-cost question.
5. Check three: your buffer and your structure. Offset in use, redraw, package fee.
6. First home buyers: why a hold plus falling prices plus the WA settings ($600k/$800k duty, $800k FHOG cap, $850k scheme cap, no income caps) makes January a planning month, not a waiting month. Links to the FHB plan and the home values article.
7. What the banks expect (short, points to the RBA page section).
8. Before 9 February: a five-point checklist starting with "talk to us first".
9. CTA: free home loan review and First Home Buyer Plan. Standard disclaimer.

**Links.** From the RBA page related list, the homepage article strip (automatic, newest first), the refinance page Related row.

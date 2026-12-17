# Investment Property Cost Calculator, spec for approval

Draft 1, 17 December 2026. Nothing is built yet. Read this, change what you like,
and say go.

## Who it is for

A Perth person buying their first investment property. They may own nothing yet,
or they may own a home and want to use its equity for the deposit. They want one
honest answer: what will this cost me each week, and what cash do I need to get in.

Perth only. No growth or equity projections. Cost today, nothing else.

## The one number

Hero: "This property would cost you about $X a week out of pocket."

Shown two ways, side by side:

- Before tax: rent in, everything out, the gap.
- After tax: the same gap once the tax position is counted. Which tax position
  applies depends on what they are buying and when (see Tax below). The label
  under the number says which rule was used, in plain words.

Under the hero: cash needed to settle, gross yield, net yield, and the weekly rent
at which the property would pay for itself.

## Inputs

**About the property**

| Field | Default | Notes |
|---|---|---|
| Purchase price | $650,000 | |
| House or unit | House | Switches running cost defaults and strata |
| Established or new build | Established | Drives the negative gearing rule and the depreciation default |
| Expected weekly rent | $650 | Hint links to the rent yield idea |
| Land value (unimproved) | 45% of price for a house, 15% for a unit | Editable. Hint: "On your rates notice, or search the address on Landgate." Used for land tax only |

**How you are paying for it**

| Field | Default | Notes |
|---|---|---|
| Deposit from | Savings | Or "Equity in my home" |
| Deposit amount | 20% of price | Savings path only |
| My home is worth / I owe | blank | Equity path only. Usable equity = 80% of value minus loan, same rule as the equity calculator. Loan covers price plus costs up to that limit, and the calculator says if there is a shortfall |
| Interest rate | 6.2% | Same default as the other calculators. Hint says investor rates are usually a little higher |
| Repayment type | Interest only | Toggle to principal and interest. Interest only term 5 years, then P&I over the remaining 25 (shown as a note, not a second hero) |
| Loan term | 30 years | |

**Running costs, per year.** All prefilled, all editable, each with a one-line hint
on where the number comes from. A "Reset to typical Perth figures" link puts them back.

| Cost | House | Unit | Where it comes from |
|---|---|---|---|
| Council rates | $1,900 | $1,500 | Typical Perth metro, rates notices vary by council |
| Water service charges | $1,300 | $1,100 | Owner pays the fixed charges, tenant pays usage |
| Landlord insurance | $2,100 | $400 | Canstar WA averages, March 2026 ($2,181 house, $395 unit) |
| Strata levies | $0 | $3,000 | Unit default, editable |
| Property management | 9% of rent | 9% of rent | Perth range is roughly 8.5 to 11% plus GST |
| Letting fee | 2 weeks rent, spread over 2 years | same | Charged each new tenancy |
| Repairs and maintenance | 1% of price per year | 0.5% | Established property. New build defaults lower for the first years |
| Vacancy | 2 weeks a year | same | Comes off the rent |
| Land tax plus MRIT | Calculated | Calculated | WA scale, see below. Can be switched off if they already own other investment land, with a note that it aggregates |

**One-off costs to settle.** Calculated where we can, editable where we cannot.

| Cost | Source |
|---|---|
| Transfer duty | Existing WA duty engine, investor rate, no first home concession |
| LMI | Existing Helia table if the loan is above 80% of value |
| Conveyancing and settlement | $2,000 default |
| Building and pest inspection | $600 default |
| Loan setup and registration fees | $1,000 default |
| Buffer | We suggest 3 months of the shortfall as a cash buffer and show it separately, not in the total |

## Tax

This is the part that needs care, because the rules changed in the May 2026 Budget
and are now law.

What the law says (Treasury explainer and ATO page, checked 17 December 2026):

- From 1 July 2027, losses on an established residential investment property can
  no longer be deducted against wages. They are carried forward and used against
  future rental income or the capital gain when sold.
- Properties held before 7:30pm AEST on 12 May 2026, including ones under
  contract but not settled, keep full negative gearing until sold.
- An established property bought after 12 May 2026 can be negatively geared only
  until 30 June 2027. From 1 July 2027 the losses are carried forward instead.
- New builds keep full negative gearing. A new build means a dwelling on vacant
  land, or a demolition replaced with more dwellings, never sold before, or first
  owned by the builder and not occupied for more than 12 months. A knock-down
  rebuild of one house for one house does not count.

How the calculator handles it. One question, four answers:

1. "I already owned it before 12 May 2026" (for people checking an existing
   property): full negative gearing at their marginal rate.
2. "New build": full negative gearing.
3. "Established, settling before 1 July 2027": negative gearing shown for this
   financial year only, with a second after-tax figure for 1 July 2027 onwards.
   The headline uses the 2027 figure, because that is what they will live with.
4. "Established, settling from 1 July 2027": no deduction against wages. The
   after-tax number equals the before-tax number. We show the loss being carried
   forward, so they understand it is not wasted, just delayed.

Inputs for the tax panel: taxable income (we convert to a marginal rate using the
2026-27 brackets plus Medicare, confirmed at build time), and an annual
depreciation estimate. Depreciation defaults: new build $8,000 a year with a hint
to get a quantity surveyor report; established $1,500 a year (building allowance
only, since plant and equipment cannot be claimed on second-hand property bought
after May 2017; $0 if built before 1987, with a hint).

Every tax figure carries the line "An estimate to show the shape of it, not tax
advice. Your accountant confirms your position."

No capital gains tax anywhere in this calculator.

## WA land tax

Calculated on the land value entered, as the only land they own:

| Taxable land value | Land tax |
|---|---|
| Up to $300,000 | Nil |
| $300,001 to $420,000 | $300 flat |
| $420,001 to $1,000,000 | $300 plus 0.25% of the excess over $420,000 |
| $1,000,001 to $1,800,000 | $1,750 plus 0.9% of the excess over $1,000,000 |
| Above that | Higher bands, included in the engine for completeness |

Plus Metropolitan Region Improvement Tax at 0.14% of the value above $300,000,
because every Perth property is in the metro area. Source: WA Department of
Finance land tax page, last updated 20 May 2026. Figures sit in the dated config
block alongside the stamp duty and LMI tables, so they are one edit to update.

## What they see

Same layout language as the debt consolidation calculator.

1. Hero card: the weekly out-of-pocket figure, before and after tax, with the
   rule used named underneath. Cash to settle as a second tile.
2. "Where the money goes" bar: rent in on one side, each cost as a segment on the
   other. The gap is the hero number. This is the picture first-time investors
   have never seen.
3. Year one table: every line item, annual and weekly, with a note on which are
   deductible.
4. Stress test strip: rate plus 1%, rate plus 2%, 6 weeks empty, rent down $50.
   Each shows the new weekly figure.
5. Repayment switch: interest only vs principal and interest, side by side, with
   the note that P&I builds equity while IO is cheaper week to week.
6. Breathing-space style box: "What the first year really looks like." Letting
   fee, first insurance, land tax arriving as a bill, the cash buffer.
7. Buttons: "Talk it through with Chanel" and "Download my cost summary (PDF)".
   The PDF reuses the Money by Design export: one page, inputs, the year one
   table, the hero figures, the disclaimers, dated.
8. Below the calculator: how it works cards with icons, the costs people forget,
   the tax change explained in plain words, and the usual considerations.

## Copy voice

Conversational, as per the standing rule. Broker first: the "before you buy"
checklist starts with talk to us.

## Where it lives

- Route calc-investment-property, in the calculator hub as "What will an
  investment property cost me?"
- A card on the Investment Home Loans page linking to it.
- A companion article: "What an investment property really costs in Perth,
  including the 2027 tax changes." Written in the voice, links to the calculator,
  the investment loans page and the equity calculator. Aimed at the investment
  loan searches we see in Search Console.
- Sitemap, SEO title and description, prerender, as usual.

## Testing

Engine tests for: duty and LMI reuse, the four tax cases, land tax at each band
edge, the equity path shortfall, IO vs P&I totals, and an independent
month-by-month check of a sample property, as done for the consolidation
calculator.

## Still to confirm with Chanel

1. Default running cost figures above: fine, or replace with the numbers you
   quote clients?
2. The tax question with four answers: keep, or simplify to new build vs
   established with a "settling before July 2027" tick box?
3. Default rate 6.2% for investors, or something higher?
4. Hub tile name and where it sits in the hub order.
5. Article angle: the tax change as the hook, or the running costs as the hook?

## Not in this version

Growth projections, equity projections, capital gains tax, SMSF or trust
ownership, interstate properties, multiple properties, foreign buyer surcharge.

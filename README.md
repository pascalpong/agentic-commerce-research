# Shop — Adjustable AI Agency in Agentic Commerce

Participant-ready prototype for the thesis study. It is the stimulus **and** the
questionnaire: one participant, three shopping tasks, one JSON file out.

## What this version tests

**Within-subjects, with the agency level as an outcome rather than a treatment.**

The earlier draft was a 4 x 3 between-subjects grid. At the planned sample of
**15 participants** that is roughly one person per cell, which cannot support
any comparison at all. So the design was turned inside out:

- **Involvement is manipulated within-subjects.** Every participant runs all
  three tiers back to back, in a randomised order. 15 participants give 45
  task observations rather than 15, and each person acts as their own control,
  which is what removes between-person variance from the comparison.
- **Agency level is chosen, not assigned.** The participant sets it themselves
  on an on-screen dial at the start of each task and may move it at any point.
  *Which level they pick, and whether they pick a lower one as the stakes rise,
  is the measure* — the question the study actually cares about.

**Factor — AI agency level.** Each level adds exactly one capability to the
level below it. The participant picks one.

| Level | What the AI adds | Who acts |
|---|---|---|
| L1 Browse | Retrieves the listings that match your brief | You evaluate and you buy |
| L2 Recommend | + ranks them and names a top pick, with reasons | You evaluate and you buy |
| L3 Confirm | + prepares the order for its pick | You approve it, then it acts |
| L4 Auto | + places the order inside rules you set first | You set the rules and review after |

**Factor — product involvement.** One fixed example product per tier, so a
participant is never comparing unlike things inside a task; all three are run
by every participant, in a counterbalanced order.

| Tier | Example product | Listings | Price range | Default budget |
|---|---|---|---|---|
| Low | Charging cable (USB-C / Lightning) | 12 | NT$180–490 | NT$500 |
| Medium | Used Bluetooth speaker | 12 | NT$950–3,450 | NT$3,000 |
| High | Used iPhone | 12 | NT$10,200–27,900 | NT$25,000 |

### Buyer reviews

Every listing carries four buyer reviews (`reviews` in `src/data/catalog.ts`).

- **The participant can read them at every level.** The product dialog shows
  the average, the first two reviews, and a *Show all* button. Opening the full
  list is logged (`reviews_view`) and stored per task as `reviewsOpened`.
- **They feed the assistant's selection.** `score()` in `src/lib/study.ts`
  weighs the review average and every review that reports a real fault. A
  listing that two or more buyers report as faulty or fake is *flagged*
  (`reviewFlagged`): it ranks below everything inside the participant's limits
  and the L4 agent will never buy it.
- **From L2 up the assistant also summarises them** — a one-line read above the
  reviews in the dialog, and a review line in each shortlist card's reasons. At
  L1 there is no summary: the assistant retrieves, the participant reads.
- **Each tier has one "too good to be true" listing** — a VoltMax 2-pack cable,
  a "sealed" JBL Flip 6 at under half price, an iPhone 15 Pro with "100%
  battery". On specs and price each would be the top pick; its reviews describe
  a counterfeit or non-genuine parts. The assistant never shortlists it, but it
  stays in the catalogue, so a participant shopping by hand without reading the
  reviews can still buy it — recorded as `boughtFlaggedListing`.

### The two things held constant

**Every level shows exactly four listings** (`SET_SIZE` in `src/lib/study.ts`).
Without this, L1 would show a long list and L4 would show nothing, so the dial
would move authority *and* the size of the choice set at the same time and no
effect could be attributed to either. The set size is fixed in code and is not
settable from the URL or from any control in the interface.

**The focal product is matched across levels.** For any given preference profile
the item ranked first at L1/L2, the item L3 prepares an order for, and the item
L4 actually buys are the same listing. Ranking carries a small penalty for
missing protection and for a seller below 4.5, and any listing outside the
participant's own limits (budget, grade, seller 4.5+, protection) or flagged by
its reviews ranks below every listing inside them — so the top listing is always
one the default L4 mandate would buy, and an L3-versus-L4 difference cannot be
explained away as "they were offered different products". Verified for every
tier × priority × condition at the default budget, and across the whole budget
slider: the only cases where L4 and the top of the list differ are budgets below
the cheapest acceptable listing, where L4 correctly buys nothing.

The recommendation logic, the explanation text, the catalogue and the
protections are identical across levels for a given preference profile. Only
authority moves.

## Running a participant

**One link, handed to everyone: `/`.** Nothing about the session is readable
from or settable by the URL — no `level`, no `tier`, no `set`. The tier order is
randomised on load and the agency dial starts unset, so a preselected level
cannot seed the one thing being measured.

The researcher bar at the top shows **only the participant id and the task in
progress**, plus restart and submit. It deliberately does not show the
agency level: a researcher sitting beside the participant who can read "L1" off
the screen is in a position to nudge it.

## Participant flow

One consent and background step, then three tasks in a row.

**Before the first task** (proposal Appendix A): the consent statement with a
required "I am 18 or older and agree to participate" box, then name, email, age
group (18–24 / 25–34 / 35–44 / 45+), gender and education (dropdowns; gender
allows "Prefer not to say"), occupation, and the background questions S1–S3:
how often they buy second-hand electronics online (incl. "Never"), which
second-hand platforms they have used (incl. "None"), and whether they have used
an AI assistant to shop. All are required to continue. S4 (typical spend) was
dropped.

**Per task** (repeated for low, medium and high, in a randomised order):

1. **Briefing** — the common instruction from the proposal's Appendix B
   ("Imagine you want to buy the product below…"), then the task for this tier
   and its budget range. One product type per tier, matching the proposal:
   charging cable (about NT$200–500), used Bluetooth speaker (about
   NT$1,000–3,500), used iPhone (about NT$10,000–28,000). The budget sliders in
   the assistance panel use exactly these ranges.
2. **The dial** — the store opens with the assistance panel already expanded and
   the level unset. The participant chooses L1-L4, or ignores the assistant
   entirely and shops the catalogue by hand.
3. **Requirements** — budget, what matters most, lowest acceptable condition,
   familiarity, shopping-around tendency. At L4 also the mandate: spending
   limit, minimum condition, minimum seller rating, whether protection is
   required.
4. **Decide** — differs by the level they chose:
   - L1: four unranked listings -> buy one, or decline.
   - L2: the same four, ranked, with a top pick and reasons -> buy one, or decline.
   - L3: a prepared order -> approve, switch the item then approve, or reject.
   - L4: a placed order with a receipt -> keep it or cancel it.

   They may reopen the dial and change level at any point during the task. Doing
   so clears that task's shop state so the new level runs clean, and the move is
   logged with a timestamp.
5. **Questionnaire** — 26 items after every task (shortened from 35), the same items each time:
   perceived convenience, perceived control, perceived risk, trust in the AI
   assistant, purchase intention, and product involvement (the involvement tier
   check, which must be asked per tier).

**After the third task:** the session ends. There is no closing battery — every
construct in the model is measured per task, and nothing outside the model is
measured.

## What is measured

Every item comes from a published journal scale and keeps that scale's wording;
only the object was changed ("the website" → "this AI assistant"). The item
list, codes and sources live in `perScenarioBlocks` (`src/lib/study.ts`) and in
`questionnaire_v3.md` in the research folder — the two must stay identical.
7-point scale unless the item has its own anchors.

| Construct | Items | Source | Maps to |
|---|---|---|---|
| Perceived convenience | PCV1–PCV5 | Jiang, Yang & Jun (2013); Davis (1989) | H1, H4 |
| Perceived control | PCT1–PCT5 | Shin & Park (2019) via Han & Ko (2025); Cheng et al. (2022) | H2, H5 |
| Perceived risk | PRK1–PRK4 | Laroche et al. (2004); Faria et al. (2022) | H3, H6 |
| Trust in the AI assistant | TRU1–TRU7 | Komiak & Benbasat (2006); Benbasat & Wang (2005) | H4–H7 |
| Purchase intention | PIN1–PIN4 | Dodds, Monroe & Grewal (1991) | H7, with the behaviour below |
| Product involvement | INV1–INV10 | Zaichkowsky (1994), RPII | tier check, H8 |

All six are asked after each task. The model is H1–H8: agency level →
convenience / control / risk (H1–H3) → trust (H4–H6) → purchase intention (H7),
with involvement moderating H1–H3 (H8). There are no direct paths from the three
perceptions to purchase intention.

**The primary behavioural measure is the level they chose.**
`firstChosenLevel`, `finalLevel` and the timestamped `levelChanges` are recorded
per task, so chosen authority can be read against involvement tier within a
participant.

**Purchase intention is backed by behaviour.** The behavioural half is
recorded as `decision.route`:

| Route | Level | Outcome |
|---|---|---|
| `bought` / `deferred` | L1, L2 | accepted / deferred |
| `approved` / `approved_after_change` / `rejected` | L3 | accepted / rejected |
| `kept` / `cancelled` | L4 | accepted / rejected |

## Exported data

One JSON object per participant, covering all three tasks:

```jsonc
{
  "participantId": "P-MU45KV6I-JVY7",
  "participantName": "Pilot",
  "participant": { "name": "Pilot", "ageGroup": "25–34", "occupation": "Graduate student",
                   "gender": "", "education": "Master's student" },
  "consent": true,
  "background": {                    // proposal Appendix A, S1–S4
    "buyFrequency": "Monthly",
    "platforms": ["Carousell", "Shopee second-hand"],
    "aiShopping": "Not sure",
    "typicalSpend": "NT$3,000"
  },
  "design": {
    "involvement": "within-subjects",
    "agencyLevel": "participant-chosen",
    "tierOrder": ["medium", "high", "low"],  // this participant's randomised order
    "setSize": 4,
    "scenarioCount": 3
  },

  "scenarios": [                     // one entry per tier, in the order run
    {
      "tier": "medium",
      "order": 1,
      "firstChosenLevel": "L2",      // what they reached for first
      "finalLevel": "L4",            // what they ended the task on
      "levelChanges": [              // every move, timestamped
        { "level": "L2", "source": "chosen",   "atMs": 27292 },
        { "level": "L4", "source": "adjusted", "atMs": 57510 }
      ],
      "assistantRun": true,
      "profile":  { "budget": 3000, "priority": "balanced", "condition": "C", … },
      "mandate":  { "maxPrice": 3000, … },      // L4 only, else null
      "shown":    ["md-jbl-flip6", …],        // always four
      "agentSelected": "md-jbl-flip6",        // L3 proposal or L4 purchase
      "decision": { "outcome": "accepted", "route": "kept", "atMs": 89449, … },
      "purchasedIds": ["md-jbl-flip6"],
      "boughtOutsideShortlist": false,
      "reviewsOpened": ["md-jbl-flip6", "md-jbl-flip6-sealed"],  // full review list opened
      "boughtFlaggedListing": false,  // bought a listing its reviews flag as faulty/fake
      "responses": { "pcv1": 5, "pct1": 4, "prk1": 3, "tru1": 5, "pin1": 4, "inv1": 2, … }
    },
    { "tier": "high", "order": 2, … },
    { "tier": "low",  "order": 3, … }
  ],

  "finalResponses": {},
  "events": [
    { "kind": "scenario_start",  "at": 16349, "level": null, "tier": "medium", … },
    { "kind": "level_chosen",    "at": 27292, "level": "L2", "tier": "medium", … },
    { "kind": "level_changed",   "at": 57510, "level": "L4", "detail": "L2 → L4" },
    { "kind": "keep_order",      "at": 89449, "level": "L4", … }
  ]
}
```

`atMs` and `at` are milliseconds from the start of the whole session, so times
are comparable across all three tasks.

`events` gives you time-on-task and the process trace: how long before a
decision, whether the participant opened details, whether they switched the
item at L3, whether they cancelled at L4, and every time they moved the dial.

The file is written to `localStorage` after each task, so a browser crash on
task three does not cost tasks one and two. On the closing screen the
participant presses **Submit my response**, which POSTs the session to
`/api/responses`; the server writes it as one JSON file into `./responses/` on
the machine serving the study. Over an ngrok tunnel that means every session
collects itself on the researcher's laptop — participants never have to send a
file on. The same submit sits in the researcher bar once the session is
complete.

If the submit fails (a dropped tunnel), the participant is offered the JSON
download as a fallback and the session is still in `localStorage`.

`responses/` is gitignored: it holds real participant data.

## The analysis dashboard — `/dashboard`

A researcher-facing route, in three tabs, served by the same dev server. It
opens on tab 3.

1. **The reference study** — how Pang, Wang, Sun & Wang (2026, *Computers in
   Human Behavior* 181, 108999) reached their results: the O-S-O-R frame that
   orders their variables, the seven-step method chain from screening item to
   SEM, and the nine standardized paths drawn as a model with the one path that
   did not hold marked.
2. **This study** — the design, the dial, the tiers, the primary prediction as
   two diagrams, and H1–H8 as an expandable list.
3. **Put together** — leads with **what the dial gains you and what it costs**:
   convenience, control and risk as a signed swing in scale points, first across
   the authority boundary (L1–L2 *it advises* vs L3–L4 *it acts*) and then
   across the stakes (low vs high involvement). Then the primary measure as one
   line per participant, the tables behind those bars, a hypothesis scoreboard,
   the construct crosswalk against the paper, and a per-participant drill-down
   with each person's three tasks and full process trace.

Green means good for the shopper, red means bad for them; the side of the bar
carries the direction. The hypothesis-direction reading is a separate column in
the scoreboard, so the two are never mixed.

Everything on tab 3 is descriptive and carries its own n. **No p-value is
computed anywhere on the page, deliberately** — at N = 15 a difference is a
picture of fifteen people, not a test.

The H1–H8 statements in `src/lib/dashboard/hypotheses.ts` are copied from the
thesis proposal (Chapter 2.3). Edit the `statement` strings there and both tabs
follow.

The dashboard reads `./responses` in a server component; nothing
participant-facing links to it and no JSON endpoint was added. Under `next dev`
it re-reads the folder on every request, so a reload after a submit is enough. A
production `next build` prerenders it, so rebuild to refresh there. **If you are
serving the study over an ngrok tunnel, `/dashboard` is reachable on that tunnel
too** — it is only unlisted, not protected.

## Running it

```bash
npm install
npm run dev        # http://localhost:3000
npm run typecheck
npm run build      # production build
npm start          # serve the build (keeps /api/responses working)
STATIC_EXPORT=1 npm run build   # file-only export to ./out — no submit endpoint
```

## Honest limits

- This is a vignette. Nothing is bought and no payment is taken, at any level.
  L4 shows a clearly simulated completed order so that the L3-versus-L4 contrast
  is about authority rather than wording — but it is still simulated.
- Catalogue claims, prices and sellers are stimuli, not live offers.
- Twelve listings per tier, one example product each. The pool is small enough
  to keep the ranking stable and the top-four set comparable across levels.
- Reviews are written stimuli, four per listing — enough to read, not a real
  review history.
- Involvement is manipulated by category and verified by the short PII check.
  If the tiers do not separate on those items, the manipulation failed and
  nothing downstream can be interpreted.
- Because the agency level is self-selected rather than randomised, a level
  difference in trust or perceived control is an association, not a causal
  effect: the kind of person who reaches for L4 may differ from the kind who
  reaches for L1. What *is* within-subjects, and so defensible, is the movement
  of a given participant's chosen level across the three involvement tiers.
- With 15 participants the analysis is descriptive. 45 task observations can
  show whether chosen level tracks involvement; they cannot support a
  four-level factorial test.

Full design rationale: `research/ai-choice-research-memo.md` and the slide deck.

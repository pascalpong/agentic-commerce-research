# ReChoice — AI Choice and Consumer Control

A participant-ready research prototype for the thesis study described in
`research/ai-choice-research-memo.md`.

## What this version tests

The main experiment isolates one factor: the number of products an AI shopping
assistant initially presents.

| Condition | Initial presentation |
|---|---|
| 1 | One top recommendation (accept, inspect, expand, or defer) |
| 4 | A short, comparable recommendation set |
| 12 | A larger set intended to make comparison more effortful |

Every participant uses the same L2 assistant: it evaluates, ranks, and explains,
but the participant chooses and would complete checkout. The controlled
catalogue contains 14 simulated used wireless-earbud listings in Taiwan. The AI
search pool, initially displayed set, and transaction authority are kept
separate in the interface and exported data.

## Participant flow

1. Read the simulated shopping task.
2. State budget, compatibility, product priorities, acceptable condition,
   familiarity, and alternative-search tendency.
3. Enter a random 1, 4, or 12 option condition (or a condition fixed by URL).
4. Inspect, choose, expand to all eligible products, or defer.
5. Complete concise measures for decision-process satisfaction, effort,
   set insufficiency, confidence, trust, future use, and manipulation checks.
6. Save the session locally and optionally export it as JSON.

All catalogue claims and prices are study stimuli, not live offers. No real
purchase is possible.

## Study controls implemented

- One substitutable product category rather than mixed involvement categories.
- Preferences are collected before assignment.
- The top item and its explanation stay identical across display-size
  conditions for a given preference profile.
- The assistant role and explanation structure stay constant.
- Every condition provides the same deferral and expansion routes.
- Expansion is logged as an outcome; it does not replace randomized assignment.
- Product inspections identify whether the item was initially shown or revealed
  after expansion.
- The initial set always contains exactly 1, 4, or 12 items from the same
  14-product pool.

The four-level adjustable-autonomy framework remains part of the research, but
it is not manipulated in this main experiment. The L3-versus-L4 authority study
should be implemented as a separate extension so display size and purchase
authority are not confounded.

## Run locally

```bash
npm install
npm run dev -- --port 3001
```

Open `http://localhost:3001`.

## Condition and demo links

- Random assignment: `/?set` omitted
- One option: `/?set=1`
- Four options: `/?set=4`
- Twelve options: `/?set=12`
- Research preview controls: add `&researcher=1` (or use
  `/?researcher=1` for random assignment)

The earlier `/low`, `/middle`, and `/high` routes are intentionally retired;
this version uses one controlled product category throughout.

## Data recorded

The event log records elapsed milliseconds, assigned condition, and relevant
details for:

- session start and preference completion;
- first results exposure;
- product inspection;
- expansion to the eligible pool;
- product selection or choice deferral; and
- survey completion.

The completion payload also contains the pretreatment profile, assigned initial
set size, selected product (or deferral), expansion state, survey responses, and
the full event history. Prototype sessions are stored in browser local storage
and can be downloaded from the completion screen or researcher preview bar.

## Important research note

The item wording is draft pilot material. Before fielding the study, retrieve
and verify the original validated instruments, confirm permissions and scoring,
translate into Traditional Chinese with independent review, run cognitive
interviews, and pretest the matched stimulus sets. This prototype demonstrates
the experiment; it does not replace those validation steps.

import { perScenarioBlocks, finalBlocks } from "../study";
/**
 * Tab 2 source data — the hypotheses for THIS study, H1–H8, exactly as they
 * are stated in the thesis proposal (Chapter 2.3, Table 2.2).
 *
 *   H1–H3  agency level → convenience (+), control (−), risk (+)
 *   H4–H6  convenience (+), control (+), risk (−) → trust
 *   H7     trust → purchase intention (+)
 *   H8     product involvement moderates H1–H3
 *
 * There are no direct paths from convenience, control or risk to purchase
 * intention: trust carries all three. Every construct is measured after every
 * task (questionnaire_v3.md), so every link can be read per task.
 *
 * Edit the `statement` strings here and the whole tab follows.
 */

export type HypothesisStatus = "pinned" | "reconstructed";

export type Hypothesis = {
  id: string;
  block: string;
  statement: string;
  from: string;
  to: string;
  direction: "+" | "−" | "±";
  constructs: string[];
  /** Which measures in the export speak to it. */
  measures: string[];
  when: "per task" | "once at the end" | "per task + once";
  status: HypothesisStatus;
  rationale: string;
};

/**
 * The primary measure sits outside H1–H8: it is the behaviour the study was
 * built to observe, not a perception link.
 */
export const primaryPrediction = {
  id: "P",
  label: "Primary measure — the dial itself",
  statement:
    "The agency level a participant chooses falls as product involvement rises: the same person reaches for a lower level on the high-involvement task than on the low-involvement one.",
  why: "This is the one claim the design supports within-subjects. Involvement is manipulated and counterbalanced; the level is freely chosen at every task. Everything else in the study is correlational because the level is self-selected.",
  measures: ["firstChosenLevel", "finalLevel", "levelChanges[]"],
};

export const hypotheses: Hypothesis[] = [
  {
    id: "H1",
    block: "A — Agency level to perceptions",
    statement: "A higher agency level increases perceived convenience.",
    from: "Agency level",
    to: "Perceived convenience",
    direction: "+",
    constructs: ["Agency level", "Convenience"],
    measures: ["finalLevel", "pcv1", "pcv2", "pcv3", "pcv4", "pcv5"],
    when: "per task",
    status: "pinned",
    rationale: "Each step up the dial removes part of the search, evaluation and buying effort (Häubl & Trifts, 2000; Berry et al., 2002).",
  },
  {
    id: "H2",
    block: "A — Agency level to perceptions",
    statement: "A higher agency level decreases perceived control.",
    from: "Agency level",
    to: "Perceived control",
    direction: "−",
    constructs: ["Agency level", "Control"],
    measures: ["finalLevel", "pct1", "pct2", "pct3", "pct4", "pct5"],
    when: "per task",
    status: "pinned",
    rationale: "A higher level means the AI makes more of the decision, which reduces the feeling of authorship (Deci & Ryan, 2000; Puntoni et al., 2021). Also the working check that the dial lands.",
  },
  {
    id: "H3",
    block: "A — Agency level to perceptions",
    statement: "A higher agency level increases perceived risk.",
    from: "Agency level",
    to: "Perceived risk",
    direction: "+",
    constructs: ["Agency level", "Risk"],
    measures: ["finalLevel", "prk1", "prk2", "prk3", "prk4"],
    when: "per task",
    status: "pinned",
    rationale: "An agent that acts without step-by-step approval makes the possible losses more salient (Featherman & Pavlou, 2003).",
  },
  {
    id: "H4",
    block: "B — Perceptions to trust",
    statement: "Perceived convenience has a positive effect on trust in the AI agent.",
    from: "Perceived convenience",
    to: "Trust",
    direction: "+",
    constructs: ["Convenience", "Trust"],
    measures: ["convenience", "tru2, tru4–tru7"],
    when: "per task",
    status: "pinned",
    rationale: "Perceived ease of use increases trust in an online vendor (Gefen et al., 2003): a system that clearly saves effort demonstrates ability.",
  },
  {
    id: "H5",
    block: "B — Perceptions to trust",
    statement: "Perceived control has a positive effect on trust in the AI agent.",
    from: "Perceived control",
    to: "Trust",
    direction: "+",
    constructs: ["Control", "Trust"],
    measures: ["control", "tru2, tru4–tru7"],
    when: "per task",
    status: "pinned",
    rationale: "People trust automation more when they can understand and influence it (Lee & See, 2004; Dietvorst et al., 2018).",
  },
  {
    id: "H6",
    block: "B — Perceptions to trust",
    statement: "Perceived risk has a negative effect on trust in the AI agent.",
    from: "Perceived risk",
    to: "Trust",
    direction: "−",
    constructs: ["Risk", "Trust"],
    measures: ["risk", "tru2, tru4–tru7"],
    when: "per task",
    status: "pinned",
    rationale: "Trust and perceived risk are negatively related in online transactions (Mayer et al., 1995; Pavlou, 2003).",
  },
  {
    id: "H7",
    block: "C — Trust to purchase",
    statement: "Trust in the AI agent has a positive effect on purchase intention.",
    from: "Trust",
    to: "Purchase intention",
    direction: "+",
    constructs: ["Trust", "Purchase intention"],
    measures: ["trust", "pin1", "pin2", "pin3", "pin4", "decision.route (behavioural)"],
    when: "per task",
    status: "pinned",
    rationale: "Trust is one of the strongest predictors of online purchase intention (Gefen et al., 2003; Pavlou, 2003; Komiak & Benbasat, 2006). The accept/reject route is the behavioural check.",
  },
  {
    id: "H8",
    block: "D — What involvement does",
    statement:
      "Product involvement moderates the effects of agency level on perceived convenience, perceived control, and perceived risk.",
    from: "Product involvement",
    to: "Agency level → convenience, control, risk",
    direction: "±",
    constructs: ["Involvement", "Agency level", "Convenience", "Control", "Risk"],
    measures: ["tier", "inv1, inv2, inv5", "finalLevel", "convenience", "control", "risk"],
    when: "per task",
    status: "pinned",
    rationale: "Highly involved consumers want to search and compare carefully (Zaichkowsky, 1985), so losing control and gaining risk should matter more for the smartphone than for the cable.",
  },
];

/** What is measured, when, and which hypothesis it serves — built from the live
    item list in src/lib/study.ts (questionnaire_v3.md). */
const blockMaps: Record<string, string> = {
  convenience: "H1, H4",
  control: "H2, H5",
  risk: "H3, H6",
  trust: "H4, H5, H6, H7",
  intention: "H7, with the behavioural route",
  involvement: "tier check / moderator (H8)",
};
export const measurementPlan = [
  ...perScenarioBlocks.map((b) => ({ block: b, when: "after each task" })),
  ...finalBlocks.map((b) => ({ block: b, when: "once, at the end" })),
].map(({ block, when }) => ({
  construct: block.title,
  items: block.items.map((i) => `${i.key.toUpperCase()}${i.reverse ? " (R)" : ""} — ${i.label}`),
  when,
  maps: blockMaps[block.id] ?? "",
  source: block.source,
}));

export const agencyLevels = [
  { code: "L1", name: "Browse", adds: "Retrieves the listings that match your brief", who: "You evaluate and you buy" },
  { code: "L2", name: "Recommend", adds: "+ ranks them and names a top pick, with reasons", who: "You evaluate and you buy" },
  { code: "L3", name: "Confirm", adds: "+ prepares the order for its pick", who: "You approve it, then it acts" },
  { code: "L4", name: "Auto", adds: "+ places the order inside rules you set first", who: "You set the rules and review after" },
];

export const involvementTiers = [
  { code: "low", name: "Low", category: "Charging cable", price: "NT$180–490" },
  { code: "medium", name: "Medium", category: "Used Bluetooth speaker", price: "NT$950–3,450" },
  { code: "high", name: "High", category: "Used iPhone", price: "NT$10,200–27,900" },
];

export const heldConstant = [
  {
    title: "Four listings at every level",
    body: "SET_SIZE = 4 in src/lib/study.ts. Without it the dial would move authority and the size of the choice set at the same time, and no difference could be attributed to either.",
  },
  {
    title: "The focal product is matched across levels",
    body: "For a given preference profile, the item ranked first at L1/L2, the item L3 prepares an order for and the item L4 buys are the same listing — so an L3-vs-L4 difference cannot be explained as \"they were offered different products\".",
  },
  {
    title: "Reasons render at L2–L4 and never at L1",
    body: "L1 is browse-only. If it explained itself, L1 and L2 would collapse into the same condition.",
  },
  {
    title: "Nothing is readable from the URL",
    body: "No ?level=, ?tier= or ?set=. One link goes to every participant and the dial starts unset, so a preselected level cannot seed the one measure the study exists to observe.",
  },
  {
    title: "Tier order is counterbalanced",
    body: "shuffledTiers() randomises the order per participant, so \"high involvement\" is not confounded with \"the task they were most tired for\".",
  },
];

export const studyLimits = [
  "The agency level is self-selected, not randomised. A level difference in trust or control is an association: the kind of person who reaches for L4 may differ from the kind who reaches for L1. Do not write H1–H8 up as causal effects.",
  "What is within-subjects, and so defensible, is the movement of one participant's chosen level across the three involvement tiers.",
  "Target N = 15 gives 45 task observations. That can show whether chosen level tracks involvement; it cannot support a four-level factorial test. The analysis is descriptive.",
  "It is a vignette. Nothing is bought and no payment is taken at any level, including L4.",
  "If the three tiers do not separate on the per-task involvement items, the manipulation failed and nothing downstream can be interpreted.",
];

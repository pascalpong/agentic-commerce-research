/**
 * Tab 2 source data — the hypotheses for THIS study.
 *
 * ⚠ The repo maps constructs to H-numbers (README "What is measured", and the
 * comments above `ScaleKey` in src/lib/study.ts) but the H1–H9 sentences
 * themselves are not written down anywhere. The set below was reconstructed
 * from that mapping plus the measurement schedule, and each row carries a
 * `status`:
 *
 *   "pinned"        — the construct map fixes this one. Convenience appears
 *                     against H1 and H6, control against H2/H4/H9, risk
 *                     against H3/H5/H8, trust against H4/H5/H7, intention
 *                     against H7. Where a hypothesis names two constructs the
 *                     link is unambiguous.
 *   "reconstructed" — the map names only one construct, so the other end is
 *                     inferred. CONFIRM OR REWRITE THESE THREE.
 *
 * The measurement schedule does real work in the reconstruction: control and
 * risk are asked after every task, so they can carry tier-level claims (H8,
 * H9). Convenience, trust and intention are asked once at the end, so they
 * cannot — which is why H6 has to be a once-measured link rather than a
 * per-tier one.
 *
 * Edit the `statement` strings here and the whole tab follows.
 *
 * `measurementPlan`, `heldConstant` and `studyLimits` are not rendered by the
 * trimmed tab 2 (2026-09-17) — they are kept so those sections can be put back
 * without retyping the item wording.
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
 * The primary measure sits outside H1–H9: it is the behaviour the study was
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
    block: "A — What the chosen level goes with",
    statement:
      "A higher chosen agency level is associated with higher perceived convenience.",
    from: "Chosen agency level",
    to: "Perceived convenience",
    direction: "+",
    constructs: ["Agency level", "Convenience"],
    measures: ["finalLevel", "conv_time", "conv_effort", "conv_easy"],
    when: "per task + once",
    status: "pinned",
    rationale:
      "Convenience is mapped to H1 and H6 and nothing else; H1 is the level-side link. Note the seam: the level is per task but convenience is asked once, so this can only be read against a participant's typical level.",
  },
  {
    id: "H2",
    block: "A — What the chosen level goes with",
    statement:
      "A higher chosen agency level is associated with lower perceived user control.",
    from: "Chosen agency level",
    to: "Perceived user control",
    direction: "−",
    constructs: ["Agency level", "Control"],
    measures: ["finalLevel", "ctrl_decided", "ctrl_influence", "ctrl_change"],
    when: "per task",
    status: "pinned",
    rationale:
      "Control is mapped to H2, H4 and H9. H4 pairs it with trust and H9 is the tier claim, so H2 is the level link. It doubles as a sanity check on the manipulation: if L4 does not feel less controlled than L1, the dial is not doing what it says.",
  },
  {
    id: "H3",
    block: "A — What the chosen level goes with",
    statement:
      "A higher chosen agency level is associated with higher perceived risk.",
    from: "Chosen agency level",
    to: "Perceived risk",
    direction: "+",
    constructs: ["Agency level", "Risk"],
    measures: ["finalLevel", "risk_financial", "risk_performance", "risk_privacy", "risk_hassle"],
    when: "per task",
    status: "pinned",
    rationale:
      "Risk is mapped to H3, H5 and H8; H5 pairs it with trust and H8 is the tier claim, leaving H3 as the level link.",
  },
  {
    id: "H4",
    block: "B — Perception to trust",
    statement:
      "Perceived user control is positively associated with trust in the assistant.",
    from: "Perceived user control",
    to: "Trust",
    direction: "+",
    constructs: ["Control", "Trust"],
    measures: ["ctrl_*", "trust_competence", "trust_benevolence", "trust_integrity"],
    when: "per task + once",
    status: "pinned",
    rationale: "The construct map names both ends: control → H4 and trust → H4.",
  },
  {
    id: "H5",
    block: "B — Perception to trust",
    statement:
      "Perceived risk is negatively associated with trust in the assistant.",
    from: "Perceived risk",
    to: "Trust",
    direction: "−",
    constructs: ["Risk", "Trust"],
    measures: ["risk_*", "trust_competence", "trust_benevolence", "trust_integrity"],
    when: "per task + once",
    status: "pinned",
    rationale: "Both ends are named: risk → H5 and trust → H5.",
  },
  {
    id: "H6",
    block: "B — Perception to trust",
    statement:
      "Perceived convenience is positively associated with trust in the assistant.",
    from: "Perceived convenience",
    to: "Trust",
    direction: "+",
    constructs: ["Convenience", "Trust"],
    measures: ["conv_*", "trust_*"],
    when: "once at the end",
    status: "reconstructed",
    rationale:
      "The map gives convenience H1 and H6 but does not list H6 under trust. Convenience is asked once, so H6 cannot be a per-tier claim; a link to trust (completing the B block alongside H4 and H5) or to purchase intention are the two readings. Confirm which you meant.",
  },
  {
    id: "H7",
    block: "C — Trust to response",
    statement:
      "Trust in the assistant is positively associated with purchase response — both stated intention and the accept/reject behaviour recorded at the end of each task.",
    from: "Trust",
    to: "Purchase response",
    direction: "+",
    constructs: ["Trust", "Purchase intention", "Purchase behaviour"],
    measures: ["trust_*", "pi_similar", "pi_likely", "pi_recommend", "decision.route"],
    when: "once at the end",
    status: "pinned",
    rationale:
      'Both ends are named, and the README qualifies the intention row as "H7 with the behaviour below", so the behavioural route belongs inside H7.',
  },
  {
    id: "H8",
    block: "D — What involvement does",
    statement:
      "Perceived risk rises with the involvement tier, and higher perceived risk is associated with choosing a lower agency level.",
    from: "Involvement tier",
    to: "Perceived risk → chosen level",
    direction: "+",
    constructs: ["Involvement", "Risk", "Agency level"],
    measures: ["tier", "risk_*", "finalLevel"],
    when: "per task",
    status: "reconstructed",
    rationale:
      "Risk's third slot. Risk is one of only two constructs asked after every task, so it is one of only two that can carry a within-subject tier claim — and risk is the natural mechanism for the primary prediction.",
  },
  {
    id: "H9",
    block: "D — What involvement does",
    statement:
      "Perceived user control rises with the involvement tier — participants keep more of the decision for themselves when the category matters more.",
    from: "Involvement tier",
    to: "Perceived user control",
    direction: "+",
    constructs: ["Involvement", "Control"],
    measures: ["tier", "ctrl_*", "finalLevel"],
    when: "per task",
    status: "reconstructed",
    rationale:
      "Control's third slot, and the other per-task construct. Read together with H8 it gives the mechanism the primary prediction needs: stakes raise risk, risk raises the demand for control, and the dial comes down.",
  },
];

/** What is measured, when, and which hypothesis it serves. Straight from the README. */
export const measurementPlan = [
  {
    construct: "Perceived user control",
    items: ["I was the one who decided what was bought.", "I had real influence over the final choice.", "I could have changed the outcome if I wanted to."],
    when: "after each task",
    maps: "H2, H4, H9",
  },
  {
    construct: "Perceived risk",
    items: [
      "I might lose money on this purchase.",
      "The product might not perform as described.",
      "My payment or personal data might not be safe.",
      "Fixing a mistake would take time and trouble.",
    ],
    when: "after each task",
    maps: "H3, H5, H8",
  },
  {
    construct: "Involvement (manipulation check)",
    items: [
      "This kind of product is important to me.",
      "Getting this particular purchase right matters a lot.",
      "I care about which one I end up with.",
      "This kind of product is relevant to my daily life.",
    ],
    when: "after each task",
    maps: "manipulation check — short PII",
  },
  {
    construct: "Perceived convenience",
    items: ["Using this assistant saved me time.", "Using this assistant saved me effort.", "This assistant made the shopping tasks easier."],
    when: "once, at the end",
    maps: "H1, H6",
  },
  {
    construct: "Trust in the agent",
    items: [
      "This assistant is capable of finding products that fit my requirements.",
      "This assistant acts in my interest rather than the seller's.",
      "This assistant is honest about the products it shows me.",
    ],
    when: "once, at the end",
    maps: "H4, H5, H7",
  },
  {
    construct: "Purchase intention",
    items: [
      "I would let this assistant handle a similar purchase.",
      "I would be likely to shop this way again.",
      "I would recommend this assistant to someone else.",
    ],
    when: "once, at the end",
    maps: "H7, with the behavioural route",
  },
  {
    construct: "Agency (manipulation check)",
    items: ["This assistant could buy something without asking me first.", "I approved the specific order before it was placed."],
    when: "once, at the end",
    maps: "manipulation check",
  },
];

export const agencyLevels = [
  { code: "L1", name: "Browse", adds: "Retrieves the listings that match your brief", who: "You evaluate and you buy" },
  { code: "L2", name: "Recommend", adds: "+ ranks them and names a top pick, with reasons", who: "You evaluate and you buy" },
  { code: "L3", name: "Confirm", adds: "+ prepares the order for its pick", who: "You approve it, then it acts" },
  { code: "L4", name: "Auto", adds: "+ places the order inside rules you set first", who: "You set the rules and review after" },
];

export const involvementTiers = [
  { code: "low", name: "Low", category: "Phone charging accessories", price: "NT$250–1,200" },
  { code: "medium", name: "Medium", category: "Used wireless earbuds", price: "NT$1,800–4,000" },
  { code: "high", name: "High", category: "Used phones and laptops", price: "NT$14,000–46,000" },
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
  "The agency level is self-selected, not randomised. A level difference in trust or control is an association: the kind of person who reaches for L4 may differ from the kind who reaches for L1. Do not write H1–H9 up as causal effects.",
  "What is within-subjects, and so defensible, is the movement of one participant's chosen level across the three involvement tiers.",
  "Target N = 15 gives 45 task observations. That can show whether chosen level tracks involvement; it cannot support a four-level factorial test. The analysis is descriptive.",
  "It is a vignette. Nothing is bought and no payment is taken at any level, including L4.",
  "If the three tiers do not separate on the per-task involvement items, the manipulation failed and nothing downstream can be interpreted.",
];

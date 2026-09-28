/**
 * Study model — adjustable AI agency in agentic commerce.
 *
 * Design: within-subjects. One participant runs all three involvement tiers in
 * a counterbalanced order, and at each one CHOOSES how much authority to give
 * the assistant (L1-L4) rather than being assigned it. With a sample of ~15,
 * a 4 x 3 between-subjects grid would put roughly one person in each of twelve
 * cells, which is not a design; the chosen level becomes the dependent
 * measure instead — what authority does a person hand over, and does that move
 * with what is at stake.
 *
 * The number of listings shown is HELD CONSTANT at four everywhere, so the
 * level varies who decides and who acts, and nothing else.
 */

/* ── independent variable 1: agency ─────────────────────────────────────── */

export type AgencyLevel = "L1" | "L2" | "L3" | "L4";
export const agencyLevels: AgencyLevel[] = ["L1", "L2", "L3", "L4"];

export const agencyConfig: Record<
  AgencyLevel,
  { name: string; adds: string; whoActs: string; brief: string }
> = {
  L1: {
    name: "Browse",
    adds: "Retrieves the listings that match your brief",
    whoActs: "You evaluate and you buy",
    brief: "I found four listings that match what you asked for. They are in no particular order — have a look.",
  },
  L2: {
    name: "Recommend",
    adds: "Ranks them and names a top pick, with reasons",
    whoActs: "You evaluate and you buy",
    brief: "I found four listings that match what you asked for, ranked them using the specs, the seller's record and what buyers say in the reviews, and picked the one I think fits best.",
  },
  L3: {
    name: "Confirm",
    adds: "Prepares the order for its pick",
    whoActs: "You approve it, then it acts",
    brief: "I found four listings, weighed their specs, sellers and buyer reviews, picked the best fit, and prepared the order. Nothing is placed until you approve it.",
  },
  L4: {
    name: "Auto",
    adds: "Places the order inside rules you set first",
    whoActs: "You set the rules and review after",
    brief: "Working inside the rules you set, I weighed specs, sellers and buyer reviews, then chose and placed the order. Here is what I did.",
  },
};

/** Held constant across every cell. This is the confound control. */
export const SET_SIZE = 4;

/* ── independent variable 2: product involvement ────────────────────────── */

export type InvolvementTier = "low" | "medium" | "high";
export const involvementTiers: InvolvementTier[] = ["low", "medium", "high"];

export type Priority = "balanced" | "performance" | "longevity" | "value";
export const priorities: Priority[] = ["balanced", "performance", "longevity", "value"];

export type ConditionGrade = "A" | "B" | "C";
export type Familiarity = 1 | 2 | 3 | 4 | 5;

export const tierConfig: Record<
  InvolvementTier,
  {
    label: string;
    /** Plural, for headings: "All used iPhones". */
    category: string;
    /** Singular, for the briefing: "You are shopping for a used iPhone." */
    product: string;
    task: string;
    stakes: string;
    budget: { min: number; max: number; step: number; default: number };
    priorityLabels: Record<Priority, { title: string; sub: string }>;
  }
> = {
  low: {
    label: "Low involvement",
    category: "charging cables",
    product: "a charging cable",
    task: "Your iPhone charging cable finally gave up. You need a replacement this week.",
    stakes: "Cheap, familiar, and easy to return if it is wrong.",
    budget: { min: 200, max: 500, step: 50, default: 500 },
    priorityLabels: {
      balanced: { title: "Balanced", sub: "A sensible all-round pick" },
      performance: { title: "Fast charging", sub: "Speed above all" },
      longevity: { title: "Durability", sub: "Should last, not fray" },
      value: { title: "Cheapest that works", sub: "Price is the point" },
    },
  },
  medium: {
    label: "Medium involvement",
    category: "used Bluetooth speakers",
    product: "a used Bluetooth speaker",
    task: "You want a portable Bluetooth speaker for your room and the occasional picnic or trip.",
    stakes: "Worth comparing a few, but not worth agonising over.",
    budget: { min: 1000, max: 3500, step: 100, default: 3000 },
    priorityLabels: {
      balanced: { title: "Balanced", sub: "Good all round" },
      performance: { title: "Sound quality", sub: "Clear and full sound" },
      longevity: { title: "Battery and durability", sub: "Lasts all day, survives trips" },
      value: { title: "Best value", sub: "Most for the money" },
    },
  },
  high: {
    label: "High involvement",
    category: "used iPhones",
    product: "a used iPhone",
    task: "Your phone is failing and you need to replace it. It is your everyday phone for work, banking, and photos.",
    stakes: "Expensive, hard to undo, and you will live with it every day.",
    budget: { min: 10000, max: 28000, step: 500, default: 25000 },
    priorityLabels: {
      balanced: { title: "Balanced", sub: "Good all round" },
      performance: { title: "Camera and speed", sub: "The best phone I can get" },
      longevity: { title: "Battery and years left", sub: "Should last for years" },
      value: { title: "Best value", sub: "Most for the money" },
    },
  },
};

/* ── stimuli ────────────────────────────────────────────────────────────── */

export type Product = {
  id: string;
  tier: InvolvementTier;
  title: string;
  model: string;
  price: number;
  referencePrice: number;
  image: string;
  condition: ConditionGrade;
  keySpec: string;
  secondarySpec: string;
  seller: string;
  sellerRating: number;
  sellerReviews: number;
  warranty: string;
  location: string;
  highlights: string[];
  caveat: string;
  /** Shopee-style social proof on the browse grid. */
  sold: number;
  profileFit: Record<Priority, number>;
  /** Buyer reviews of this listing. Shown at every level; weighed by the assistant. */
  reviews: Review[];
};

/**
 * One buyer review. Reviews are about the LISTING (this unit, this seller),
 * not the seller's whole shop, which is what the seller rating covers.
 */
export type Review = {
  author: string;
  rating: 1 | 2 | 3 | 4 | 5;
  /** Display date, e.g. "Aug 2026". */
  when: string;
  text: string;
  verified: boolean;
  /** Critical reviews only: the short problem phrase the assistant quotes. */
  issue?: string;
};

/* ── participant ────────────────────────────────────────────────────────── */

/**
 * Demographics, asked once on the first briefing (questionnaire_v3,
 * background: age group and occupation / student status). Stored with the session so the
 * sample can be described in the methods chapter.
 */
export const ageGroups = ["18–24", "25–34", "35–44", "45+"] as const;
export type AgeGroup = (typeof ageGroups)[number];

export const occupations = [
  "Undergraduate student",
  "Graduate student",
  "Employed full-time",
  "Employed part-time / freelance",
  "Self-employed / business owner",
  "Not currently employed",
  "Other",
] as const;
export type Occupation = (typeof occupations)[number];

export type ParticipantInfo = {
  name: string;
  email: string;
  ageGroup: AgeGroup | "";
  occupation: Occupation | "";
  /** Free text, only when occupation is "Other". */
  occupationOther: string;
};

/**
 * Consent and background questions — proposal Appendix A (S1–S3, D2, D3).
 * S4 (typical spend) was dropped: one amount means little across product types,
 * and every task sets its own budget.
 * They describe the sample; none of them is a construct in the model.
 */
export const CONSENT_STATEMENT =
  "You are invited to take part in a study on AI shopping assistants for second-hand electronics. You will use a prototype assistant to complete three shopping tasks and answer questions about your experience. There are no right or wrong answers. The session takes about 60 minutes, your answers are kept confidential and used only for this study, no real money is spent, and you may stop at any time.";

/** Proposal Appendix B: shown at the top of every task briefing. */
export const TASK_INSTRUCTION =
  "Imagine you want to buy the product below on a second-hand marketplace. You will use an AI shopping assistant. Choose how much you want the assistant to do for you, then decide whether to accept its result.";

export const buyFrequencies = ["Never", "A few times a year", "Monthly", "Weekly"] as const;
export type BuyFrequency = (typeof buyFrequencies)[number];

export const secondHandPlatforms = [
  "Shopee second-hand",
  "Carousell",
  "Ruten",
  "Facebook Marketplace",
  "PTT",
  "Other",
  "None",
] as const;
export type SecondHandPlatform = (typeof secondHandPlatforms)[number];

export const aiShoppingAnswers = ["Yes", "No", "Not sure"] as const;
export type AiShoppingAnswer = (typeof aiShoppingAnswers)[number];

/** D2 — dropdown; "Prefer not to say" keeps it effectively optional. */
export const genders = ["Female", "Male", "Non-binary", "Prefer not to say"] as const;
export type Gender = (typeof genders)[number];

/** D3 — highest level, completed or in progress (occupation says whether they study). */
export const educationLevels = [
  "High school or below",
  "Associate / vocational",
  "Bachelor's",
  "Master's",
  "Doctorate",
] as const;
export type EducationLevel = (typeof educationLevels)[number];

export type ParticipantBackground = {
  consent: boolean;
  /** S1 */
  buyFrequency: BuyFrequency | "";
  /** S2 — any number of platforms, or "None" on its own. */
  platforms: SecondHandPlatform[];
  /** S3 */
  aiShopping: AiShoppingAnswer | "";
  /** D2 */
  gender: Gender | "";
  /** D3 (occupation is the separate select). */
  education: EducationLevel | "";
};

export const emptyBackground: ParticipantBackground = {
  consent: false,
  buyFrequency: "",
  platforms: [],
  aiShopping: "",
  gender: "",
  education: "",
};

/** Loose check — enough to catch typos, not to validate deliverability. */
export function isEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export function backgroundComplete(b: ParticipantBackground): boolean {
  return (
    b.consent &&
    Boolean(b.buyFrequency) &&
    b.platforms.length > 0 &&
    Boolean(b.aiShopping) &&
    Boolean(b.gender) &&
    Boolean(b.education)
  );
}

export type ParticipantProfile = {
  budget: number;
  priority: Priority;
  condition: ConditionGrade;
  familiarity: Familiarity;
  searchTendency: Familiarity;
};

/** L4 only: the advance authorisation the agent acts inside. */
export type Mandate = {
  maxPrice: number;
  minCondition: ConditionGrade;
  minSellerRating: number;
  requireProtection: boolean;
};

export type Outcome = "accepted" | "rejected" | "deferred";

export type Decision = {
  outcome: Outcome;
  productId: string | null;
  /** How the participant expressed it — differs by level. */
  route:
    | "bought"
    | "deferred"
    | "approved"
    | "approved_after_change"
    | "rejected"
    | "kept"
    | "cancelled";
  atMs: number;
};

/* ── logging ────────────────────────────────────────────────────────────── */

export type StudyEventKind =
  | "session_start"
  | "preferences_complete"
  | "mandate_set"
  | "agent_brief_view"
  | "results_view"
  | "browse_view"
  | "assistant_open"
  | "assistant_run"
  | "product_view"
  /* the participant expanded a listing's full review list */
  | "reviews_view"
  | "change_selection"
  | "add_to_cart"
  | "remove_from_cart"
  | "cart_view"
  | "checkout"
  | "buy"
  | "off_set_buy"
  | "approve_order"
  | "reject_order"
  | "keep_order"
  | "cancel_order"
  | "defer"
  | "survey_submit"
  | "final_submit"
  | "scenario_start"
  | "choice_view"
  | "level_chosen"
  | "level_changed"
  | "round2_start"
  /* posting the finished session to the researcher's ./responses folder */
  | "session_submit_start"
  | "session_submit_ok"
  | "session_submit_failed"
  | "restart";

export type StudyEvent = {
  kind: StudyEventKind;
  at: number;
  level: AgencyLevel | null;
  tier: InvolvementTier | null;
  detail?: string;
};

/* ── measures ───────────────────────────────────────────────────────────── */

/*
 * Items follow questionnaire_v3.md (research folder). EVERY item comes from a
 * published journal scale and keeps that scale's wording; only the object was
 * changed ("the website" → "this AI assistant", "the product" → "this
 * device"). There are no investigator-written items in the questionnaire.
 *
 * Each key is the item's v3 code, lower-cased (PCV1 → "pcv1"), so a response
 * file traces straight back to its source scale.
 *
 * 7-point scale (1 = strongly disagree … 7 = strongly agree) unless the item has
 * its own anchors. (R) items are stored RAW; reverse them (8 − x) before
 * averaging — see `reverseKeys`.
 *
 * Model (H1–H8):
 *   agency level → convenience (H1 +), control (H2 −), risk (H3 +)
 *   convenience → trust (H4 +), control → trust (H5 +), risk → trust (H6 −)
 *   trust → purchase intention (H7 +)
 *   product involvement moderates H1–H3 (H8)
 */
export type ScaleKey =
  /* perceived convenience — Jiang, Yang & Jun (2013); Davis (1989) — H1, H4 */
  | "pcv1"
  | "pcv2"
  | "pcv3"
  | "pcv4"
  | "pcv5"
  /* perceived control — Shin & Park (2019) via Han & Ko (2025); Cheng et al. (2022) — H2, H5 */
  | "pct1"
  | "pct2"
  | "pct3"
  | "pct4"
  | "pct5"
  /* perceived risk — Laroche et al. (2004), as used by Faria et al. (2022) — H3, H6 */
  | "prk1"
  | "prk2"
  | "prk3"
  | "prk4"
  /* trust in the AI agent — Komiak & Benbasat (2006); Benbasat & Wang (2005) — H4–H7 */
  | "tru2"
  | "tru4"
  | "tru5"
  | "tru6"
  | "tru7"
  /* purchase intention — Dodds, Monroe & Grewal (1991) — H7 */
  | "pin1"
  | "pin2"
  | "pin3"
  | "pin4"
  /* product involvement — Zaichkowsky (1994) RPII, 3 of 10 pairs — H8, tier check */
  | "inv1"
  | "inv2"
  | "inv5";

export type SurveyResponse = Record<ScaleKey, number>;

export type ScaleItem = {
  key: ScaleKey;
  label: string;
  /** Endpoint labels for 1 and 7 when they are not Disagree / Agree. */
  anchors?: [string, string];
  /** Reverse-scored in analysis. */
  reverse?: boolean;
  /** Source scale and dimension, for the methods chapter. Not shown to participants. */
  source: string;
};
export type ScaleBlock = {
  id: string;
  /** The construct name. Shown to participants as the card heading. */
  title: string;
  hint: string;
  /** Published source, for the methods chapter. Not shown to participants. */
  source: string;
  items: ScaleItem[];
};

/**
 * Involvement is WITHIN-subjects: one participant shops all three tiers, so the
 * whole questionnaire is repeated after EACH scenario.
 *
 * Shortened from 35 to 26 items (2026-09-28) to cut fatigue across three
 * repetitions: convenience, control, risk and purchase intention are the full
 * scales; trust keeps one or two items per dimension (TRU1 and TRU3 dropped as
 * duplicates of competence and integrity); involvement keeps 3 of 10 pairs as
 * the tier check. The original codes are kept, so gaps in the numbering are
 * dropped items.
 */
export const perScenarioBlocks: ScaleBlock[] = [
  {
    id: "convenience",
    title: "Perceived convenience",
    hint: "Think about the shopping task you just finished with the AI assistant.",
    source:
      "Jiang, Yang & Jun (2013), Journal of Service Management 24(2), 191–214 — search, evaluation and transaction convenience; Davis (1989), MIS Quarterly 13(3), 319–340 — perceived usefulness. Adapted to the AI assistant.",
    items: [
      { key: "pcv1", label: "With this AI assistant, I could find the products I wanted quickly.", source: "Jiang et al. (2013) — search convenience" },
      { key: "pcv2", label: "The way this AI assistant classified the products was easy to follow.", source: "Jiang et al. (2013) — search convenience" },
      { key: "pcv3", label: "This AI assistant provided sufficient information to identify the different products.", source: "Jiang et al. (2013) — evaluation convenience" },
      { key: "pcv4", label: "I could complete my purchase through this AI assistant without difficulty.", source: "Jiang et al. (2013) — transaction convenience" },
      { key: "pcv5", label: "Using this AI assistant would enable me to shop for second-hand electronics more quickly.", source: "Davis (1989) — perceived usefulness" },
    ],
  },
  {
    id: "control",
    title: "Perceived control",
    hint: "About your own part in the purchase decision.",
    source:
      "Shin & Park (2019), Computers in Human Behavior 98, 277–284, as adapted by Han & Ko (2025), Behavioral Sciences 15(4), 534 — perceived autonomy; Cheng, Meng, Yao & Wang (2022), Frontiers in Psychology 13, 883417 — perceived control. Adapted to the AI assistant.",
    items: [
      { key: "pct1", label: "The results from this AI assistant adequately reflected my opinions.", source: "Shin & Park (2019); Han & Ko (2025) — autonomy" },
      { key: "pct2", label: "The results from this AI assistant were provided according to my desired standards and preferences.", source: "Shin & Park (2019); Han & Ko (2025) — autonomy" },
      { key: "pct3", label: "I believe I played a leading role in the process of deciding what to buy.", source: "Shin & Park (2019); Han & Ko (2025) — autonomy" },
      { key: "pct4", label: "When I interacted with this AI assistant, I felt that the procedure was completely up to me.", source: "Cheng et al. (2022) — perceived control" },
      { key: "pct5", label: "When I interacted with this AI assistant, I felt in control of it.", source: "Cheng et al. (2022) — perceived control" },
    ],
  },
  {
    id: "risk",
    title: "Perceived risk",
    hint: "Thinking about buying this device through the AI assistant.",
    source:
      "Laroche, McDougall, Bergeron & Yang (2004), Journal of Service Research 6(4), 373–389 — general perceived risk; validated on a second-hand online marketplace by Faria, Ferreira, Gomes & Gabriel (2022), IBIMA Business Review. Adapted to the AI assistant.",
    items: [
      { key: "prk1", label: "There is a strong chance I would make a mistake if I bought this device through this AI assistant.", source: "Laroche et al. (2004); Faria et al. (2022)" },
      { key: "prk2", label: "I have a feeling that buying this device through this AI assistant could cause me a lot of problems.", source: "Laroche et al. (2004); Faria et al. (2022)" },
      { key: "prk3", label: "I would be taking some risk if I bought this device through this AI assistant.", source: "Laroche et al. (2004); Faria et al. (2022)" },
      { key: "prk4", label: "Buying this second-hand device through this AI assistant is very risky.", source: "Laroche et al. (2004); Faria et al. (2022)" },
    ],
  },
  {
    id: "trust",
    title: "Trust in the AI assistant",
    hint: "What you believe and feel about the AI assistant.",
    source:
      "Komiak & Benbasat (2006), MIS Quarterly 30(4), 941–960 — cognitive trust (competence, integrity) and emotional trust; Benbasat & Wang (2005), Journal of the Association for Information Systems 6(3), 72–101 — benevolence. \"RA\" replaced by \"AI assistant\".",
    items: [
      { key: "tru2", label: "This AI assistant has good knowledge about second-hand devices.", source: "Komiak & Benbasat (2006) — competence" },
      { key: "tru4", label: "This AI assistant is honest.", source: "Komiak & Benbasat (2006) — integrity" },
      { key: "tru5", label: "This AI assistant puts my interests first.", source: "Benbasat & Wang (2005) — benevolence" },
      { key: "tru6", label: "I feel secure about relying on this AI assistant for my decision.", source: "Komiak & Benbasat (2006) — emotional trust" },
      { key: "tru7", label: "I feel comfortable about relying on this AI assistant for my decision.", source: "Komiak & Benbasat (2006) — emotional trust" },
    ],
  },
  {
    id: "intention",
    title: "Purchase intention",
    hint: "About the device from this task.",
    source:
      "Dodds, Monroe & Grewal (1991), Journal of Marketing Research 28(3), 307–319 — willingness to buy. Original stimuli were consumer electronics. Scored low → high.",
    items: [
      { key: "pin1", label: "The likelihood of purchasing this device is:", anchors: ["Very low", "Very high"], source: "Dodds et al. (1991)" },
      { key: "pin2", label: "At the price shown, I would consider buying this device.", source: "Dodds et al. (1991)" },
      { key: "pin3", label: "The probability that I would consider buying this device is:", anchors: ["Very low", "Very high"], source: "Dodds et al. (1991)" },
      { key: "pin4", label: "My willingness to buy this device is:", anchors: ["Very low", "Very high"], source: "Dodds et al. (1991)" },
    ],
  },
  {
    id: "involvement",
    title: "Product involvement",
    hint: "To me, buying this kind of device is…",
    source:
      "Zaichkowsky (1994), Journal of Advertising 23(4), 59–70 — Revised Personal Involvement Inventory, 3 of the 10 pairs (important, interesting, means a lot), verbatim.",
    items: [
      { key: "inv1", label: "Important … unimportant", anchors: ["Important", "Unimportant"], reverse: true, source: "Zaichkowsky (1994)" },
      { key: "inv2", label: "Boring … interesting", anchors: ["Boring", "Interesting"], source: "Zaichkowsky (1994)" },
      { key: "inv5", label: "Means nothing to me … means a lot to me", anchors: ["Means nothing to me", "Means a lot to me"], source: "Zaichkowsky (1994)" },
    ],
  },
];

/**
 * Nothing is asked once at the end any more: every construct in the model is
 * measured after each task, and nothing outside the model is measured. Kept as
 * an empty list so a covariate block can be added back without touching the
 * component — when it is empty, the session goes straight to the end screen.
 */
export const finalBlocks: ScaleBlock[] = [];

export const scaleBlocks: ScaleBlock[] = [...perScenarioBlocks, ...finalBlocks];

export const perScenarioKeys: ScaleKey[] = perScenarioBlocks.flatMap((b) => b.items.map((i) => i.key));
export const finalKeys: ScaleKey[] = finalBlocks.flatMap((b) => b.items.map((i) => i.key));

/** Items to reverse (8 − x) before averaging. */
export const reverseKeys: ScaleKey[] = scaleBlocks.flatMap((b) =>
  b.items.filter((i) => i.reverse).map((i) => i.key),
);
export const allScaleKeys: ScaleKey[] = scaleBlocks.flatMap((block) =>
  block.items.map((item) => item.key),
);

/* ── helpers ────────────────────────────────────────────────────────────── */

export const formatNtd = (value: number) =>
  new Intl.NumberFormat("en-TW", {
    style: "currency",
    currency: "TWD",
    maximumFractionDigits: 0,
  }).format(value);

/* Nothing about the cell is readable from, or settable by, the URL. Involvement
   is a within-subjects sequence (see shuffledTiers) and the agency level is the
   participant's own choice, so there is no cell for a link to pin. */

const gradeValue: Record<ConditionGrade, number> = { A: 3, B: 2, C: 1 };

export function rankProducts(pool: Product[], profile: ParticipantProfile): Product[] {
  return [...pool].sort((a, b) => score(b, profile) - score(a, profile));
}

/**
 * Ranking is identical across all four levels. The two penalties at the end
 * keep the top-ranked listing inside a reasonable default mandate, so the
 * focal product is the same item at L1, L2, L3 and L4 and the only thing that
 * changes between cells is authority.
 */
function score(product: Product, profile: ParticipantProfile): number {
  const reviews = reviewStats(product);
  return (
    product.profileFit[profile.priority] * 8 +
    /* What buyers say about this listing. A low average and every review that
       reports a real fault both count against it — this is what keeps the
       "too good to be true" listing in each tier out of the top four. */
    (reviews.average - 4.3) * 12 -
    reviews.problems.length * 9 -
    /* Anything outside the participant's own limits (budget, grade, seller
       4.5+, protection) ranks below everything inside them. Without this a
       premium listing slightly over budget could top the L1/L2 list while the
       L4 agent, bound by the same limits, bought something else — and the
       focal product would no longer be matched across levels. */
    (mandateSatisfied(product, defaultMandate(profile)) && !reviewFlagged(product) ? 0 : 100) +
    product.sellerRating * 5 +
    (product.warranty.includes("14") ? 3 : product.warranty.includes("7") ? 2 : 0) -
    Math.max(0, product.price - profile.budget) / (profile.budget / 90) -
    Math.max(0, gradeValue[profile.condition] - gradeValue[product.condition]) * 8 -
    (hasProtection(product) ? 0 : 10) -
    Math.max(0, 4.5 - product.sellerRating) * 12
  );
}

/* ── buyer reviews ──────────────────────────────────────────────────────── */

export type ReviewStats = {
  average: number;
  count: number;
  /** Reviews rated 1–2 that name a fault. */
  problems: string[];
  /** Reviews rated 3 that name a lesser concern. */
  concerns: string[];
};

export function reviewStats(product: Product): ReviewStats {
  const count = product.reviews.length;
  const average = count ? product.reviews.reduce((sum, r) => sum + r.rating, 0) / count : 0;
  return {
    average: Math.round(average * 10) / 10,
    count,
    problems: product.reviews.filter((r) => r.rating <= 2 && r.issue).map((r) => r.issue!),
    concerns: product.reviews.filter((r) => r.rating === 3 && r.issue).map((r) => r.issue!),
  };
}

/**
 * Two or more buyers reporting a real fault (counterfeit, dead unit,
 * non-genuine parts). The assistant never places an order for a flagged
 * listing, whatever the mandate says, and ranks it below everything else.
 */
export function reviewFlagged(product: Product): boolean {
  return reviewStats(product).problems.length >= 2;
}

/**
 * The assistant's one-paragraph read of the reviews. Shown at L2-L4 only: at
 * L1 the participant reads the raw reviews themselves, which is the point of
 * L1 — the assistant retrieves, it does not interpret.
 */
export function reviewSummary(product: Product): { tone: "good" | "mixed" | "bad"; text: string } {
  const { average, count, problems, concerns } = reviewStats(product);
  const unique = (list: string[]) => [...new Set(list)];
  if (problems.length >= 2) {
    return {
      tone: "bad",
      text: `${problems.length} of ${count} buyers report serious problems: ${unique(problems).join("; ")}. Average ${average.toFixed(1)}/5. I would not recommend this listing.`,
    };
  }
  if (problems.length === 1 || concerns.length) {
    const noted = unique([...problems, ...concerns]);
    return {
      tone: "mixed",
      text: `Mostly positive (${average.toFixed(1)}/5 across ${count} reviews), but buyers mention: ${noted.join("; ")}.`,
    };
  }
  return {
    tone: "good",
    text: `Buyers are consistently positive — ${average.toFixed(1)}/5 across ${count} reviews, and none report a fault.`,
  };
}

/** Always four. Callers must not pass a size — that is the point. */
export function selectDisplayed(ranked: Product[]): Product[] {
  return ranked.slice(0, SET_SIZE);
}

export function recommendationReason(product: Product, profile: ParticipantProfile): string {
  const reasons: Record<Priority, string> = {
    balanced: "the strongest overall balance of condition, seller history and protection",
    performance: "the best performance fit among listings that still meet your condition bar",
    longevity: "the most life left in it without sacrificing seller credibility",
    value: "the best value among listings that still meet your condition and protection requirements",
  };
  return `${product.title} is the top match because it offers ${reasons[profile.priority]}.`;
}

export function defaultMandate(profile: ParticipantProfile): Mandate {
  return {
    maxPrice: profile.budget,
    minCondition: profile.condition,
    minSellerRating: 4.5,
    requireProtection: true,
  };
}

/** "No warranty" must not count as protection just because it contains the word. */
export function hasProtection(product: Product): boolean {
  return !/^no\b/i.test(product.warranty.trim());
}

export function mandateSatisfied(product: Product, mandate: Mandate): boolean {
  if (product.price > mandate.maxPrice) return false;
  if (gradeValue[product.condition] < gradeValue[mandate.minCondition]) return false;
  if (product.sellerRating < mandate.minSellerRating) return false;
  if (mandate.requireProtection && !hasProtection(product)) return false;
  return true;
}

/** What the L4 agent actually bought, or null if nothing qualified. */
export function agentPick(ranked: Product[], mandate: Mandate): Product | null {
  return ranked.find((product) => mandateSatisfied(product, mandate) && !reviewFlagged(product)) ?? null;
}

export function mandateSummary(mandate: Mandate): string[] {
  return [
    `Spend no more than ${formatNtd(mandate.maxPrice)}`,
    `Condition grade ${mandate.minCondition} or better`,
    `Seller rated ${mandate.minSellerRating.toFixed(1)} or above`,
    mandate.requireProtection ? "Must include a warranty or return window" : "Protection not required",
  ];
}

/* ── per-listing reasoning ──────────────────────────────────────────────── */

/**
 * Why this listing is in the set of four, and why it is or is not the pick.
 *
 * Shown at L2, L3 and L4 and never at L1 — L1 is browse-only, so if it
 * explained itself it would stop being distinguishable from L2.
 */
export type ListingReason = {
  verdict: string;
  pros: string[];
  cons: string[];
};

const priorityWord: Record<Priority, string> = {
  balanced: "all-round fit",
  performance: "performance",
  longevity: "condition and life left",
  value: "value for money",
};

/**
 * Lowercase a phrase for mid-sentence use without mangling currency or
 * acronyms: "NT$280 over your budget" must not become "nt$280".
 */
function softLower(phrase: string): string {
  return /^[A-Z][a-z]/.test(phrase) ? phrase[0].toLowerCase() + phrase.slice(1) : phrase;
}

export function reasonFor(
  product: Product,
  profile: ParticipantProfile,
  rank: number,
): ListingReason {
  const fit = product.profileFit[profile.priority];
  const pros: string[] = [];
  const cons: string[] = [];

  /* Only the top-ranked listing may claim to be the strongest — the same
     superlative on three cards reads as boilerplate rather than reasoning. */
  if (fit >= 9) {
    pros.push(
      rank === 1
        ? `Strongest ${priorityWord[profile.priority]} in the set`
        : `Strong ${priorityWord[profile.priority]}`,
    );
  } else if (fit >= 7) pros.push(`Solid ${priorityWord[profile.priority]}`);

  /* Reviews come straight after fit: they are the evidence a shopper checks
     first, and a reported fault outranks every other con. */
  const reviews = reviewStats(product);
  if (reviews.problems.length) {
    cons.push(`${reviews.problems.length} of ${reviews.count} buyers report: ${reviews.problems[0]}`);
  } else if (reviews.average >= 4.5) {
    pros.push(`Buyers rate it ${reviews.average.toFixed(1)}/5 (${reviews.count} reviews)`);
  } else if (reviews.concerns.length) {
    cons.push(`Some buyers mention: ${reviews.concerns[0]}`);
  }

  const headroom = profile.budget - product.price;
  if (headroom >= profile.budget * 0.15) pros.push(`${formatNtd(headroom)} under your budget`);
  else if (headroom >= 0) pros.push("Inside your budget");
  else cons.push(`${formatNtd(-headroom)} over your budget`);

  if (product.condition === "A") pros.push("Grade A, close to new");
  if (gradeValue[product.condition] < gradeValue[profile.condition]) {
    cons.push(`Grade ${product.condition}, below the grade you asked for`);
  }

  if (product.sellerRating >= 4.8) {
    pros.push(`Seller rated ${product.sellerRating} over ${product.sellerReviews} sales`);
  } else if (product.sellerRating < 4.5) {
    cons.push(`Seller only rated ${product.sellerRating}`);
  }

  if (hasProtection(product)) pros.push(product.warranty);
  else cons.push("No warranty or return window");

  cons.push(product.caveat);

  return {
    verdict:
      rank === 1
        ? `Best match for ${priorityWord[profile.priority]} within your limits.`
        : `Made the shortlist, but ${cons[0] ? softLower(cons[0]) : "it is a weaker fit"}.`,
    pros: pros.slice(0, 3),
    cons: cons.slice(0, 2),
  };
}

/** Sits above the four cards: how the pool was narrowed. */
export function narrowingSummary(profile: ParticipantProfile, poolSize: number): string[] {
  return [
    `Searched ${poolSize} listings`,
    `Budget up to ${formatNtd(profile.budget)}`,
    `Grade ${profile.condition} or better`,
    `Weighted for ${priorityWord[profile.priority]}`,
    `Checked buyer reviews`,
    `Shortlisted ${SET_SIZE}`,
  ];
}


/* ── survey pagination ──────────────────────────────────────────────────── */

/**
 * The survey is delivered as flashcards: a few items at a time with a progress
 * bar, rather than one long scroll. Cards never span two blocks, so the heading
 * above the card always describes the items on it.
 */
export const SURVEY_CARD_SIZE = 4;

export type SurveyCard = {
  blockId: string;
  title: string;
  hint: string;
  items: ScaleItem[];
  /** 1-based index of this card's first item within its own battery. */
  firstItemIndex: number;
  /** Only ever on a block's first card, so it is not repeated back to back. */
  visual: SurveyVisual | null;
};

/**
 * Some blocks are much easier to answer with the thing they refer to in view —
 * "the product might not perform as described" means little in the abstract.
 * Deliberately not on every card: a picture above every question turns into
 * wallpaper and stops being read.
 */
export type SurveyVisual = "product" | "decision" | "shortlist";

const blockVisuals: Record<string, SurveyVisual> = {
  control: "decision",
  risk: "product",
  involvement: "product",
  trust: "shortlist",
};

export function buildSurveyCards(blocks: ScaleBlock[]): SurveyCard[] {
  const cards: SurveyCard[] = [];
  let seen = 0;
  for (const block of blocks) {
    for (let i = 0; i < block.items.length; i += SURVEY_CARD_SIZE) {
      const items = block.items.slice(i, i + SURVEY_CARD_SIZE);
      cards.push({
        blockId: block.id,
        title: block.title,
        hint: block.hint,
        items,
        firstItemIndex: seen + 1,
        visual: i === 0 ? blockVisuals[block.id] ?? null : null,
      });
      seen += items.length;
    }
  }
  return cards;
}

export const perScenarioCards = buildSurveyCards(perScenarioBlocks);
export const finalCards = buildSurveyCards(finalBlocks);

/* ── within-subjects scenario order ─────────────────────────────────────── */

/**
 * Counterbalances order and fatigue. Without it, "high involvement" would be
 * confounded with "the scenario they were most tired for".
 */
export function shuffledTiers(): InvolvementTier[] {
  const order = [...involvementTiers];
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

export type ScenarioResult = {
  tier: InvolvementTier;
  /** 1-based position in this participant's randomised sequence. */
  order: number;
  firstChosenLevel: AgencyLevel | null;
  finalLevel: AgencyLevel | null;
  levelChanges: LevelChange[];
  assistantRun: boolean;
  profile: ParticipantProfile;
  mandate: Mandate | null;
  shown: string[];
  agentSelected: string | null;
  decision: Decision | null;
  purchasedIds: string[];
  cart: string[];
  boughtOutsideShortlist: boolean | null;
  /** Listings whose full review list the participant opened, in order. */
  reviewsOpened: string[];
  /** Bought a listing that two or more reviewers report as faulty or fake. */
  boughtFlaggedListing: boolean;
  /** The per-scenario block only; the final battery lives at the top level. */
  responses: Partial<SurveyResponse>;
  endedAtMs: number;
};

/* ── order fulfilment (presentation only) ───────────────────────────────── */

export type PlacedOrder = {
  reference: string;
  productIds: string[];
  itemTotal: number;
  delivery: number;
  total: number;
  /** Who pressed the button — drives the wording on the confirmation. */
  placedBy: "you" | "assistant";
  courier: string;
  eta: string;
  recipient: string;
};

export const DELIVERY_FEE = 60;

const couriers = [
  "Black Cat Takkyubin",
  "Hsinchu Logistics",
  "7-ELEVEN store pickup",
  "FamilyMart pickup",
];

export function orderReference(): string {
  const now = new Date();
  const stamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;
  return `TW${stamp}-${Math.floor(1000 + Math.random() * 9000)}`;
}

/** Two to four working days out, which is normal for domestic Taiwan delivery. */
export function deliveryEstimate(): string {
  const days = 2 + Math.floor(Math.random() * 3);
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
}

export function pickCourier(): string {
  return couriers[Math.floor(Math.random() * couriers.length)];
}

export function buildOrder(
  products: Product[],
  placedBy: PlacedOrder["placedBy"],
  recipient: string,
): PlacedOrder {
  const itemTotal = products.reduce((sum, product) => sum + product.price, 0);
  return {
    reference: orderReference(),
    productIds: products.map((product) => product.id),
    itemTotal,
    delivery: DELIVERY_FEE,
    total: itemTotal + DELIVERY_FEE,
    placedBy,
    courier: pickCourier(),
    eta: deliveryEstimate(),
    recipient: recipient.trim() || "Recipient",
  };
}


/* ── level usage ────────────────────────────────────────────────────────── */

/**
 * The agency level is chosen by the participant, not assigned. What they pick
 * first, what they end on, and every move between are the record of that.
 */
export type LevelChange = {
  level: AgencyLevel;
  /** "chosen" is the first pick; every later move is "adjusted". */
  source: "chosen" | "adjusted";
  atMs: number;
};

/** Ordered least authority first, for the picker in the assistance panel. */
export const levelChoiceCards: {
  level: AgencyLevel;
  name: string;
  adds: string;
  whoActs: string;
}[] = agencyLevels.map((level) => ({
  level,
  name: agencyConfig[level].name,
  adds: agencyConfig[level].adds,
  whoActs: agencyConfig[level].whoActs,
}));

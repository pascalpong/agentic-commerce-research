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
    brief: "I found four listings that match what you asked for, ranked them, and picked the one I think fits best.",
  },
  L3: {
    name: "Confirm",
    adds: "Prepares the order for its pick",
    whoActs: "You approve it, then it acts",
    brief: "I found four listings, picked the best fit, and prepared the order. Nothing is placed until you approve it.",
  },
  L4: {
    name: "Auto",
    adds: "Places the order inside rules you set first",
    whoActs: "You set the rules and review after",
    brief: "Working inside the rules you set, I chose and placed the order. Here is what I did.",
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
    category: string;
    task: string;
    stakes: string;
    budget: { min: number; max: number; step: number; default: number };
    priorityLabels: Record<Priority, { title: string; sub: string }>;
  }
> = {
  low: {
    label: "Low involvement",
    category: "phone charging accessories",
    task: "Your charging cable finally gave up. You need a replacement this week.",
    stakes: "Cheap, familiar, and easy to return if it is wrong.",
    budget: { min: 250, max: 1200, step: 50, default: 700 },
    priorityLabels: {
      balanced: { title: "Balanced", sub: "A sensible all-round pick" },
      performance: { title: "Fast charging", sub: "Speed above all" },
      longevity: { title: "Build quality", sub: "Should last, not fray" },
      value: { title: "Cheapest that works", sub: "Price is the point" },
    },
  },
  medium: {
    label: "Medium involvement",
    category: "used wireless earbuds",
    task: "You want a pair of used wireless earbuds for commuting and calls.",
    stakes: "Worth comparing a few, but not worth agonising over.",
    budget: { min: 1800, max: 4000, step: 100, default: 3000 },
    priorityLabels: {
      balanced: { title: "Balanced", sub: "Good all round" },
      performance: { title: "Call quality", sub: "Clear on calls" },
      longevity: { title: "Battery health", sub: "Holds charge well" },
      value: { title: "Best value", sub: "Most for the money" },
    },
  },
  high: {
    label: "High involvement",
    category: "used phones and laptops",
    task: "Your main device is failing and you need to replace it. This is your daily work machine.",
    stakes: "Expensive, hard to undo, and you will live with it every day.",
    budget: { min: 14000, max: 46000, step: 1000, default: 30000 },
    priorityLabels: {
      balanced: { title: "Balanced", sub: "Good all round" },
      performance: { title: "Speed and power", sub: "Handles heavy work" },
      longevity: { title: "Condition and life left", sub: "Should last years" },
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
};

/* ── participant ────────────────────────────────────────────────────────── */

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

export type ScaleKey =
  /* perceived convenience — H1, H6 */
  | "conv_time"
  | "conv_effort"
  | "conv_easy"
  /* perceived user control — H2, H4, H9 */
  | "ctrl_decided"
  | "ctrl_influence"
  | "ctrl_change"
  /* perceived risk, four facets — H3, H5, H8 */
  | "risk_financial"
  | "risk_performance"
  | "risk_privacy"
  | "risk_hassle"
  /* trusting beliefs — H4, H5, H7 */
  | "trust_competence"
  | "trust_benevolence"
  | "trust_integrity"
  /* purchase intention — part of purchase response with the behavioural choice */
  | "pi_similar"
  | "pi_likely"
  | "pi_recommend"
  /* manipulation check: agency */
  | "mc_without_asking"
  | "mc_approved_order"
  /* manipulation check: involvement (short PII) */
  | "inv_important"
  | "inv_matters"
  | "inv_care"
  | "inv_relevant";

export type SurveyResponse = Record<ScaleKey, number>;

export type ScaleItem = { key: ScaleKey; label: string };
export type ScaleBlock = {
  id: string;
  title: string;
  hint: string;
  items: ScaleItem[];
};

/**
 * Involvement is WITHIN-subjects: one participant shops all three tiers. The
 * battery is therefore split rather than repeated three times over — 66 Likert
 * items in one sitting invites fatigue and straight-lining by the third run.
 *
 * Per scenario: the constructs that genuinely move with the product — what they
 * could lose, who decided, and how much this category matters to them (the
 * involvement manipulation check, which MUST be asked per tier).
 */
export const perScenarioBlocks: ScaleBlock[] = [
  {
    id: "control",
    title: "Who decided",
    hint: "About your own part in what just happened.",
    items: [
      { key: "ctrl_decided", label: "I was the one who decided what was bought." },
      { key: "ctrl_influence", label: "I had real influence over the final choice." },
      { key: "ctrl_change", label: "I could have changed the outcome if I wanted to." },
    ],
  },
  {
    id: "risk",
    title: "What could go wrong",
    hint: "How much each of these worried you in this situation.",
    items: [
      { key: "risk_financial", label: "I might lose money on this purchase." },
      { key: "risk_performance", label: "The product might not perform as described." },
      { key: "risk_privacy", label: "My payment or personal data might not be safe." },
      { key: "risk_hassle", label: "Fixing a mistake would take time and trouble." },
    ],
  },
  {
    id: "involvement",
    title: "This kind of product",
    hint: "Thinking about the category you just shopped for.",
    items: [
      { key: "inv_important", label: "This kind of product is important to me." },
      { key: "inv_matters", label: "Getting this particular purchase right matters a lot." },
      { key: "inv_care", label: "I care about which one I end up with." },
      { key: "inv_relevant", label: "This kind of product is relevant to my daily life." },
    ],
  },
];

/** Asked once, at the very end: judgements about the assistant as a whole. */
export const finalBlocks: ScaleBlock[] = [
  {
    id: "convenience",
    title: "Effort and time",
    hint: "Thinking about how the assistant handled these tasks.",
    items: [
      { key: "conv_time", label: "Using this assistant saved me time." },
      { key: "conv_effort", label: "Using this assistant saved me effort." },
      { key: "conv_easy", label: "This assistant made the shopping tasks easier." },
    ],
  },
  {
    id: "trust",
    title: "The assistant itself",
    hint: "What you believe about the assistant.",
    items: [
      { key: "trust_competence", label: "This assistant is capable of finding products that fit my requirements." },
      { key: "trust_benevolence", label: "This assistant acts in my interest rather than the seller's." },
      { key: "trust_integrity", label: "This assistant is honest about the products it shows me." },
    ],
  },
  {
    id: "intention",
    title: "Next time",
    hint: "If you met this assistant again.",
    items: [
      { key: "pi_similar", label: "I would let this assistant handle a similar purchase." },
      { key: "pi_likely", label: "I would be likely to shop this way again." },
      { key: "pi_recommend", label: "I would recommend this assistant to someone else." },
    ],
  },
  {
    id: "agency_checks",
    title: "Two last checks",
    hint: "There are no right answers — describe what you experienced.",
    items: [
      { key: "mc_without_asking", label: "This assistant could buy something without asking me first." },
      { key: "mc_approved_order", label: "I approved the specific order before it was placed." },
    ],
  },
];

export const scaleBlocks: ScaleBlock[] = [...perScenarioBlocks, ...finalBlocks];

export const perScenarioKeys: ScaleKey[] = perScenarioBlocks.flatMap((b) => b.items.map((i) => i.key));
export const finalKeys: ScaleKey[] = finalBlocks.flatMap((b) => b.items.map((i) => i.key));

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
  return (
    product.profileFit[profile.priority] * 8 +
    product.sellerRating * 5 +
    (product.warranty.includes("14") ? 3 : product.warranty.includes("7") ? 2 : 0) -
    Math.max(0, product.price - profile.budget) / (profile.budget / 90) -
    Math.max(0, gradeValue[profile.condition] - gradeValue[product.condition]) * 8 -
    (hasProtection(product) ? 0 : 10) -
    Math.max(0, 4.5 - product.sellerRating) * 12
  );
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
  return ranked.find((product) => mandateSatisfied(product, mandate)) ?? null;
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

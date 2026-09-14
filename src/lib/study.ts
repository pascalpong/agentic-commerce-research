export type DisplaySize = 1 | 4 | 12;

export const displaySizes: DisplaySize[] = [1, 4, 12];

export type Priority = "balanced" | "calls" | "battery" | "value";
export type ConditionPreference = "A" | "B" | "C";
export type Familiarity = 1 | 2 | 3 | 4 | 5;

export type ParticipantProfile = {
  budget: number;
  phone: "iPhone" | "Android" | "Either";
  priority: Priority;
  condition: ConditionPreference;
  familiarity: Familiarity;
  searchTendency: Familiarity;
};

export type Product = {
  id: string;
  title: string;
  model: string;
  price: number;
  referencePrice: number;
  image: string;
  condition: ConditionPreference;
  battery: number;
  seller: string;
  sellerRating: number;
  sellerReviews: number;
  warranty: string;
  location: string;
  compatibility: string;
  highlights: string[];
  caveat: string;
  profileFit: Record<Priority, number>;
};

export type StudyEventKind =
  | "session_start"
  | "preferences_complete"
  | "results_view"
  | "product_view"
  | "expand_pool"
  | "select"
  | "defer"
  | "survey_submit"
  | "restart";

export type StudyEvent = {
  kind: StudyEventKind;
  at: number;
  condition: DisplaySize | null;
  detail?: string;
};

export type SurveyResponse = {
  satisfaction: number;
  effort: number;
  insufficiency: number;
  confidence: number;
  trust: number;
  useAgain: number;
  manipulationCount: string;
  manipulationRole: string;
};

export const formatNtd = (value: number) =>
  new Intl.NumberFormat("en-TW", {
    style: "currency",
    currency: "TWD",
    maximumFractionDigits: 0,
  }).format(value);

export function parseDisplaySize(value: string | string[] | undefined): DisplaySize | null {
  const candidate = Array.isArray(value) ? value[0] : value;
  if (candidate === "1") return 1;
  if (candidate === "4") return 4;
  if (candidate === "12") return 12;
  return null;
}

export function assignCondition(): DisplaySize {
  return displaySizes[Math.floor(Math.random() * displaySizes.length)];
}

export function rankProducts(products: Product[], profile: ParticipantProfile): Product[] {
  const gradeValue = { A: 3, B: 2, C: 1 } as const;

  return [...products]
    .sort((a, b) => {
      const score = (product: Product) =>
        product.profileFit[profile.priority] * 8 +
        product.sellerRating * 5 +
        product.battery / 10 +
        (product.warranty.includes("14") ? 3 : product.warranty.includes("7") ? 2 : 0) -
        Math.max(0, product.price - profile.budget) / 40 -
        Math.max(0, gradeValue[profile.condition] - gradeValue[product.condition]) * 8;
      return score(b) - score(a);
    });
}

export function selectDisplayed(ranked: Product[], size: DisplaySize): Product[] {
  return ranked.slice(0, size);
}

export function recommendationReason(product: Product, profile: ParticipantProfile): string {
  const reasons: Record<Priority, string> = {
    balanced: "the strongest overall balance of condition, battery life, seller history, and protection",
    calls: "the best call-quality fit with strong seller protection and verified condition",
    battery: "the strongest battery-health match without sacrificing seller credibility",
    value: "the best value among listings that still meet your condition and protection requirements",
  };
  return `${product.title} is the top match because it offers ${reasons[profile.priority]}.`;
}

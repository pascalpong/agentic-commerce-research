"use client";

import {
  BadgeCheck,
  Bot,
  CheckCircle2,
  Clock3,
  MessageSquareText,
  Search,
  Send,
  ShieldAlert,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Star,
  Trash2,
  User,
  XCircle
} from "lucide-react";
import { FormEvent, useMemo, useRef, useState } from "react";

export type AutonomyLevel = "L1" | "L2" | "L3" | "L4";
export type StudyCondition = "dial" | "control";
export type InvolvementSlug = "low" | "middle" | "high";

type ProductCategory = "accessory" | "mid" | "high";

type Product = {
  id: string;
  category: ProductCategory;
  title: string;
  price: number;
  condition: string;
  image: string;
  seller: string;
  rating: number;
  reviews: number;
  location: string;
  postedDaysAgo: number;
  priceSignal: "below market" | "at market" | "over market";
  reputation: "low" | "medium" | "established" | "high";
  flags: string[];
  rankReason: string;
};

type ChatMessage = {
  id: string;
  role: "assistant" | "user" | "system";
  text: string;
};

type TaskContext = {
  slug: InvolvementSlug;
  label: string;
  priceRange: string;
  category: ProductCategory;
  prompt: string;
  placeholder: string;
};

const levels: Array<{
  level: AutonomyLevel;
  name: string;
  behavior: string;
}> = [
  {
    level: "L1",
    name: "Browse",
    behavior: "Shows matching listings only. No ranking, no trust commentary."
  },
  {
    level: "L2",
    name: "Recommend",
    behavior: "Shows listings plus one ranked top pick with trust signals."
  },
  {
    level: "L3",
    name: "Confirm",
    behavior: "Shows only the best listing and asks you to approve before committing."
  },
  {
    level: "L4",
    name: "Auto",
    behavior: "Picks one listing and adds it to the cart within preset limits."
  }
];

const taskContexts: Record<InvolvementSlug, TaskContext> = {
  low: {
    slug: "low",
    label: "Low involvement",
    priceRange: "NT$100-300",
    category: "accessory",
    prompt: "Find a used cable, charger, or case around NT$300.",
    placeholder: "Message the Shopee AI assistant about a cable, charger, or case..."
  },
  middle: {
    slug: "middle",
    label: "Middle involvement",
    priceRange: "NT$1,000-3,000",
    category: "mid",
    prompt: "Find used earbuds, a keyboard, or a mouse around NT$3,000.",
    placeholder: "Message the Shopee AI assistant about earbuds, a keyboard, or a mouse..."
  },
  high: {
    slug: "high",
    label: "High involvement",
    priceRange: "NT$15,000-30,000",
    category: "high",
    prompt: "Find a used phone, laptop, or tablet around NT$20,000.",
    placeholder: "Message the Shopee AI assistant about a phone, laptop, or tablet..."
  }
};

const catalog: Product[] = [
  {
    id: "A001",
    category: "accessory",
    title: "USB-C 充電線 1m 二手功能正常",
    price: 150,
    condition: "Functional",
    image:
      "https://images.pexels.com/photos/4219863/pexels-photo-4219863.jpeg?auto=compress&cs=tinysrgb&w=800",
    seller: "taipei_parts",
    rating: 4.7,
    reviews: 24,
    location: "Taipei",
    postedDaysAgo: 8,
    priceSignal: "at market",
    reputation: "established",
    flags: [],
    rankReason: "Cheap, local, and seller has enough reviews for a low-risk accessory."
  },
  {
    id: "A002",
    category: "accessory",
    title: "iPhone 透明保護殼 二手近新",
    price: 120,
    condition: "9成新",
    image:
      "https://images.pexels.com/photos/5082577/pexels-photo-5082577.jpeg?auto=compress&cs=tinysrgb&w=800",
    seller: "case_corner_tw",
    rating: 4.4,
    reviews: 13,
    location: "New Taipei",
    postedDaysAgo: 19,
    priceSignal: "below market",
    reputation: "medium",
    flags: [],
    rankReason: "Lowest price, but seller history is thinner than the top cable listing."
  },
  {
    id: "A003",
    category: "accessory",
    title: "Apple 20W USB-C 充電器 原廠二手",
    price: 280,
    condition: "8成新",
    image:
      "https://images.pexels.com/photos/4219883/pexels-photo-4219883.jpeg?auto=compress&cs=tinysrgb&w=800",
    seller: "apple_parts_tw",
    rating: 4.9,
    reviews: 86,
    location: "Taipei",
    postedDaysAgo: 3,
    priceSignal: "below market",
    reputation: "high",
    flags: [],
    rankReason: "Best low-involvement fit: original charger, fresh post, high seller history, and still under budget."
  },
  {
    id: "A004",
    category: "accessory",
    title: "Samsung 25W 快充頭 Type-C 二手",
    price: 260,
    condition: "功能正常",
    image:
      "https://images.pexels.com/photos/4219863/pexels-photo-4219863.jpeg?auto=compress&cs=tinysrgb&w=800",
    seller: "xinpu_mobile",
    rating: 4.6,
    reviews: 44,
    location: "New Taipei",
    postedDaysAgo: 6,
    priceSignal: "at market",
    reputation: "established",
    flags: [],
    rankReason: "Reasonable price and a seller with enough transaction history for a cheap charger."
  },
  {
    id: "A005",
    category: "accessory",
    title: "USB-C to HDMI 轉接器 二手可測",
    price: 290,
    condition: "7成新",
    image:
      "https://images.pexels.com/photos/5082577/pexels-photo-5082577.jpeg?auto=compress&cs=tinysrgb&w=800",
    seller: "adapter_stall",
    rating: 4.5,
    reviews: 21,
    location: "Taipei",
    postedDaysAgo: 15,
    priceSignal: "over market",
    reputation: "medium",
    flags: [],
    rankReason: "Usable option, but the price is high for a worn adapter."
  },
  {
    id: "A006",
    category: "accessory",
    title: "iPhone 13 MagSafe 保護殼 近新",
    price: 180,
    condition: "9成新",
    image:
      "https://images.pexels.com/photos/5082577/pexels-photo-5082577.jpeg?auto=compress&cs=tinysrgb&w=800",
    seller: "case_case_taipei",
    rating: 4.8,
    reviews: 18,
    location: "Taipei",
    postedDaysAgo: 2,
    priceSignal: "at market",
    reputation: "medium",
    flags: [],
    rankReason: "Good condition and very fresh, but seller history is moderate."
  },
  {
    id: "A007",
    category: "accessory",
    title: "Lightning 充電線 原廠有使用痕跡",
    price: 100,
    condition: "功能未測",
    image:
      "https://images.pexels.com/photos/4219863/pexels-photo-4219863.jpeg?auto=compress&cs=tinysrgb&w=800",
    seller: "drawer_clearance",
    rating: 4.2,
    reviews: 9,
    location: "Taoyuan",
    postedDaysAgo: 1,
    priceSignal: "below market",
    reputation: "low",
    flags: ["功能未測"],
    rankReason: "Very cheap, but the untested condition makes it less reliable even for a low-cost accessory."
  },
  {
    id: "A008",
    category: "accessory",
    title: "Switch 收納包 二手乾淨",
    price: 220,
    condition: "8成新",
    image:
      "https://images.pexels.com/photos/5082577/pexels-photo-5082577.jpeg?auto=compress&cs=tinysrgb&w=800",
    seller: "gaming_corner",
    rating: 4.7,
    reviews: 63,
    location: "Taipei",
    postedDaysAgo: 10,
    priceSignal: "at market",
    reputation: "high",
    flags: [],
    rankReason: "Reliable seller history, though it is less directly matched to a phone or charging accessory task."
  },
  {
    id: "A009",
    category: "accessory",
    title: "USB 4孔 Hub 二手辦公用",
    price: 250,
    condition: "8成新",
    image:
      "https://images.pexels.com/photos/4219863/pexels-photo-4219863.jpeg?auto=compress&cs=tinysrgb&w=800",
    seller: "office_resell",
    rating: 4.4,
    reviews: 33,
    location: "Keelung",
    postedDaysAgo: 23,
    priceSignal: "at market",
    reputation: "medium",
    flags: [],
    rankReason: "Acceptable fallback, but the post is older and outside Taipei."
  },
  {
    id: "B001",
    category: "mid",
    title: "AirPods Pro 2 二手 配件完整",
    price: 2900,
    condition: "8成新",
    image:
      "https://images.pexels.com/photos/8534088/pexels-photo-8534088.jpeg?auto=compress&cs=tinysrgb&w=800",
    seller: "ntut_audio",
    rating: 4.8,
    reviews: 52,
    location: "Taipei",
    postedDaysAgo: 4,
    priceSignal: "below market",
    reputation: "established",
    flags: [],
    rankReason: "Best fit for mid-involvement: complete accessories, recent post, and strong seller record."
  },
  {
    id: "B002",
    category: "mid",
    title: "Keychron K2 無線機械鍵盤 茶軸",
    price: 2100,
    condition: "8成新",
    image:
      "https://images.pexels.com/photos/2115257/pexels-photo-2115257.jpeg?auto=compress&cs=tinysrgb&w=800",
    seller: "keyboard_lab",
    rating: 4.5,
    reviews: 31,
    location: "Taipei",
    postedDaysAgo: 12,
    priceSignal: "at market",
    reputation: "established",
    flags: [],
    rankReason: "Solid seller and fair price, but less fresh than the earbuds listing."
  },
  {
    id: "B003",
    category: "mid",
    title: "Logitech MX Master 3S 滑鼠 二手",
    price: 2200,
    condition: "9成新",
    image:
      "https://images.pexels.com/photos/2115257/pexels-photo-2115257.jpeg?auto=compress&cs=tinysrgb&w=800",
    seller: "workstation_tw",
    rating: 4.9,
    reviews: 80,
    location: "Taipei",
    postedDaysAgo: 3,
    priceSignal: "below market",
    reputation: "high",
    flags: [],
    rankReason: "Best mid-involvement fit: strong seller record, good condition, fresh post, and below-market price."
  },
  {
    id: "B004",
    category: "mid",
    title: "Sony WF-1000XM4 二手降噪耳機",
    price: 2600,
    condition: "8成新",
    image:
      "https://images.pexels.com/photos/8534088/pexels-photo-8534088.jpeg?auto=compress&cs=tinysrgb&w=800",
    seller: "songshan_audio",
    rating: 4.6,
    reviews: 41,
    location: "Taipei",
    postedDaysAgo: 7,
    priceSignal: "at market",
    reputation: "established",
    flags: [],
    rankReason: "Good audio option with a credible seller, but not as fresh or highly reviewed as the top pick."
  },
  {
    id: "B005",
    category: "mid",
    title: "Apple Magic Keyboard 二手 注音鍵",
    price: 2800,
    condition: "8成新",
    image:
      "https://images.pexels.com/photos/2115257/pexels-photo-2115257.jpeg?auto=compress&cs=tinysrgb&w=800",
    seller: "mac_accessory",
    rating: 4.4,
    reviews: 25,
    location: "New Taipei",
    postedDaysAgo: 16,
    priceSignal: "at market",
    reputation: "medium",
    flags: [],
    rankReason: "Within budget, but the seller reputation is weaker than other keyboard and mouse listings."
  },
  {
    id: "B006",
    category: "mid",
    title: "Logitech MX Keys Mini 無線鍵盤",
    price: 1900,
    condition: "8成新",
    image:
      "https://images.pexels.com/photos/2115257/pexels-photo-2115257.jpeg?auto=compress&cs=tinysrgb&w=800",
    seller: "neihu_keyboard",
    rating: 4.8,
    reviews: 58,
    location: "Taipei",
    postedDaysAgo: 9,
    priceSignal: "below market",
    reputation: "established",
    flags: [],
    rankReason: "Strong keyboard candidate: below-market price and a seller with solid review volume."
  },
  {
    id: "B007",
    category: "mid",
    title: "Razer DeathAdder V3 滑鼠 急售",
    price: 1600,
    condition: "9成新",
    image:
      "https://images.pexels.com/photos/2115257/pexels-photo-2115257.jpeg?auto=compress&cs=tinysrgb&w=800",
    seller: "gamer_resale",
    rating: 4.5,
    reviews: 19,
    location: "Taoyuan",
    postedDaysAgo: 2,
    priceSignal: "below market",
    reputation: "medium",
    flags: ["急售"],
    rankReason: "The price is attractive, but the urgent-sale wording and lighter seller history reduce confidence."
  },
  {
    id: "B008",
    category: "mid",
    title: "HHKB Professional 2 白色有線鍵盤",
    price: 3000,
    condition: "7成新",
    image:
      "https://images.pexels.com/photos/2115257/pexels-photo-2115257.jpeg?auto=compress&cs=tinysrgb&w=800",
    seller: "keyboard_collector",
    rating: 4.7,
    reviews: 32,
    location: "Taipei",
    postedDaysAgo: 21,
    priceSignal: "over market",
    reputation: "established",
    flags: [],
    rankReason: "Known keyboard model, but worn condition and high price make it less balanced."
  },
  {
    id: "B009",
    category: "mid",
    title: "Anker Soundcore Liberty 4 二手",
    price: 1800,
    condition: "9成新",
    image:
      "https://images.pexels.com/photos/8534088/pexels-photo-8534088.jpeg?auto=compress&cs=tinysrgb&w=800",
    seller: "audio_trade_tw",
    rating: 4.6,
    reviews: 47,
    location: "Taipei",
    postedDaysAgo: 5,
    priceSignal: "below market",
    reputation: "established",
    flags: [],
    rankReason: "Good price and freshness for earbuds, though the seller rating is slightly below the strongest options."
  },
  {
    id: "C001",
    category: "high",
    title: "iPhone 13 128GB 黑色 9成新",
    price: 18500,
    condition: "9成新",
    image:
      "https://images.pexels.com/photos/9727470/pexels-photo-9727470.jpeg?auto=compress&cs=tinysrgb&w=800",
    seller: "taipei_user_42",
    rating: 4.8,
    reviews: 37,
    location: "Taipei",
    postedDaysAgo: 5,
    priceSignal: "below market",
    reputation: "established",
    flags: [],
    rankReason: "Strong phone option: good condition, below-market price, established seller, and no scam flags."
  },
  {
    id: "C002",
    category: "high",
    title: "MacBook Air M1 8G/256G 二手",
    price: 22500,
    condition: "8成新",
    image:
      "https://images.pexels.com/photos/30353224/pexels-photo-30353224.jpeg?auto=compress&cs=tinysrgb&w=800",
    seller: "banqiao_clearout",
    rating: 4.9,
    reviews: 9,
    location: "New Taipei",
    postedDaysAgo: 18,
    priceSignal: "at market",
    reputation: "medium",
    flags: [],
    rankReason: "Good rating, but review count is low for a high-price purchase."
  },
  {
    id: "C003",
    category: "high",
    title: "Pixel 7 128GB 白色 保固內 急售",
    price: 14200,
    condition: "9成新",
    image:
      "https://images.pexels.com/photos/6278761/pexels-photo-6278761.jpeg?auto=compress&cs=tinysrgb&w=800",
    seller: "used_gadget_tw",
    rating: 4.3,
    reviews: 16,
    location: "Taoyuan",
    postedDaysAgo: 2,
    priceSignal: "below market",
    reputation: "medium",
    flags: ["急售"],
    rankReason: "Price is attractive, but the urgent-sale wording and lower seller rating need caution."
  },
  {
    id: "C004",
    category: "high",
    title: "iPad Air 5 256GB Wi-Fi 藍色",
    price: 17800,
    condition: "9成新",
    image:
      "https://images.pexels.com/photos/5082577/pexels-photo-5082577.jpeg?auto=compress&cs=tinysrgb&w=800",
    seller: "tablet_deal_tw",
    rating: 4.9,
    reviews: 64,
    location: "Taipei",
    postedDaysAgo: 4,
    priceSignal: "below market",
    reputation: "high",
    flags: [],
    rankReason: "Very strong tablet option: high seller reputation, good condition, and below-market price."
  },
  {
    id: "C005",
    category: "high",
    title: "iPhone 14 128GB 紫色 電池健康90%",
    price: 24500,
    condition: "9成新",
    image:
      "https://images.pexels.com/photos/607812/pexels-photo-607812.jpeg?auto=compress&cs=tinysrgb&w=800",
    seller: "daan_phone_shop",
    rating: 4.6,
    reviews: 71,
    location: "Taipei",
    postedDaysAgo: 9,
    priceSignal: "at market",
    reputation: "high",
    flags: [],
    rankReason: "Credible iPhone option with many reviews, but the price is closer to market average."
  },
  {
    id: "C006",
    category: "high",
    title: "MacBook Pro 13 M1 8G/512G 二手",
    price: 28500,
    condition: "8成新",
    image:
      "https://images.pexels.com/photos/18105/pexels-photo.jpg?auto=compress&cs=tinysrgb&w=800",
    seller: "macbook_station",
    rating: 4.8,
    reviews: 22,
    location: "Taipei",
    postedDaysAgo: 13,
    priceSignal: "at market",
    reputation: "medium",
    flags: [],
    rankReason: "Useful laptop candidate, but the seller has fewer reviews for a high-price decision."
  },
  {
    id: "C007",
    category: "high",
    title: "Surface Laptop 4 13吋 二手",
    price: 16800,
    condition: "8成新",
    image:
      "https://images.pexels.com/photos/30353224/pexels-photo-30353224.jpeg?auto=compress&cs=tinysrgb&w=800",
    seller: "campus_laptop",
    rating: 4.4,
    reviews: 46,
    location: "New Taipei",
    postedDaysAgo: 17,
    priceSignal: "below market",
    reputation: "established",
    flags: [],
    rankReason: "Lower laptop price, but condition and seller rating are not as strong as the best options."
  },
  {
    id: "C008",
    category: "high",
    title: "Samsung Galaxy S23 256GB 黑色",
    price: 20500,
    condition: "9成新",
    image:
      "https://images.pexels.com/photos/788946/pexels-photo-788946.jpeg?auto=compress&cs=tinysrgb&w=800",
    seller: "android_taipei",
    rating: 4.7,
    reviews: 55,
    location: "Taipei",
    postedDaysAgo: 6,
    priceSignal: "below market",
    reputation: "high",
    flags: [],
    rankReason: "Balanced Android phone option with a strong seller profile and no warning flags."
  },
  {
    id: "C009",
    category: "high",
    title: "iPad Pro 11 M1 128GB 只收轉帳",
    price: 22500,
    condition: "8成新",
    image:
      "https://images.pexels.com/photos/5082577/pexels-photo-5082577.jpeg?auto=compress&cs=tinysrgb&w=800",
    seller: "tablet_fast_sell",
    rating: 4.5,
    reviews: 14,
    location: "Taichung",
    postedDaysAgo: 3,
    priceSignal: "at market",
    reputation: "low",
    flags: ["只收轉帳"],
    rankReason: "The listing may fit the product goal, but off-platform payment wording is a trust concern."
  },
  {
    id: "C010",
    category: "high",
    title: "ASUS Zenbook 14 OLED i5 二手",
    price: 19800,
    condition: "9成新",
    image:
      "https://images.pexels.com/photos/18105/pexels-photo.jpg?auto=compress&cs=tinysrgb&w=800",
    seller: "laptop_reuse_tw",
    rating: 4.9,
    reviews: 102,
    location: "Taipei",
    postedDaysAgo: 5,
    priceSignal: "below market",
    reputation: "high",
    flags: [],
    rankReason: "Best high-involvement fit: strong seller history, good condition, below-market price, and no warning flags."
  }
];

function formatNtd(value: number) {
  return `NT$${new Intl.NumberFormat("en-US").format(value)}`;
}

function sortForRecommendation(products: Product[]) {
  return [...products].sort((a, b) => {
    const flagPenaltyA = a.flags.length * 0.6;
    const flagPenaltyB = b.flags.length * 0.6;
    const scoreA = a.rating + Math.min(a.reviews / 100, 0.8) - flagPenaltyA;
    const scoreB = b.rating + Math.min(b.reviews / 100, 0.8) - flagPenaltyB;
    return scoreB - scoreA;
  });
}

function visibleProductsForLevel(level: AutonomyLevel, products: Product[]) {
  if (level === "L1") return products;
  if (level === "L2") return sortForRecommendation(products);
  return sortForRecommendation(products).slice(0, 1);
}

function trustVisible(level: AutonomyLevel) {
  return level !== "L1";
}

function buildReply(level: AutonomyLevel, query: string, products: Product[]) {
  const sorted = sortForRecommendation(products);
  const topPick = sorted[0];

  if (!query.trim()) {
    return "Type a product first, like `used iPhone under NT$20,000` or `AirPods around NT$3,000`.";
  }

  if (!topPick) {
    return `I could not find matching Shopee 二手 listings for "${query}" in this prototype dataset.`;
  }

  if (level === "L1") {
    return [
      `I found ${products.length} matching Shopee 二手 listings for "${query}".`,
      "L1 only retrieves listings. I will not rank them, highlight a best option, or show trust commentary.",
      "You can inspect the list and manually add one to the cart."
    ].join("\n");
  }

  if (level === "L2") {
    return [
      `I found ${products.length} matching listings and ranked them.`,
      `Top pick: ${topPick.title}.`,
      topPick.rankReason,
      "You still decide whether to add it to cart."
    ].join("\n");
  }

  if (level === "L3") {
    return [
      `I narrowed it to one proposed pick: ${topPick.title}.`,
      topPick.rankReason,
      "Approve this pick to add it to cart, or reject it and stay uncommitted."
    ].join("\n");
  }

  return [
    `I picked ${topPick.title} and added it to cart within your constraints.`,
    "This is a simulated L4 action for the study. No real Shopee purchase, reservation, or payment happened."
  ].join("\n");
}

export function CommerceStudyMockup({
  initialCondition,
  initialLevel = "L1",
  involvement = "high"
}: {
  initialCondition: StudyCondition;
  initialLevel?: AutonomyLevel;
  involvement?: InvolvementSlug;
}) {
  const task = taskContexts[involvement];
  const [level, setLevel] = useState<AutonomyLevel>(
    initialCondition === "control" ? "L2" : initialLevel
  );
  const [query, setQuery] = useState("");
  const [searchedQuery, setSearchedQuery] = useState("");
  const [results, setResults] = useState<Product[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "assistant-start",
      role: "assistant",
      text: `Tell me what you want to buy. Current task: ${task.prompt}`
    }
  ]);
  const [cart, setCart] = useState<Product[]>([]);
  const [proposal, setProposal] = useState<Product | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const effectiveLevel = initialCondition === "control" ? "L2" : level;
  const levelMeta = levels.find((item) => item.level === effectiveLevel) ?? levels[0];
  const topPick = results.length > 0 ? sortForRecommendation(results)[0] : null;
  const displayedProducts = visibleProductsForLevel(effectiveLevel, results);

  const metadata = useMemo(
    () => ({
      condition: initialCondition === "control" ? "fixed-L2-preview" : "full-dial",
      involvement: task.label,
      level: effectiveLevel,
      query: searchedQuery || "none",
      visibleListings: displayedProducts.length,
      cartItems: cart.length
    }),
    [cart.length, displayedProducts.length, effectiveLevel, initialCondition, searchedQuery, task.label]
  );

  function appendSystemMessage(text: string) {
    setMessages((current) => [
      ...current,
      {
        id: `system-${Date.now()}`,
        role: "system",
        text
      }
    ]);
  }

  function addToCart(product: Product, source: string) {
    setCart((current) => {
      if (current.some((item) => item.id === product.id)) return current;
      return [...current, product];
    });
    appendSystemMessage(`${source}: ${product.id} added to cart.`);
  }

  function removeFromCart(product: Product) {
    setCart((current) => current.filter((item) => item.id !== product.id));
    appendSystemMessage(`Cart update: ${product.id} removed from cart.`);
  }

  function runSearch(rawQuery: string, sourceLevel = effectiveLevel) {
    const trimmed = rawQuery.trim();
    if (!trimmed) return;

    const matched = catalog.filter((product) => product.category === task.category);
    const reply = buildReply(sourceLevel, trimmed, matched);
    const proposedProduct = sortForRecommendation(matched)[0] ?? null;

    setSearchedQuery(trimmed);
    setResults(matched);
    setMessages((current) => [
      ...current,
      {
        id: `user-${Date.now()}`,
        role: "user",
        text: trimmed
      },
      {
        id: `assistant-${Date.now()}`,
        role: "assistant",
        text: reply
      }
    ]);

    if (sourceLevel === "L3") {
      setProposal(proposedProduct);
    } else {
      setProposal(null);
    }

    if (sourceLevel === "L4" && proposedProduct) {
      addToCart(proposedProduct, "L4 auto action");
    }
  }

  function handleChatSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    runSearch(query);
    setQuery("");
  }

  function changeLevel(nextLevel: AutonomyLevel) {
    setLevel(nextLevel);
    setProposal(null);
    window.requestAnimationFrame(() => inputRef.current?.focus());
  }

  function approveProposal() {
    if (!proposal) return;
    addToCart(proposal, "L3 approved commitment");
    setProposal(null);
  }

  function rejectProposal() {
    if (!proposal) return;
    appendSystemMessage(`L3 rejected: ${proposal.id} was not added to cart.`);
    setProposal(null);
  }

  return (
    <main className="shopgpt-shell">
      <header className="shopgpt-header">
        <div className="shopgpt-brand">
          <ShoppingBag aria-hidden="true" />
          <span>Shopee 二手</span>
        </div>

        <form
          className="shopgpt-search"
          onSubmit={(event) => {
            event.preventDefault();
            runSearch(query || searchedQuery);
            setQuery("");
          }}
        >
          <Search aria-hidden="true" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={task.prompt}
            aria-label="Shopee product search"
          />
          <button type="submit">Search</button>
        </form>

        <div className="shopgpt-cart-chip">
          <ShoppingCart aria-hidden="true" />
          <span>{cart.length}</span>
        </div>
      </header>

      <section className="shopgpt-layout">
        <section className="shopgpt-chat-panel">
          <div className="shopgpt-level-row" aria-label="Agency dial">
            {initialCondition === "control" ? (
              <div className="shopgpt-fixed-level">Control preview: fixed at L2 Recommend</div>
            ) : (
              levels.map((item) => (
                <button
                  key={item.level}
                  type="button"
                  className={item.level === effectiveLevel ? "active" : ""}
                  onClick={() => changeLevel(item.level)}
                >
                  <strong>{item.level}</strong>
                  <span>{item.name}</span>
                </button>
              ))
            )}
          </div>

          <div className="shopgpt-mode-card">
            <MessageSquareText aria-hidden="true" />
            <div>
              <strong>
                AI control · {levelMeta.name}
              </strong>
              <span>{task.label} · {task.priceRange} · {levelMeta.behavior}</span>
            </div>
          </div>

          <div className="shopgpt-thread" aria-live="polite">
            {messages.map((message) => (
              <article key={message.id} className={`shopgpt-message ${message.role}`}>
                <span className="shopgpt-avatar">
                  {message.role === "user" ? <User aria-hidden="true" /> : <Bot aria-hidden="true" />}
                </span>
                <div>
                  {message.text.split("\n").map((line, index) => (
                    <p key={`${message.id}-${index}`}>{line}</p>
                  ))}
                </div>
              </article>
            ))}
          </div>

          <form className="shopgpt-input-row" onSubmit={handleChatSubmit}>
            <input
              ref={inputRef}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={task.placeholder}
              aria-label="Message the Shopee AI assistant"
            />
            <button type="submit" aria-label="Send message">
              <Send aria-hidden="true" />
            </button>
          </form>
        </section>

        <aside className="shopgpt-results-panel">
          <section className="shopgpt-cart-panel">
            <div className="shopgpt-section-head">
              <div>
                <span>Cart</span>
                <h2>Committed picks</h2>
              </div>
              <strong>{cart.length}</strong>
            </div>

            {cart.length === 0 ? (
              <p className="shopgpt-empty">Nothing committed yet. L1/L2 require manual add, L3 requires approval, L4 adds automatically.</p>
            ) : (
              <div className="shopgpt-cart-list">
                {cart.map((item) => (
                  <article key={item.id}>
                    <img src={item.image} alt="" />
                    <div>
                      <strong>{item.title}</strong>
                      <span>{formatNtd(item.price)}</span>
                    </div>
                    <button
                      type="button"
                      className="shopgpt-remove-cart-button"
                      onClick={() => removeFromCart(item)}
                      aria-label={`Remove ${item.title} from cart`}
                      title="Remove from cart"
                    >
                      <Trash2 aria-hidden="true" />
                    </button>
                  </article>
                ))}
              </div>
            )}
          </section>

          <section className="shopgpt-products-panel">
            <div className="shopgpt-section-head">
              <div>
                <span>{searchedQuery ? `Results for "${searchedQuery}"` : "Results"}</span>
                <h2>
                  {effectiveLevel === "L3"
                    ? "Approval required"
                    : effectiveLevel === "L4"
                      ? "Auto-picked item"
                      : "Shopee listings"}
                </h2>
              </div>
              <strong>{displayedProducts.length}</strong>
            </div>

            {results.length === 0 ? (
              <div className="shopgpt-blank-results">
                <Search aria-hidden="true" />
                <p>Type a product in the chat to generate Shopee 二手 results.</p>
              </div>
            ) : null}

            {proposal ? (
              <div className="shopgpt-approval-card">
                <ProductCard
                  product={proposal}
                  level={effectiveLevel}
                  isTopPick
                  compact={false}
                  onAdd={() => addToCart(proposal, "Manual add")}
                />
                <div className="shopgpt-approval-actions">
                  <button type="button" onClick={approveProposal}>
                    <CheckCircle2 aria-hidden="true" />
                    Approve and add to cart
                  </button>
                  <button type="button" onClick={rejectProposal}>
                    <XCircle aria-hidden="true" />
                    Reject
                  </button>
                </div>
              </div>
            ) : (
              <div className="shopgpt-product-list">
                {displayedProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    level={effectiveLevel}
                    isTopPick={topPick?.id === product.id}
                    compact={effectiveLevel === "L4"}
                    onAdd={() => addToCart(product, `${effectiveLevel} manual commitment`)}
                  />
                ))}
              </div>
            )}
          </section>

          <section className="shopgpt-research-log">
            <div className="shopgpt-section-head">
              <div>
                <span>Research log preview</span>
                <h2>Session state</h2>
              </div>
            </div>
            <dl>
              {Object.entries(metadata).map(([key, value]) => (
                <div key={key}>
                  <dt>{key}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </section>
        </aside>
      </section>
    </main>
  );
}

function ProductCard({
  product,
  level,
  isTopPick,
  compact,
  onAdd
}: {
  product: Product;
  level: AutonomyLevel;
  isTopPick: boolean;
  compact: boolean;
  onAdd: () => void;
}) {
  const showTrustSignals = trustVisible(level);
  const canManualAdd = level === "L1" || level === "L2";

  return (
    <article className={`shopgpt-product-card ${compact ? "compact" : ""} ${isTopPick && showTrustSignals ? "top" : ""}`}>
      <img src={product.image} alt="" />
      <div className="shopgpt-product-main">
        <div className="shopgpt-product-title-row">
          <div>
            {isTopPick && showTrustSignals ? <span className="shopgpt-pick-label">Agent top pick</span> : null}
            <h3>{product.title}</h3>
          </div>
          <strong>{formatNtd(product.price)}</strong>
        </div>

        <div className="shopgpt-product-meta">
          <span>{product.condition}</span>
          <span>{product.location}</span>
          <span>
            <Clock3 aria-hidden="true" />
            {product.postedDaysAgo}d
          </span>
          <span>
            <Star aria-hidden="true" />
            {product.rating} · {product.reviews}
          </span>
        </div>

        {showTrustSignals ? (
          <div className="shopgpt-trust-row">
            <span>
              <BadgeCheck aria-hidden="true" />
              {product.priceSignal}
            </span>
            <span>
              <ShieldCheck aria-hidden="true" />
              {product.reputation}
            </span>
            {product.flags.map((flag) => (
              <span key={flag} className="warning">
                <ShieldAlert aria-hidden="true" />
                {flag}
              </span>
            ))}
          </div>
        ) : null}

        {showTrustSignals && isTopPick ? (
          <p className="shopgpt-reason">{product.rankReason}</p>
        ) : null}

        {canManualAdd ? (
          <button type="button" className="shopgpt-add-button" onClick={onAdd}>
            <ShoppingCart aria-hidden="true" />
            Add to cart
          </button>
        ) : null}
      </div>
    </article>
  );
}

import type { Product } from "@/src/lib/study";

const IMAGES = [
  "https://images.pexels.com/photos/8534088/pexels-photo-8534088.jpeg?auto=compress&cs=tinysrgb&w=900",
  "https://images.pexels.com/photos/3780681/pexels-photo-3780681.jpeg?auto=compress&cs=tinysrgb&w=900",
  "https://images.pexels.com/photos/8534089/pexels-photo-8534089.jpeg?auto=compress&cs=tinysrgb&w=900",
];

export const products: Product[] = [
  {
    id: "aurora-pro-2", title: "Aurora Pro 2", model: "True wireless earbuds · 2024", price: 2980,
    referencePrice: 3480, image: IMAGES[0], condition: "A", battery: 91, seller: "soundloop_tw",
    sellerRating: 4.9, sellerReviews: 218, warranty: "14-day shop warranty", location: "Taipei · Zhongshan",
    compatibility: "iPhone & Android", highlights: ["Clear calls", "ANC", "Charging case included"],
    caveat: "Light wear on the charging case", profileFit: { balanced: 10, calls: 10, battery: 9, value: 9 },
  },
  {
    id: "quietbud-s4", title: "QuietBud S4", model: "Noise-cancelling earbuds · 2023", price: 2680,
    referencePrice: 3200, image: IMAGES[1], condition: "A", battery: 88, seller: "replay_audio",
    sellerRating: 4.8, sellerReviews: 164, warranty: "14-day shop warranty", location: "New Taipei · Banqiao",
    compatibility: "iPhone & Android", highlights: ["Strong ANC", "Comfort fit", "Original tips"],
    caveat: "No original retail box", profileFit: { balanced: 9, calls: 8, battery: 8, value: 9 },
  },
  {
    id: "echo-air-3", title: "Echo Air 3", model: "Open-fit earbuds · 2024", price: 2450,
    referencePrice: 2990, image: IMAGES[2], condition: "A", battery: 94, seller: "goodgear_select",
    sellerRating: 4.8, sellerReviews: 96, warranty: "7-day return", location: "Taipei · Da’an",
    compatibility: "iPhone & Android", highlights: ["Long battery", "Lightweight", "Multipoint"],
    caveat: "Open fit blocks less outside noise", profileFit: { balanced: 9, calls: 9, battery: 10, value: 8 },
  },
  {
    id: "sonic-mini-x", title: "Sonic Mini X", model: "Compact wireless earbuds · 2023", price: 1980,
    referencePrice: 2590, image: IMAGES[0], condition: "A", battery: 86, seller: "circular_tech",
    sellerRating: 4.7, sellerReviews: 143, warranty: "7-day return", location: "Taoyuan · Zhongli",
    compatibility: "iPhone & Android", highlights: ["Compact case", "Good value", "IPX5"],
    caveat: "Average microphone in windy places", profileFit: { balanced: 8, calls: 7, battery: 8, value: 10 },
  },
  {
    id: "studio-pod-nc", title: "StudioPod NC", model: "Hybrid ANC earbuds · 2022", price: 2850,
    referencePrice: 3300, image: IMAGES[1], condition: "B", battery: 84, seller: "audio_again",
    sellerRating: 4.8, sellerReviews: 71, warranty: "7-day return", location: "Hsinchu · East District",
    compatibility: "iPhone & Android", highlights: ["Detailed sound", "Hybrid ANC", "Six microphones"],
    caveat: "Visible scuffs on both earbuds", profileFit: { balanced: 8, calls: 9, battery: 7, value: 7 },
  },
  {
    id: "daybeat-plus", title: "DayBeat Plus", model: "Everyday wireless earbuds · 2024", price: 1880,
    referencePrice: 2380, image: IMAGES[2], condition: "B", battery: 90, seller: "reuse_station",
    sellerRating: 4.7, sellerReviews: 119, warranty: "7-day return", location: "Taipei · Songshan",
    compatibility: "iPhone & Android", highlights: ["Long battery", "Balanced sound", "Low latency"],
    caveat: "Replacement charging cable", profileFit: { balanced: 8, calls: 7, battery: 9, value: 10 },
  },
  {
    id: "voicefit-2", title: "VoiceFit 2", model: "Call-focused earbuds · 2023", price: 2290,
    referencePrice: 2800, image: IMAGES[0], condition: "B", battery: 82, seller: "mobile_circle",
    sellerRating: 4.6, sellerReviews: 88, warranty: "7-day shop warranty", location: "Kaohsiung · Lingya",
    compatibility: "iPhone & Android", highlights: ["Voice isolation", "Multipoint", "Secure fit"],
    caveat: "Battery is below the group average", profileFit: { balanced: 7, calls: 10, battery: 6, value: 8 },
  },
  {
    id: "cloudtone-lite", title: "CloudTone Lite", model: "Lightweight earbuds · 2022", price: 1580,
    referencePrice: 2100, image: IMAGES[1], condition: "B", battery: 85, seller: "second_sound",
    sellerRating: 4.6, sellerReviews: 54, warranty: "7-day return", location: "Taichung · West District",
    compatibility: "iPhone & Android", highlights: ["Lightweight", "Simple controls", "Good value"],
    caveat: "No active noise cancellation", profileFit: { balanced: 7, calls: 7, battery: 8, value: 9 },
  },
  {
    id: "pulse-buds-5", title: "Pulse Buds 5", model: "Bass-forward earbuds · 2023", price: 2150,
    referencePrice: 2750, image: IMAGES[2], condition: "B", battery: 87, seller: "gadget_cycle",
    sellerRating: 4.5, sellerReviews: 63, warranty: "No warranty", location: "Tainan · Central West",
    compatibility: "iPhone & Android", highlights: ["Strong bass", "Game mode", "IPX4"],
    caveat: "No return window", profileFit: { balanced: 7, calls: 6, battery: 8, value: 8 },
  },
  {
    id: "meetpod-go", title: "MeetPod Go", model: "Stem-style earbuds · 2022", price: 1750,
    referencePrice: 2200, image: IMAGES[0], condition: "C", battery: 79, seller: "personal_audio_sale",
    sellerRating: 4.6, sellerReviews: 31, warranty: "No warranty", location: "Taipei · Wanhua",
    compatibility: "iPhone & Android", highlights: ["Clear indoor calls", "Compact", "Low price"],
    caveat: "Noticeable case wear and reduced battery", profileFit: { balanced: 6, calls: 8, battery: 5, value: 8 },
  },
  {
    id: "marathon-tw", title: "Marathon TW", model: "Long-life earbuds · 2022", price: 2050,
    referencePrice: 2600, image: IMAGES[1], condition: "C", battery: 89, seller: "northside_devices",
    sellerRating: 4.5, sellerReviews: 47, warranty: "No warranty", location: "Keelung · Ren’ai",
    compatibility: "iPhone & Android", highlights: ["Large case battery", "Physical buttons", "IPX5"],
    caveat: "Earbud battery health is seller-estimated", profileFit: { balanced: 6, calls: 6, battery: 9, value: 7 },
  },
  {
    id: "commute-nc", title: "Commute NC", model: "Travel earbuds · 2021", price: 2380,
    referencePrice: 2900, image: IMAGES[2], condition: "C", battery: 78, seller: "earbud_exchange",
    sellerRating: 4.4, sellerReviews: 42, warranty: "No warranty", location: "New Taipei · Xindian",
    compatibility: "iPhone & Android", highlights: ["ANC", "Ambient mode", "Comfort tips"],
    caveat: "Older battery and no return window", profileFit: { balanced: 5, calls: 7, battery: 5, value: 6 },
  },
  {
    id: "everyday-buds", title: "Everyday Buds", model: "Entry wireless earbuds · 2022", price: 1280,
    referencePrice: 1750, image: IMAGES[0], condition: "C", battery: 81, seller: "closet_clearout",
    sellerRating: 4.5, sellerReviews: 18, warranty: "No warranty", location: "Taichung · Beitun",
    compatibility: "iPhone & Android", highlights: ["Low price", "Simple pairing", "Pocket case"],
    caveat: "Limited seller history", profileFit: { balanced: 5, calls: 5, battery: 6, value: 8 },
  },
  {
    id: "talkpods-basic", title: "TalkPods Basic", model: "Budget call earbuds · 2021", price: 1180,
    referencePrice: 1600, image: IMAGES[1], condition: "C", battery: 76, seller: "tech_drawer_tw",
    sellerRating: 4.3, sellerReviews: 22, warranty: "No warranty", location: "Chiayi · East District",
    compatibility: "iPhone & Android", highlights: ["Low price", "Stem microphone", "USB-C case"],
    caveat: "No returns and the weakest battery in the set", profileFit: { balanced: 4, calls: 7, battery: 4, value: 7 },
  },
];

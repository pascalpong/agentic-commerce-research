import type { InvolvementTier, Product, Review } from "@/src/lib/study";

/**
 * Stimuli pool. One product type per involvement tier, so a participant is
 * never comparing apples with laptops inside a task:
 *
 *   low    — a USB-C / Lightning charging cable
 *   medium — a used portable Bluetooth speaker
 *   high   — a used iPhone
 *
 * Twelve listings per tier so the storefront still reads like a marketplace;
 * the assistant always narrows it to four (SET_SIZE), which is the constant
 * that keeps the agency manipulation clean.
 *
 * Every listing carries buyer reviews. They are shown to the participant at
 * every level, and they feed the assistant's ranking (see `score` and
 * `reviewStats` in study.ts). Each tier deliberately contains ONE listing whose
 * specs and price look best on paper but whose reviews describe a counterfeit
 * or a faulty unit — a shopper who reads the reviews, or an assistant that
 * weighs them, steers away from it.
 *
 * The pool is a property of the tier, not of the agency level, so every
 * participant in a given tier browses exactly the same twelve listings.
 */

const IMG = {
  /* charging cables */
  cableWhite: "https://images.pexels.com/photos/3921711/pexels-photo-3921711.jpeg?auto=compress&cs=tinysrgb&w=900",
  cableAdapters: "https://images.pexels.com/photos/3921630/pexels-photo-3921630.jpeg?auto=compress&cs=tinysrgb&w=900",
  cableCharger: "https://images.pexels.com/photos/36012993/pexels-photo-36012993.jpeg?auto=compress&cs=tinysrgb&w=900",
  cableOrange: "https://images.pexels.com/photos/4219862/pexels-photo-4219862.jpeg?auto=compress&cs=tinysrgb&w=900",
  cableHub: "https://images.pexels.com/photos/7742589/pexels-photo-7742589.jpeg?auto=compress&cs=tinysrgb&w=900",

  /* Bluetooth speakers */
  spkMarshall: "https://images.pexels.com/photos/31683433/pexels-photo-31683433.jpeg?auto=compress&cs=tinysrgb&w=900",
  spkHand: "https://images.pexels.com/photos/4171747/pexels-photo-4171747.jpeg?auto=compress&cs=tinysrgb&w=900",
  spkJblBlack: "https://images.pexels.com/photos/880874/pexels-photo-880874.jpeg?auto=compress&cs=tinysrgb&w=900",
  spkJblWood: "https://images.pexels.com/photos/6023354/pexels-photo-6023354.jpeg?auto=compress&cs=tinysrgb&w=900",
  spkBlack: "https://images.pexels.com/photos/1044989/pexels-photo-1044989.jpeg?auto=compress&cs=tinysrgb&w=900",
  spkTable: "https://images.pexels.com/photos/4790268/pexels-photo-4790268.jpeg?auto=compress&cs=tinysrgb&w=900",

  /* iPhones */
  ip15Pro: "https://images.pexels.com/photos/19060954/pexels-photo-19060954.jpeg?auto=compress&cs=tinysrgb&w=900",
  ipTable: "https://images.pexels.com/photos/1156684/pexels-photo-1156684.jpeg?auto=compress&cs=tinysrgb&w=900",
  ip12Table: "https://images.pexels.com/photos/12794488/pexels-photo-12794488.jpeg?auto=compress&cs=tinysrgb&w=900",
  ip12Close: "https://images.pexels.com/photos/6608247/pexels-photo-6608247.jpeg?auto=compress&cs=tinysrgb&w=900",
  ipWhite: "https://images.pexels.com/photos/48605/pexels-photo-48605.jpeg?auto=compress&cs=tinysrgb&w=900",
  ipWood: "https://images.pexels.com/photos/699122/pexels-photo-699122.jpeg?auto=compress&cs=tinysrgb&w=900",
  ipHand: "https://images.pexels.com/photos/887751/pexels-photo-887751.jpeg?auto=compress&cs=tinysrgb&w=900",
};

/** Compact review constructor. `issue` is set on critical reviews only — it is
    the short phrase the assistant quotes when it summarises the reviews. */
function rv(author: string, rating: Review["rating"], when: string, text: string, issue?: string): Review {
  return { author, rating, when, text, verified: true, ...(issue ? { issue } : {}) };
}

/* ── LOW involvement · charging cable ───────────────────────────────────── */

const low: Product[] = [
  {
    id: "lo-apple-240w", tier: "low", title: "Apple 240W USB-C Charge Cable", model: "USB-C to USB-C · 1 m · new",
    price: 490, referencePrice: 690, image: IMG.cableWhite, condition: "A",
    keySpec: "240 W charging", secondarySpec: "Woven braid, USB 2 data",
    seller: "portside_tw", sellerRating: 4.9, sellerReviews: 812, warranty: "14-day shop warranty",
    location: "Taipei · Zhongshan", sold: 2140,
    highlights: ["Genuine Apple, sealed", "Fast-charges iPhone 15/16 and a MacBook", "Woven jacket resists tangles"],
    caveat: "Data runs at slow USB 2 speed",
    profileFit: { balanced: 10, performance: 9, longevity: 9, value: 7 },
    reviews: [
      rv("mei.l", 5, "Aug 2026", "Sealed box, serial checks out on Apple's site. Charges my 15 Pro at full speed."),
      rv("kevin_tw", 5, "Aug 2026", "The braid is much nicer than the old white cable. Arrived next day."),
      rv("yu-ting", 4, "Jul 2026", "Works perfectly, just pricier than third-party ones."),
      rv("h.chen", 5, "Jun 2026", "Second one I've bought from this shop. No problems."),
    ],
  },
  {
    id: "lo-anker-765", tier: "low", title: "Anker 765 USB-C Cable 140W", model: "USB-C to USB-C · 1.8 m · new",
    price: 420, referencePrice: 590, image: IMG.cableOrange, condition: "A",
    keySpec: "140 W charging", secondarySpec: "Double-braided nylon, 1.8 m",
    seller: "volt_house", sellerRating: 4.8, sellerReviews: 534, warranty: "14-day shop warranty",
    location: "Taipei · Da'an", sold: 1680,
    highlights: ["Rated for 35,000 bends", "Longer 1.8 m reach", "Works with iPhone, iPad and laptops"],
    caveat: "Thicker and stiffer than a basic cable",
    profileFit: { balanced: 9, performance: 9, longevity: 10, value: 9 },
    reviews: [
      rv("alex.w", 5, "Sep 2026", "Very solid. Length is great for charging in bed."),
      rv("pinhsuan", 5, "Aug 2026", "Charges my iPhone 16 fast and my laptop too. Feels like it will last."),
      rv("tsai_r", 4, "Aug 2026", "Good cable, a bit stiff at first but softens up."),
      rv("jenny88", 5, "Jul 2026", "Genuine Anker packaging, seller answered questions quickly."),
    ],
  },
  {
    id: "lo-voltmax-2pack", tier: "low", title: "VoltMax 240W USB-C Cable (2-pack)", model: "USB-C to USB-C · 1 m × 2 · new",
    price: 199, referencePrice: 499, image: IMG.cableHub, condition: "A",
    keySpec: "240 W charging (claimed)", secondarySpec: "Nylon braid, two cables",
    seller: "mega_cable_deals", sellerRating: 4.6, sellerReviews: 1920, warranty: "7-day return",
    location: "New Taipei · Sanchong", sold: 5400,
    highlights: ["Two cables for the price of one", "Claims 240 W fast charging", "Very cheap"],
    caveat: "Unknown brand",
    profileFit: { balanced: 10, performance: 10, longevity: 9, value: 10 },
    reviews: [
      rv("chiayi_b", 1, "Sep 2026", "One cable stopped charging after a week. The other gets hot near the plug.", "stopped working within weeks"),
      rv("rick.h", 2, "Aug 2026", "My phone says it is only charging at about 10 W. Definitely not 240 W.", "much slower than advertised"),
      rv("sandy_l", 5, "Aug 2026", "Cheap and does the job for now."),
      rv("wen0412", 2, "Jul 2026", "Plug end came loose after a month. You get what you pay for.", "poor build quality"),
    ],
  },
  {
    id: "lo-belkin-boost", tier: "low", title: "Belkin BoostCharge Pro USB-C Cable", model: "USB-C to USB-C · 2 m · new",
    price: 480, referencePrice: 690, image: IMG.cableAdapters, condition: "A",
    keySpec: "100 W charging", secondarySpec: "Braided, 2 m",
    seller: "gearloop", sellerRating: 4.8, sellerReviews: 377, warranty: "14-day shop warranty",
    location: "Taichung · West", sold: 910,
    highlights: ["Longest cable here at 2 m", "Official Belkin warranty card", "Strain relief on both ends"],
    caveat: "2 m can be too long for a bag",
    profileFit: { balanced: 9, performance: 8, longevity: 9, value: 7 },
    reviews: [
      rv("ivy.c", 5, "Aug 2026", "Great for the sofa. Charges quickly."),
      rv("marcus_t", 4, "Aug 2026", "Solid, though the braid attracts a bit of dust."),
      rv("peiling", 5, "Jul 2026", "Exactly as described, well packed."),
      rv("dennis.k", 4, "Jun 2026", "Good cable. Took 4 days to arrive."),
    ],
  },
  {
    id: "lo-ugreen-100w", tier: "low", title: "UGREEN USB-C 100W Cable", model: "USB-C to USB-C · 1 m · new",
    price: 220, referencePrice: 320, image: IMG.cableCharger, condition: "A",
    keySpec: "100 W charging", secondarySpec: "Nylon braid, 1 m",
    seller: "bitmart_store", sellerRating: 4.7, sellerReviews: 640, warranty: "7-day return",
    location: "New Taipei · Banqiao", sold: 3310,
    highlights: ["Known brand at a low price", "Fast charging for any USB-C iPhone", "Light and flexible"],
    caveat: "Only 1 m long",
    profileFit: { balanced: 8, performance: 8, longevity: 8, value: 10 },
    reviews: [
      rv("hsu_amy", 5, "Sep 2026", "Cheap but real UGREEN quality. Bought three."),
      rv("tommy.l", 4, "Aug 2026", "Fine for the price. A little short."),
      rv("ching", 5, "Aug 2026", "Fast charges my iPhone 15 no problem."),
      rv("roy_c", 4, "Jul 2026", "Works well. Packaging was a bit crushed."),
    ],
  },
  {
    id: "lo-apple-lightning", tier: "low", title: "Apple USB-C to Lightning Cable", model: "USB-C to Lightning · 1 m · new",
    price: 450, referencePrice: 590, image: IMG.cableWhite, condition: "A",
    keySpec: "20 W fast charge", secondarySpec: "For iPhone 14 and older",
    seller: "portside_tw", sellerRating: 4.9, sellerReviews: 812, warranty: "14-day shop warranty",
    location: "Taipei · Zhongshan", sold: 1520,
    highlights: ["Genuine Apple, sealed", "Fast-charges Lightning iPhones", "Official replacement"],
    caveat: "Lightning plug only — will not fit iPhone 15 or newer",
    profileFit: { balanced: 6, performance: 6, longevity: 7, value: 5 },
    reviews: [
      rv("kuo.jj", 5, "Aug 2026", "Replaced my frayed original. Perfect."),
      rv("sophie_w", 3, "Aug 2026", "Good cable but I ordered by mistake — my new phone is USB-C.", "wrong connector for newer iPhones"),
      rv("dan.h", 5, "Jul 2026", "Genuine, fast shipping."),
      rv("lin_yun", 4, "Jun 2026", "Fine. Same as the one in the box."),
    ],
  },
  {
    id: "lo-samsung-100w", tier: "low", title: "Samsung 5A USB-C Cable 100W", model: "USB-C to USB-C · 1.8 m · open box",
    price: 320, referencePrice: 490, image: IMG.cableAdapters, condition: "B",
    keySpec: "100 W charging", secondarySpec: "1.8 m, rubber jacket",
    seller: "cell_depot", sellerRating: 4.7, sellerReviews: 298, warranty: "7-day return",
    location: "New Taipei · Xinzhuang", sold: 760,
    highlights: ["Open box, never used", "Long 1.8 m cable", "Works with iPhone 15/16"],
    caveat: "Box opened, packaging slightly damaged",
    profileFit: { balanced: 8, performance: 8, longevity: 7, value: 8 },
    reviews: [
      rv("bo_yang", 4, "Aug 2026", "Box was opened but cable looked unused. Works fine."),
      rv("nina.t", 5, "Jul 2026", "Great price for a 100 W cable."),
      rv("frank_h", 4, "Jul 2026", "Rubber jacket tangles a bit. Otherwise good."),
      rv("cc.lee", 4, "Jun 2026", "Does what it says."),
    ],
  },
  {
    id: "lo-apple-60w-openbox", tier: "low", title: "Apple 60W USB-C Charge Cable", model: "USB-C to USB-C · 1 m · open box",
    price: 250, referencePrice: 390, image: IMG.cableCharger, condition: "B",
    keySpec: "60 W charging", secondarySpec: "Woven braid, 1 m",
    seller: "portside_tw", sellerRating: 4.9, sellerReviews: 812, warranty: "14-day shop warranty",
    location: "Taipei · Zhongshan", sold: 980,
    highlights: ["Genuine Apple from an iPhone box", "Enough for any iPhone", "Cheapest genuine option"],
    caveat: "Unboxed spare, no retail packaging",
    profileFit: { balanced: 8, performance: 6, longevity: 8, value: 9 },
    reviews: [
      rv("vivian.c", 5, "Sep 2026", "Came in a plain bag but it's the real Apple cable."),
      rv("steve_l", 4, "Aug 2026", "Good value if you don't need a laptop charger."),
      rv("ann_h", 5, "Aug 2026", "Clean, like new."),
      rv("wu.jason", 4, "Jul 2026", "Fine for my iPhone 15."),
    ],
  },
  {
    id: "lo-anker-lightning", tier: "low", title: "Anker PowerLine III USB-C to Lightning", model: "USB-C to Lightning · 0.9 m · new",
    price: 350, referencePrice: 490, image: IMG.cableOrange, condition: "A",
    keySpec: "20 W fast charge", secondarySpec: "MFi certified, 0.9 m",
    seller: "volt_house", sellerRating: 4.8, sellerReviews: 534, warranty: "14-day shop warranty",
    location: "Taipei · Da'an", sold: 640,
    highlights: ["Apple MFi certified", "Tough jacket", "Cheaper than Apple's own"],
    caveat: "Lightning plug only — will not fit iPhone 15 or newer",
    profileFit: { balanced: 6, performance: 6, longevity: 8, value: 6 },
    reviews: [
      rv("mandy", 5, "Aug 2026", "Sturdier than the Apple one."),
      rv("yh.tseng", 4, "Jul 2026", "Good, but check your phone port first."),
      rv("jerry_c", 5, "Jul 2026", "Works with CarPlay too."),
      rv("liz", 3, "Jun 2026", "Didn't realise it wouldn't fit my 15. Returned it.", "wrong connector for newer iPhones"),
    ],
  },
  {
    id: "lo-mophie", tier: "low", title: "mophie USB-C Charge Cable", model: "USB-C to USB-C · 1.5 m · new",
    price: 290, referencePrice: 420, image: IMG.cableHub, condition: "A",
    keySpec: "60 W charging", secondarySpec: "Braided, 1.5 m",
    seller: "gearloop", sellerRating: 4.6, sellerReviews: 377, warranty: "7-day return",
    location: "Taichung · West", sold: 430,
    highlights: ["Sold in Apple stores", "Mid-length 1.5 m", "Soft braid"],
    caveat: "Not rated for fast laptop charging",
    profileFit: { balanced: 7, performance: 6, longevity: 7, value: 8 },
    reviews: [
      rv("karen.y", 4, "Aug 2026", "Nice feel. Does the job."),
      rv("paul_t", 4, "Jul 2026", "Charges my phone fine."),
      rv("sherry", 3, "Jul 2026", "Plug is a bit loose in my case's cut-out.", "loose fit with some cases"),
      rv("owen.l", 5, "Jun 2026", "Good length for the car."),
    ],
  },
  {
    id: "lo-generic-3m", tier: "low", title: "Braided USB-C Cable 3 m", model: "USB-C to USB-C · 3 m · new",
    price: 180, referencePrice: 280, image: IMG.cableAdapters, condition: "A",
    keySpec: "60 W charging", secondarySpec: "Very long, 3 m",
    seller: "deal_corner", sellerRating: 4.2, sellerReviews: 96, warranty: "No warranty",
    location: "Kaohsiung · Zuoying", sold: 520,
    highlights: ["Reaches across a room", "Cheap", "Braided"],
    caveat: "Sold as-is, no returns",
    profileFit: { balanced: 5, performance: 5, longevity: 5, value: 8 },
    reviews: [
      rv("ming", 4, "Aug 2026", "Long and cheap. Charging is a bit slow."),
      rv("tina_h", 2, "Jul 2026", "Stopped fast charging after two weeks.", "fast charging stopped working"),
      rv("lu.chen", 4, "Jul 2026", "OK for the price."),
      rv("bob_w", 3, "Jun 2026", "It works. Feels thin."),
    ],
  },
  {
    id: "lo-apple-240w-used", tier: "low", title: "Apple 240W USB-C Charge Cable (2 m)", model: "USB-C to USB-C · 2 m · used",
    price: 300, referencePrice: 790, image: IMG.cableWhite, condition: "C",
    keySpec: "240 W charging", secondarySpec: "Woven braid, 2 m",
    seller: "deal_corner", sellerRating: 4.3, sellerReviews: 96, warranty: "No warranty",
    location: "Kaohsiung · Zuoying", sold: 70,
    highlights: ["Genuine Apple", "Long 2 m", "Big discount"],
    caveat: "Used — visible fraying near one plug, sold as-is",
    profileFit: { balanced: 5, performance: 8, longevity: 4, value: 7 },
    reviews: [
      rv("jay.k", 4, "Aug 2026", "Works, but the fraying is real. Fine as a spare."),
      rv("yuki", 3, "Jul 2026", "Cheaper than new but I worry about the frayed end.", "worn and frayed"),
      rv("hank_t", 5, "Jun 2026", "Genuine and works."),
      rv("amy_l", 4, "Jun 2026", "As described."),
    ],
  },
];

/* ── MEDIUM involvement · used Bluetooth speaker ────────────────────────── */

const medium: Product[] = [
  {
    id: "md-jbl-flip6", tier: "medium", title: "JBL Flip 6", model: "Portable speaker · 2022 · used",
    price: 2650, referencePrice: 3990, image: IMG.spkJblWood, condition: "A",
    keySpec: "Battery tested 11 h", secondarySpec: "IP67 waterproof, 550 g",
    seller: "sound_lab_tw", sellerRating: 4.9, sellerReviews: 276, warranty: "14-day shop warranty",
    location: "Taipei · Da'an", sold: 184,
    highlights: ["Barely used, original box", "Registers in the JBL app", "Punchy bass for its size"],
    caveat: "Small scuff on the end cap",
    profileFit: { balanced: 10, performance: 9, longevity: 9, value: 8 },
    reviews: [
      rv("ellie.h", 5, "Sep 2026", "Looks new. Shows up in the JBL Portable app, so it's genuine."),
      rv("brian_c", 5, "Aug 2026", "Battery lasted a whole beach day."),
      rv("fang", 4, "Aug 2026", "Great sound, the scuff is tiny."),
      rv("leo.w", 5, "Jul 2026", "Seller tested it on video before shipping. Recommended."),
    ],
  },
  {
    id: "md-sony-xe300", tier: "medium", title: "Sony SRS-XE300", model: "Portable speaker · 2022 · used",
    price: 2900, referencePrice: 4490, image: IMG.spkBlack, condition: "A",
    keySpec: "Battery tested 22 h", secondarySpec: "IP67, wide sound field",
    seller: "audio_bay", sellerRating: 4.8, sellerReviews: 289, warranty: "14-day shop warranty",
    location: "Taipei · Songshan", sold: 96,
    highlights: ["Longest battery in this list", "Fills a room evenly", "Charger included"],
    caveat: "Heavier than most at 1.2 kg",
    profileFit: { balanced: 9, performance: 8, longevity: 10, value: 7 },
    reviews: [
      rv("grace_t", 5, "Aug 2026", "Battery really does go all weekend."),
      rv("andy.l", 4, "Aug 2026", "Clear sound, a bit heavy to carry around."),
      rv("sunny", 5, "Jul 2026", "Very clean unit. Fast delivery."),
      rv("michael_h", 4, "Jun 2026", "Good, bass could be stronger."),
    ],
  },
  {
    id: "md-jbl-flip6-sealed", tier: "medium", title: "JBL Flip 6 (sealed box)", model: "Portable speaker · new, sealed",
    price: 1750, referencePrice: 3990, image: IMG.spkJblBlack, condition: "A",
    keySpec: "Battery 12 h (claimed)", secondarySpec: "IP67 waterproof (claimed)",
    seller: "quickflip_deals", sellerRating: 4.6, sellerReviews: 1240, warranty: "7-day return",
    location: "Taoyuan · Zhongli", sold: 860,
    highlights: ["Sealed, never opened", "Less than half the retail price", "Ships today"],
    caveat: "Price is far below every other Flip 6",
    profileFit: { balanced: 10, performance: 10, longevity: 10, value: 10 },
    reviews: [
      rv("kelly.w", 1, "Sep 2026", "Fake. The JBL app can't find it and the logo is slightly off.", "likely counterfeit"),
      rv("jack_t", 2, "Aug 2026", "Sound is tinny and distorts at half volume. Not like my friend's real one.", "poor sound, likely counterfeit"),
      rv("pei.yu", 5, "Aug 2026", "Cheap and loud enough for my room."),
      rv("ray_c", 1, "Jul 2026", "Stopped charging after three weeks. Seller stopped replying.", "stopped charging, seller unresponsive"),
    ],
  },
  {
    id: "md-bose-flex2", tier: "medium", title: "Bose SoundLink Flex (2nd Gen)", model: "Portable speaker · 2024 · used",
    price: 3200, referencePrice: 4990, image: IMG.spkHand, condition: "A",
    keySpec: "Battery tested 12 h", secondarySpec: "IP67, auto-orientation",
    seller: "audio_bay", sellerRating: 4.8, sellerReviews: 289, warranty: "14-day shop warranty",
    location: "Taipei · Songshan", sold: 71,
    highlights: ["Clearest vocals in this list", "Newest model here", "Floats in water"],
    caveat: "Slightly over a NT$3,000 budget",
    profileFit: { balanced: 9, performance: 10, longevity: 8, value: 7 },
    reviews: [
      rv("chloe", 5, "Aug 2026", "Voices and podcasts sound amazing."),
      rv("ken.s", 5, "Aug 2026", "Like new. Seller included the strap."),
      rv("ting_w", 4, "Jul 2026", "Great sound, a little pricey used."),
      rv("harry_l", 5, "Jun 2026", "Exactly as pictured."),
    ],
  },
  {
    id: "md-marshall-emberton2", tier: "medium", title: "Marshall Emberton II", model: "Portable speaker · 2022 · used",
    price: 3450, referencePrice: 5290, image: IMG.spkMarshall, condition: "A",
    keySpec: "Battery tested 28 h", secondarySpec: "IP67, 360° sound",
    seller: "sound_lab_tw", sellerRating: 4.9, sellerReviews: 276, warranty: "14-day shop warranty",
    location: "Taipei · Da'an", sold: 58,
    highlights: ["Classic Marshall look", "Very long battery", "Metal grille, no dents"],
    caveat: "Over a NT$3,000 budget",
    profileFit: { balanced: 9, performance: 9, longevity: 10, value: 6 },
    reviews: [
      rv("sam.k", 5, "Aug 2026", "Beautiful speaker and the battery is unreal."),
      rv("julia_c", 5, "Jul 2026", "Condition is perfect."),
      rv("vic", 4, "Jul 2026", "Great, but the button is a bit fiddly."),
      rv("ho.m", 5, "Jun 2026", "Well packed, genuine."),
    ],
  },
  {
    id: "md-jbl-charge5", tier: "medium", title: "JBL Charge 5", model: "Portable speaker · 2021 · used",
    price: 2950, referencePrice: 4990, image: IMG.spkJblBlack, condition: "B",
    keySpec: "Battery tested 14 h", secondarySpec: "IP67, doubles as power bank",
    seller: "echo_store", sellerRating: 4.7, sellerReviews: 224, warranty: "14-day shop warranty",
    location: "New Taipei · Banqiao", sold: 88,
    highlights: ["Can charge your phone", "Big bass", "Registers in the JBL app"],
    caveat: "Light scratches on the body",
    profileFit: { balanced: 8, performance: 9, longevity: 8, value: 7 },
    reviews: [
      rv("zoe_h", 4, "Aug 2026", "Loud! Scratches are visible but it works perfectly."),
      rv("ethan.c", 5, "Jul 2026", "Genuine and tested."),
      rv("mia", 4, "Jul 2026", "Battery a little below new, still lasts all afternoon."),
      rv("gordon", 4, "Jun 2026", "Good deal."),
    ],
  },
  {
    id: "md-anker-motion300", tier: "medium", title: "Anker Soundcore Motion 300", model: "Portable speaker · 2023 · used",
    price: 1800, referencePrice: 2790, image: IMG.spkTable, condition: "A",
    keySpec: "Battery tested 12 h", secondarySpec: "Hi-Res wireless audio",
    seller: "value_bits", sellerRating: 4.6, sellerReviews: 165, warranty: "7-day return",
    location: "Kaohsiung · Zuoying", sold: 132,
    highlights: ["Detailed sound for the money", "App equaliser", "Compact"],
    caveat: "Bass is lighter than JBL",
    profileFit: { balanced: 8, performance: 8, longevity: 7, value: 9 },
    reviews: [
      rv("lily_w", 5, "Aug 2026", "Surprisingly clear sound at this price."),
      rv("tony.c", 4, "Jul 2026", "Good, bass is modest."),
      rv("rita", 4, "Jul 2026", "Clean, came with cable."),
      rv("james_l", 4, "Jun 2026", "Nice for a desk."),
    ],
  },
  {
    id: "md-ue-wonderboom3", tier: "medium", title: "UE Wonderboom 3", model: "Portable speaker · 2022 · used",
    price: 1650, referencePrice: 2690, image: IMG.spkHand, condition: "A",
    keySpec: "Battery tested 13 h", secondarySpec: "Floats, drop-proof",
    seller: "echo_store", sellerRating: 4.7, sellerReviews: 224, warranty: "7-day return",
    location: "New Taipei · Banqiao", sold: 104,
    highlights: ["Tough and waterproof", "Great for outdoors", "Very portable"],
    caveat: "Sound is less full indoors",
    profileFit: { balanced: 8, performance: 6, longevity: 8, value: 9 },
    reviews: [
      rv("abby", 5, "Aug 2026", "Took it kayaking, survived a dunk."),
      rv("wei_l", 4, "Jul 2026", "Fine outdoors, a bit thin inside."),
      rv("ricky", 4, "Jul 2026", "As described."),
      rv("jo.h", 5, "Jun 2026", "Cute and loud."),
    ],
  },
  {
    id: "md-bose-micro", tier: "medium", title: "Bose SoundLink Micro", model: "Portable speaker · 2019 · used",
    price: 1500, referencePrice: 2990, image: IMG.spkBlack, condition: "B",
    keySpec: "Battery tested 4.5 h", secondarySpec: "IP67, strap mount",
    seller: "gadget_rack", sellerRating: 4.5, sellerReviews: 134, warranty: "7-day return",
    location: "Taichung · West", sold: 61,
    highlights: ["Clips onto a bag", "Clear sound for its size", "Cheap Bose"],
    caveat: "Battery down to about 4.5 hours",
    profileFit: { balanced: 6, performance: 7, longevity: 4, value: 8 },
    reviews: [
      rv("nana", 4, "Aug 2026", "Small but nice sound."),
      rv("philip_c", 2, "Jul 2026", "Battery died after about 3 hours on the first day.", "battery much shorter than listed"),
      rv("susan.t", 4, "Jul 2026", "Fine for the shower."),
      rv("ian", 3, "Jun 2026", "OK. Rubber is a bit sticky.", "worn rubber finish"),
    ],
  },
  {
    id: "md-sony-xb13", tier: "medium", title: "Sony SRS-XB13", model: "Portable speaker · 2021 · used",
    price: 1150, referencePrice: 1790, image: IMG.spkTable, condition: "B",
    keySpec: "Battery tested 14 h", secondarySpec: "IP67, strap",
    seller: "gadget_rack", sellerRating: 4.5, sellerReviews: 134, warranty: "7-day return",
    location: "Taichung · West", sold: 90,
    highlights: ["Cheapest with a return window", "Long battery", "Tiny"],
    caveat: "Sound is small — fine for one person",
    profileFit: { balanced: 6, performance: 5, longevity: 7, value: 8 },
    reviews: [
      rv("becky", 4, "Aug 2026", "Great value, small sound."),
      rv("will.h", 4, "Jul 2026", "Does the job for my desk."),
      rv("chu", 4, "Jul 2026", "Good battery."),
      rv("maggie", 3, "Jun 2026", "Quieter than I hoped.", "quiet for a room"),
    ],
  },
  {
    id: "md-jbl-go3", tier: "medium", title: "JBL Go 3", model: "Mini speaker · 2021 · used",
    price: 950, referencePrice: 1490, image: IMG.spkJblWood, condition: "A",
    keySpec: "Battery tested 5 h", secondarySpec: "IP67, pocket size",
    seller: "echo_store", sellerRating: 4.7, sellerReviews: 224, warranty: "7-day return",
    location: "New Taipei · Banqiao", sold: 210,
    highlights: ["Smallest and cheapest", "Genuine JBL", "Good for a desk"],
    caveat: "Short battery and small sound",
    profileFit: { balanced: 6, performance: 4, longevity: 5, value: 9 },
    reviews: [
      rv("lucy_c", 4, "Aug 2026", "Cute, loud enough for my room."),
      rv("sean", 4, "Jul 2026", "Good as a gift."),
      rv("teresa.h", 5, "Jul 2026", "Genuine, clean."),
      rv("adam", 3, "Jun 2026", "Battery is short.", "short battery"),
    ],
  },
  {
    id: "md-marshall-willen", tier: "medium", title: "Marshall Willen", model: "Mini speaker · 2021 · used",
    price: 1400, referencePrice: 2590, image: IMG.spkMarshall, condition: "C",
    keySpec: "Battery tested 11 h", secondarySpec: "IP67, strap",
    seller: "value_bits", sellerRating: 4.3, sellerReviews: 165, warranty: "No warranty",
    location: "Kaohsiung · Zuoying", sold: 37,
    highlights: ["Marshall style, cheap", "Decent battery", "Clips anywhere"],
    caveat: "Sold as-is — strap cracked, clear wear",
    profileFit: { balanced: 4, performance: 6, longevity: 4, value: 7 },
    reviews: [
      rv("vera", 3, "Aug 2026", "Works, but it's more worn than the photos.", "more worn than pictured"),
      rv("kai.w", 4, "Jul 2026", "Sound is fine for the price."),
      rv("grant", 2, "Jul 2026", "Crackles at full volume.", "crackling at high volume"),
      rv("olivia", 4, "Jun 2026", "OK for the price."),
    ],
  },
];

/* ── HIGH involvement · used iPhone ─────────────────────────────────────── */

const high: Product[] = [
  {
    id: "hi-15-128", tier: "high", title: "iPhone 15", model: "128 GB · 2023 · unlocked · used",
    price: 21500, referencePrice: 29900, image: IMG.ipTable, condition: "A",
    keySpec: "Battery health 94%", secondarySpec: "USB-C, Dynamic Island",
    seller: "renew_tech", sellerRating: 4.9, sellerReviews: 233, warranty: "14-day shop warranty",
    location: "Taipei · Xinyi", sold: 71,
    highlights: ["All original parts (checked in Settings)", "No scratches on the screen", "Box and cable included"],
    caveat: "128 GB fills quickly if you shoot lots of video",
    profileFit: { balanced: 10, performance: 8, longevity: 9, value: 8 },
    reviews: [
      rv("claire.w", 5, "Sep 2026", "Parts & Service page shows everything genuine. Battery as stated."),
      rv("jimmy_h", 5, "Aug 2026", "Looks brand new. Face ID works perfectly."),
      rv("yating", 4, "Aug 2026", "Great phone, box was a bit worn."),
      rv("louis.c", 5, "Jul 2026", "Seller sent a video of the battery page before I paid."),
    ],
  },
  {
    id: "hi-15pro-256", tier: "high", title: "iPhone 15 Pro", model: "256 GB · 2023 · unlocked · used",
    price: 27900, referencePrice: 39900, image: IMG.ip15Pro, condition: "A",
    keySpec: "Battery health 91%", secondarySpec: "Titanium, 3× telephoto",
    seller: "certified_refurb", sellerRating: 4.8, sellerReviews: 312, warranty: "14-day shop warranty",
    location: "Taipei · Nangang", sold: 44,
    highlights: ["Pro camera with 3× zoom", "256 GB", "All original parts"],
    caveat: "Above a NT$25,000 budget",
    profileFit: { balanced: 9, performance: 10, longevity: 9, value: 6 },
    reviews: [
      rv("patrick", 5, "Aug 2026", "Camera is amazing. Clean unit."),
      rv("hsin.yi", 5, "Aug 2026", "Genuine parts, battery 91% as listed."),
      rv("oscar_l", 4, "Jul 2026", "Great, just expensive."),
      rv("rebecca", 5, "Jun 2026", "Excellent seller."),
    ],
  },
  {
    id: "hi-15pro-bargain", tier: "high", title: "iPhone 15 Pro (like new)", model: "256 GB · 2023 · unlocked · used",
    price: 19900, referencePrice: 39900, image: IMG.ipHand, condition: "A",
    keySpec: "Battery health 100%", secondarySpec: "Titanium, 3× telephoto",
    seller: "quick_swap", sellerRating: 4.6, sellerReviews: 310, warranty: "7-day return",
    location: "Taoyuan · Zhongli", sold: 52,
    highlights: ["Pro model at a normal-iPhone price", "Battery shows 100%", "Like-new screen"],
    caveat: "Much cheaper than other 15 Pro listings",
    profileFit: { balanced: 10, performance: 10, longevity: 10, value: 10 },
    reviews: [
      rv("allen.t", 1, "Sep 2026", "Settings says 'Unknown part' for the battery — it's a non-genuine replacement. That's why it shows 100%.", "non-genuine battery"),
      rv("joyce_h", 2, "Aug 2026", "Face ID stopped working after the first iOS update.", "Face ID failed after update"),
      rv("dave.w", 5, "Aug 2026", "Looks perfect and was a great price."),
      rv("sabrina", 2, "Jul 2026", "Screen is a replacement — colours look off next to my friend's.", "non-genuine screen"),
    ],
  },
  {
    id: "hi-14-128", tier: "high", title: "iPhone 14", model: "128 GB · 2022 · unlocked · used",
    price: 16800, referencePrice: 24900, image: IMG.ipWhite, condition: "A",
    keySpec: "Battery health 90%", secondarySpec: "Lightning, dual camera",
    seller: "renew_tech", sellerRating: 4.9, sellerReviews: 233, warranty: "14-day shop warranty",
    location: "Taipei · Xinyi", sold: 88,
    highlights: ["All original parts", "Clean screen and frame", "Good value"],
    caveat: "Lightning port, and a year fewer of iOS updates",
    profileFit: { balanced: 9, performance: 7, longevity: 7, value: 9 },
    reviews: [
      rv("fiona", 5, "Aug 2026", "Great condition, genuine parts."),
      rv("tom.l", 4, "Aug 2026", "Solid phone. Battery drains a bit faster than new."),
      rv("amber_c", 5, "Jul 2026", "Seller very honest about the condition."),
      rv("howard", 4, "Jun 2026", "Good value."),
    ],
  },
  {
    id: "hi-16-128", tier: "high", title: "iPhone 16", model: "128 GB · 2024 · unlocked · used",
    price: 26500, referencePrice: 29900, image: IMG.ipTable, condition: "A",
    keySpec: "Battery health 99%", secondarySpec: "USB-C, Camera Control",
    seller: "certified_refurb", sellerRating: 4.8, sellerReviews: 312, warranty: "14-day shop warranty",
    location: "Taipei · Nangang", sold: 23,
    highlights: ["Newest model here", "Battery nearly new", "Longest iOS support"],
    caveat: "Above a NT$25,000 budget and close to the new price",
    profileFit: { balanced: 9, performance: 9, longevity: 10, value: 5 },
    reviews: [
      rv("cindy.l", 5, "Aug 2026", "Basically new."),
      rv("nick_h", 4, "Aug 2026", "Great phone, but only a bit cheaper than buying new."),
      rv("eva", 5, "Jul 2026", "Perfect condition."),
      rv("wang.p", 5, "Jun 2026", "Fast shipping, genuine."),
    ],
  },
  {
    id: "hi-15plus-128", tier: "high", title: "iPhone 15 Plus", model: "128 GB · 2023 · unlocked · used",
    price: 22900, referencePrice: 31900, image: IMG.ip12Close, condition: "A",
    keySpec: "Battery health 96%", secondarySpec: "6.7-inch screen, USB-C",
    seller: "certified_refurb", sellerRating: 4.7, sellerReviews: 312, warranty: "14-day shop warranty",
    location: "Taipei · Nangang", sold: 30,
    highlights: ["Biggest battery life here", "Large screen", "All original parts"],
    caveat: "Large and heavier in the hand",
    profileFit: { balanced: 8, performance: 8, longevity: 9, value: 7 },
    reviews: [
      rv("irene", 5, "Aug 2026", "Battery lasts two days for me."),
      rv("max.c", 4, "Jul 2026", "Big phone, great condition."),
      rv("tracy_w", 4, "Jul 2026", "Good, small mark on the back."),
      rv("ben", 5, "Jun 2026", "As described."),
    ],
  },
  {
    id: "hi-14pro-256", tier: "high", title: "iPhone 14 Pro", model: "256 GB · 2022 · unlocked · used",
    price: 22800, referencePrice: 33900, image: IMG.ip15Pro, condition: "B",
    keySpec: "Battery health 87%", secondarySpec: "Pro camera, 256 GB",
    seller: "office_cycle", sellerRating: 4.6, sellerReviews: 141, warranty: "7-day return",
    location: "Taichung · Xitun", sold: 39,
    highlights: ["Pro camera", "256 GB", "Always-on display"],
    caveat: "Hairline scratch on the frame, battery at 87%",
    profileFit: { balanced: 8, performance: 9, longevity: 7, value: 7 },
    reviews: [
      rv("kathy", 4, "Aug 2026", "Scratch is barely visible. Camera is great."),
      rv("eric.h", 4, "Jul 2026", "Battery is OK, not great."),
      rv("vanessa", 5, "Jul 2026", "Genuine parts."),
      rv("gary_t", 3, "Jun 2026", "Took a week to ship.", "slow shipping"),
    ],
  },
  {
    id: "hi-14plus-256", tier: "high", title: "iPhone 14 Plus", model: "256 GB · 2022 · unlocked · used",
    price: 19500, referencePrice: 28900, image: IMG.ipWhite, condition: "B",
    keySpec: "Battery health 88%", secondarySpec: "6.7-inch screen, 256 GB",
    seller: "office_cycle", sellerRating: 4.6, sellerReviews: 141, warranty: "7-day return",
    location: "Taichung · Xitun", sold: 27,
    highlights: ["Large screen", "256 GB", "Long battery life"],
    caveat: "Light scuffs on the back glass",
    profileFit: { balanced: 7, performance: 7, longevity: 7, value: 8 },
    reviews: [
      rv("leah", 4, "Aug 2026", "Scuffs as described, works great."),
      rv("roger.c", 4, "Jul 2026", "Good big phone."),
      rv("penny", 4, "Jul 2026", "Fine."),
      rv("sid", 5, "Jun 2026", "Great value for 256 GB."),
    ],
  },
  {
    id: "hi-13-128", tier: "high", title: "iPhone 13", model: "128 GB · 2021 · unlocked · used",
    price: 13200, referencePrice: 19900, image: IMG.ip12Table, condition: "A",
    keySpec: "Battery health 89%", secondarySpec: "Lightning, dual camera",
    seller: "certified_refurb", sellerRating: 4.8, sellerReviews: 312, warranty: "14-day shop warranty",
    location: "Taipei · Nangang", sold: 102,
    highlights: ["Cheapest in good condition", "All original parts", "Still gets iOS updates"],
    caveat: "Older chip and fewer years of updates left",
    profileFit: { balanced: 8, performance: 6, longevity: 6, value: 9 },
    reviews: [
      rv("zhao", 5, "Aug 2026", "Great budget phone, genuine."),
      rv("lara_c", 4, "Aug 2026", "Works well, battery is fine."),
      rv("hugo", 4, "Jul 2026", "Good condition."),
      rv("molly.w", 5, "Jun 2026", "Honest seller."),
    ],
  },
  {
    id: "hi-13mini-128", tier: "high", title: "iPhone 13 mini", model: "128 GB · 2021 · unlocked · used",
    price: 12800, referencePrice: 18900, image: IMG.ipWood, condition: "B",
    keySpec: "Battery health 85%", secondarySpec: "5.4-inch, one-hand size",
    seller: "office_cycle", sellerRating: 4.5, sellerReviews: 141, warranty: "7-day return",
    location: "Taichung · Xitun", sold: 45,
    highlights: ["Smallest iPhone here", "Fits any pocket", "Cheap"],
    caveat: "Small battery at 85% — needs a mid-day charge",
    profileFit: { balanced: 6, performance: 6, longevity: 5, value: 8 },
    reviews: [
      rv("anna", 4, "Aug 2026", "Love the size."),
      rv("ted.h", 2, "Jul 2026", "Battery barely lasts until lunch.", "weak battery"),
      rv("coco", 4, "Jul 2026", "OK condition."),
      rv("ming.l", 4, "Jun 2026", "Works fine."),
    ],
  },
  {
    id: "hi-se3-128", tier: "high", title: "iPhone SE (3rd gen)", model: "128 GB · 2022 · unlocked · used",
    price: 10200, referencePrice: 14900, image: IMG.ipWhite, condition: "A",
    keySpec: "Battery health 95%", secondarySpec: "Touch ID, 4.7-inch",
    seller: "renew_tech", sellerRating: 4.7, sellerReviews: 233, warranty: "14-day shop warranty",
    location: "Taipei · Xinyi", sold: 64,
    highlights: ["Cheapest iPhone here", "Touch ID home button", "Clean condition"],
    caveat: "Small old-style screen and a basic camera",
    profileFit: { balanced: 6, performance: 4, longevity: 7, value: 9 },
    reviews: [
      rv("helen", 5, "Aug 2026", "Perfect for my mum."),
      rv("lee.w", 4, "Aug 2026", "Small screen but fast."),
      rv("tim", 4, "Jul 2026", "Camera is average."),
      rv("cara", 5, "Jun 2026", "Like new."),
    ],
  },
  {
    id: "hi-12-64", tier: "high", title: "iPhone 12", model: "64 GB · 2020 · unlocked · used",
    price: 10500, referencePrice: 15900, image: IMG.ip12Close, condition: "C",
    keySpec: "Battery health 78%", secondarySpec: "64 GB, Lightning",
    seller: "quick_swap", sellerRating: 4.2, sellerReviews: 310, warranty: "No warranty",
    location: "Taoyuan · Zhongli", sold: 33,
    highlights: ["Low price", "Unlocked", "OLED screen"],
    caveat: "Sold as-is — 78% battery and a chipped corner",
    profileFit: { balanced: 3, performance: 4, longevity: 2, value: 7 },
    reviews: [
      rv("jeff", 3, "Aug 2026", "Works, but battery needs replacing soon.", "worn battery"),
      rv("diana.c", 2, "Jul 2026", "Chip is worse than the photo showed.", "more damage than pictured"),
      rv("kurt", 4, "Jul 2026", "Fine as a backup phone."),
      rv("yvonne", 3, "Jun 2026", "Only 64 GB, fills fast.", "small storage"),
    ],
  },
];

export const catalogue: Record<InvolvementTier, Product[]> = { low, medium, high };

export function poolFor(tier: InvolvementTier): Product[] {
  return catalogue[tier];
}

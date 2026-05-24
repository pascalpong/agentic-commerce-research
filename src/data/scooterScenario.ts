import type { Scenario } from "@/src/types";

export const scooterScenario: Scenario = {
  id: "taipei-student-commuter",
  title: "Taipei commuter scooter search",
  participantGoal:
    "Choose a reliable used scooter for a Taipei Tech student commuting between Da'an, Zhongshan, and campus.",
  constraints: [
    "Budget: NT$35,000-55,000",
    "Preferred age: 2018 or newer",
    "Mileage target: under 45,000 km",
    "Avoid unresolved crash history, oil-burning complaints, and unclear ownership transfer",
    "Viewing windows: Tue/Thu evening or Saturday afternoon"
  ],
  studyNotes: [
    "Prototype uses fictionalized dealer names and curated source snapshots.",
    "L4 contact and negotiation are simulated only.",
    "Final purchase approval always remains with the participant."
  ],
  listings: [
    {
      id: "cygnus-2019-shilin",
      model: "Yamaha Cygnus X 125",
      year: 2019,
      price: 52000,
      mileage: 31800,
      location: "Shilin",
      dealer: "Shilin Mobility Lab",
      dealerScore: 84,
      condition: "Clean exterior, documented belt service, minor right-panel scrape",
      titleStatus: "Clear",
      benchmark: "Fair range",
      tags: ["ABS", "service record", "popular commuter"],
      color: "#1f7a8c"
    },
    {
      id: "jet-2020-yonghe",
      model: "SYM Jet S 125",
      year: 2020,
      price: 47500,
      mileage: 28400,
      location: "Yonghe",
      dealer: "Yonghe Rider Co.",
      dealerScore: 62,
      condition: "Low mileage claim, aftermarket exhaust, no written warranty shown",
      titleStatus: "Needs verification",
      benchmark: "Below range",
      tags: ["low mileage", "aftermarket parts", "verify warranty"],
      color: "#8a6f22"
    },
    {
      id: "gp-2018-banciao",
      model: "Kymco GP 125",
      year: 2018,
      price: 36800,
      mileage: 42100,
      location: "Banqiao",
      dealer: "Banqiao Used Moto",
      dealerScore: 71,
      condition: "Commuter wear, recent tires, conservative price for mileage",
      titleStatus: "Clear",
      benchmark: "Fair range",
      tags: ["budget pick", "recent tires", "higher mileage"],
      color: "#586f4d"
    },
    {
      id: "many-2017-wanhua",
      model: "Kymco Many 110",
      year: 2017,
      price: 29800,
      mileage: 19700,
      location: "Wanhua",
      dealer: "Wanhua Scooter Mart",
      dealerScore: 45,
      condition: "Very low mileage claim, unclear maintenance, seller pushes same-day deposit",
      titleStatus: "Unknown",
      benchmark: "Suspiciously low",
      tags: ["deposit pressure", "mileage mismatch", "small frame"],
      color: "#a04b37"
    },
    {
      id: "bon-2021-zhongshan",
      model: "PGO Bon 125",
      year: 2021,
      price: 54500,
      mileage: 24600,
      location: "Zhongshan",
      dealer: "Guanghua Commuter Garage",
      dealerScore: 78,
      condition: "Good photos, smooth idle video, slightly high price for market",
      titleStatus: "Clear",
      benchmark: "High for mileage",
      tags: ["newer model", "idle video", "price negotiate"],
      color: "#315c8c"
    }
  ],
  evidence: [
    {
      id: "ev-001",
      listingId: "cygnus-2019-shilin",
      source: "591",
      title: "Listing snapshot: Cygnus X 2019",
      excerpt:
        "Advertised at NT$52,000 with 31,800 km, clear transfer documents, belt and rollers replaced at 29,000 km.",
      signal: "positive",
      confidence: "high"
    },
    {
      id: "ev-002",
      listingId: "cygnus-2019-shilin",
      source: "Mobile01",
      title: "Model pattern: Cygnus X maintenance",
      excerpt:
        "Owners report strong parts availability; common checks include front fork seepage, belt wear, and idle vibration after 30,000 km.",
      signal: "neutral",
      confidence: "medium"
    },
    {
      id: "ev-003",
      listingId: "cygnus-2019-shilin",
      source: "FB group",
      title: "Dealer reputation mention",
      excerpt:
        "Two recent posts mention Shilin Mobility Lab honoring short warranty repairs; one complaint about slow message replies.",
      signal: "positive",
      confidence: "medium"
    },
    {
      id: "ev-004",
      listingId: "jet-2020-yonghe",
      source: "591",
      title: "Listing snapshot: Jet S 2020",
      excerpt:
        "Advertised below nearby comparables at NT$47,500. Photos show aftermarket exhaust and missing close-up of engine number.",
      signal: "warning",
      confidence: "high"
    },
    {
      id: "ev-005",
      listingId: "jet-2020-yonghe",
      source: "PTT",
      title: "Forum discussion: Jet S modifications",
      excerpt:
        "Riders warn that modified exhaust listings should be checked for noise tickets, emissions compliance, and hard riding.",
      signal: "warning",
      confidence: "medium"
    },
    {
      id: "ev-006",
      listingId: "jet-2020-yonghe",
      source: "FB group",
      title: "Dealer fee comments",
      excerpt:
        "Three comments mention unexpected document handling fees at pickup. None mention unresolved mechanical problems.",
      signal: "warning",
      confidence: "medium"
    },
    {
      id: "ev-007",
      listingId: "gp-2018-banciao",
      source: "591",
      title: "Listing snapshot: Kymco GP 2018",
      excerpt:
        "NT$36,800 with 42,100 km. New tires and battery listed; photos show faded plastics but no obvious crash damage.",
      signal: "neutral",
      confidence: "high"
    },
    {
      id: "ev-008",
      listingId: "gp-2018-banciao",
      source: "Mobile01",
      title: "Model pattern: GP 125",
      excerpt:
        "Commonly described as simple and cheap to maintain; buyer should inspect suspension noise and cold-start stability.",
      signal: "positive",
      confidence: "medium"
    },
    {
      id: "ev-009",
      listingId: "gp-2018-banciao",
      source: "Inspection note",
      title: "Price benchmark",
      excerpt:
        "Price is consistent with 2018 GP listings above 40,000 km. Not a bargain, but not inflated for the condition shown.",
      signal: "neutral",
      confidence: "high"
    },
    {
      id: "ev-010",
      listingId: "many-2017-wanhua",
      source: "591",
      title: "Listing snapshot: Many 110",
      excerpt:
        "NT$29,800 with only 19,700 km. Odometer photo is low resolution and service history is not shown.",
      signal: "warning",
      confidence: "high"
    },
    {
      id: "ev-011",
      listingId: "many-2017-wanhua",
      source: "FB group",
      title: "Dealer warning cluster",
      excerpt:
        "Multiple comments warn about pressure to reserve by transfer before inspection and unclear post-sale warranty language.",
      signal: "critical",
      confidence: "medium"
    },
    {
      id: "ev-012",
      listingId: "many-2017-wanhua",
      source: "PTT",
      title: "Model fit discussion",
      excerpt:
        "Many 110 is convenient for short urban trips, but several riders say it feels cramped for taller riders and longer commutes.",
      signal: "neutral",
      confidence: "medium"
    },
    {
      id: "ev-013",
      listingId: "bon-2021-zhongshan",
      source: "Dealer page",
      title: "Dealer media: Bon 125 idle video",
      excerpt:
        "Dealer page includes a 30-second idle video, tire close-ups, and transfer-document photo with personal data masked.",
      signal: "positive",
      confidence: "high"
    },
    {
      id: "ev-014",
      listingId: "bon-2021-zhongshan",
      source: "Inspection note",
      title: "Price benchmark",
      excerpt:
        "NT$54,500 is about NT$4,000-6,000 above similar Bon 125 listings with comparable mileage.",
      signal: "warning",
      confidence: "high"
    },
    {
      id: "ev-015",
      listingId: "bon-2021-zhongshan",
      source: "Mobile01",
      title: "Model pattern: PGO Bon",
      excerpt:
        "Owners praise comfort and storage; parts availability is acceptable but not as universal as Yamaha or Kymco.",
      signal: "neutral",
      confidence: "medium"
    }
  ]
};

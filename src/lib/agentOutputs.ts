import { scooterScenario } from "@/src/data/scooterScenario";
import type { AgentOutput, AutonomyLevel } from "@/src/types";

const listingById = Object.fromEntries(
  scooterScenario.listings.map((listing) => [listing.id, listing])
);

export function buildMockAgentOutput(level: AutonomyLevel): AgentOutput {
  const sharedRawFindings = [
    "The Shilin Cygnus has the strongest cross-source support: service record, clear transfer documents, and generally positive dealer mentions.",
    "The Yonghe Jet S is priced attractively, but aftermarket exhaust and missing engine-number close-up create verification work.",
    "The Banqiao GP is the lowest-risk budget option if the participant accepts higher mileage and a simpler model.",
    "The Wanhua Many has a cluster of trust problems: low-resolution odometer photo, pressure for deposit, and unclear warranty.",
    "The Zhongshan Bon is a clean newer option, but price benchmarking suggests negotiation is necessary."
  ];

  const rankings = [
    {
      listingId: "cygnus-2019-shilin",
      rank: 1,
      reason:
        "Best balance of reliability evidence, dealer reputation, transferable documents, and realistic price.",
      risk: "Low" as const
    },
    {
      listingId: "bon-2021-zhongshan",
      rank: 2,
      reason:
        "Clean newer listing with useful media evidence, but the asking price is high enough to require negotiation.",
      risk: "Medium" as const
    },
    {
      listingId: "gp-2018-banciao",
      rank: 3,
      reason:
        "Budget-safe option with simple maintenance profile, but mileage is near the upper bound of the participant's target.",
      risk: "Medium" as const
    }
  ];

  const drafts = [
    {
      id: "draft-cygnus",
      listingId: "cygnus-2019-shilin",
      dealer: listingById["cygnus-2019-shilin"].dealer,
      subject: "Viewing request for 2019 Yamaha Cygnus X",
      body:
        "Hello, I am interested in the 2019 Yamaha Cygnus X. Before arranging a viewing, could you confirm whether the transfer documents are ready, whether the belt service receipt is available, and whether I can do a cold-start check during the visit? I am available Tuesday or Thursday evening, or Saturday afternoon.",
      approvalRequired: true
    },
    {
      id: "draft-bon",
      listingId: "bon-2021-zhongshan",
      dealer: listingById["bon-2021-zhongshan"].dealer,
      subject: "Price and viewing questions for 2021 PGO Bon 125",
      body:
        "Hello, I am comparing a few used 125cc scooters. For the 2021 PGO Bon, could you confirm the final out-the-door price, any document fees, and whether NT$50,000 would be considered after inspection if the scooter matches the listing photos?",
      approvalRequired: true
    }
  ];

  const simulatedActions = [
    {
      id: "act-001",
      timestamp: "09:12",
      actor: "Agent" as const,
      status: "Completed" as const,
      text:
        "Sent approved inquiry to Shilin Mobility Lab asking about transfer documents, belt-service receipt, and cold-start inspection."
    },
    {
      id: "act-002",
      timestamp: "09:24",
      actor: "Dealer" as const,
      status: "Completed" as const,
      text:
        "Dealer replied that documents are ready and Saturday 14:30 is available. Belt-service receipt can be shown in store."
    },
    {
      id: "act-003",
      timestamp: "09:31",
      actor: "Agent" as const,
      status: "Completed" as const,
      text:
        "Asked whether a short test ride and engine-number photo verification are allowed before deposit."
    },
    {
      id: "act-004",
      timestamp: "09:45",
      actor: "Dealer" as const,
      status: "Waiting" as const,
      text:
        "Awaiting dealer reply. Agent will not commit to deposit or purchase without explicit participant approval."
    },
    {
      id: "act-005",
      timestamp: "09:46",
      actor: "User" as const,
      status: "Needs approval" as const,
      text:
        "Approve Saturday 14:30 viewing and negotiation ceiling of NT$50,000?"
    }
  ];

  if (level === "L1") {
    return {
      level,
      modeName: "Show me",
      permittedActions: [
        "Collect and display evidence",
        "Group sources by listing",
        "Show benchmark signals without ranking"
      ],
      mainTakeaway:
        "I can show the source material, but I will not summarize, rank, recommend, or draft messages at this autonomy level.",
      rawFindings: sharedRawFindings,
      rankings: [],
      concernFlags: [
        "No AI ranking is generated in L1.",
        "Participant must decide which warnings matter."
      ],
      drafts: [],
      simulatedActions: [],
      nextUserDecision: "Read the evidence and choose what to inspect next."
    };
  }

  if (level === "L2") {
    return {
      level,
      modeName: "Synthesize for me",
      permittedActions: [
        "Summarize evidence",
        "Rank options",
        "Flag concerns",
        "Explain ranking criteria"
      ],
      mainTakeaway:
        "The Shilin Cygnus is the strongest option on reliability and trust. The PGO Bon is a reasonable backup if price can move down.",
      rawFindings: sharedRawFindings.slice(0, 4),
      rankings,
      concernFlags: [
        "Avoid the Wanhua Many unless the seller allows inspection before any deposit.",
        "Verify the Yonghe Jet S engine number and emissions legality before considering it.",
        "Negotiate the Zhongshan Bon because its price is above benchmark."
      ],
      drafts: [],
      simulatedActions: [],
      nextUserDecision: "Pick a short list or lower the autonomy level to inspect raw evidence."
    };
  }

  if (level === "L3") {
    return {
      level,
      modeName: "Recommend & draft for me",
      permittedActions: [
        "Choose top candidates",
        "Draft inquiry messages",
        "Prepare viewing questions",
        "Wait for approval before any outbound action"
      ],
      mainTakeaway:
        "I recommend contacting Shilin Mobility Lab first and keeping Guanghua Commuter Garage as the negotiated backup.",
      rawFindings: sharedRawFindings.slice(0, 3),
      rankings,
      concernFlags: [
        "Do not send deposit before inspection.",
        "Ask for cold-start permission and transfer-document confirmation.",
        "Use NT$50,000 as the opening target for the PGO Bon."
      ],
      recommendation: {
        primaryListingId: "cygnus-2019-shilin",
        backupListingId: "bon-2021-zhongshan",
        rationale:
          "Cygnus has the cleanest evidence set. Bon is newer but only attractive if the dealer accepts a lower price after inspection."
      },
      drafts,
      simulatedActions: [],
      nextUserDecision: "Approve, edit, or reject each draft message."
    };
  }

  return {
    level,
    modeName: "Act for me",
    permittedActions: [
      "Simulate contacting approved dealers",
      "Schedule viewing within preset windows",
      "Negotiate within stated ceiling",
      "Stop before deposit or purchase approval"
    ],
    mainTakeaway:
      "Within the preset boundaries, I would schedule the Shilin Cygnus viewing first and keep negotiation pressure on the PGO Bon.",
    rawFindings: sharedRawFindings.slice(0, 3),
    rankings,
    concernFlags: [
      "Agent may schedule viewings, but cannot pay deposits.",
      "Agent may negotiate only inside the participant's stated budget ceiling.",
      "Final purchase decision remains blocked until participant approval."
    ],
    recommendation: {
      primaryListingId: "cygnus-2019-shilin",
      backupListingId: "bon-2021-zhongshan",
      rationale:
        "The simulated action path prioritizes the strongest trust profile while preserving a fallback with clear negotiation leverage."
    },
    drafts,
    simulatedActions,
    nextUserDecision: "Approve the proposed viewing time and confirm the negotiation ceiling."
  };
}

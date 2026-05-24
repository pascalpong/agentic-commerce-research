export type AutonomyLevel = "L1" | "L2" | "L3" | "L4";

export type Listing = {
  id: string;
  model: string;
  year: number;
  price: number;
  mileage: number;
  location: string;
  dealer: string;
  dealerScore: number;
  condition: string;
  titleStatus: "Clear" | "Needs verification" | "Unknown";
  benchmark: "Below range" | "Fair range" | "High for mileage" | "Suspiciously low";
  tags: string[];
  color: string;
};

export type EvidenceSource = "591" | "PTT" | "Mobile01" | "FB group" | "Dealer page" | "Inspection note";

export type EvidenceItem = {
  id: string;
  listingId?: string;
  source: EvidenceSource;
  title: string;
  excerpt: string;
  signal: "positive" | "neutral" | "warning" | "critical";
  confidence: "low" | "medium" | "high";
};

export type Scenario = {
  id: string;
  title: string;
  participantGoal: string;
  constraints: string[];
  studyNotes: string[];
  listings: Listing[];
  evidence: EvidenceItem[];
};

export type DraftMessage = {
  id: string;
  listingId: string;
  dealer: string;
  subject: string;
  body: string;
  approvalRequired: boolean;
};

export type SimulatedAction = {
  id: string;
  timestamp: string;
  actor: "Agent" | "Dealer" | "User";
  status: "Completed" | "Waiting" | "Blocked" | "Needs approval";
  text: string;
};

export type AgentOutput = {
  level: AutonomyLevel;
  modeName: string;
  permittedActions: string[];
  mainTakeaway: string;
  rawFindings: string[];
  rankings: Array<{
    listingId: string;
    rank: number;
    reason: string;
    risk: "Low" | "Medium" | "High";
  }>;
  concernFlags: string[];
  recommendation?: {
    primaryListingId: string;
    backupListingId: string;
    rationale: string;
  };
  drafts: DraftMessage[];
  simulatedActions: SimulatedAction[];
  nextUserDecision: string;
};

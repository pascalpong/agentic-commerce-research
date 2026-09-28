/**
 * Tab 3 engine — reads the submitted sessions in ./responses and scores them.
 *
 * Everything here is descriptive. At the planned N = 15 (45 task observations)
 * nothing in this file should be read as a significance test, and no p-values
 * are produced on purpose: a correlation over two pilot participants is a
 * picture of two people, not evidence. Every figure the dashboard renders
 * carries its own n so that stays visible.
 */

import type { AgencyLevel, InvolvementTier } from "@/src/lib/study";

/* ── the shape written by POST /api/responses ───────────────────────────── */

export type RawDecision = {
  outcome: "accepted" | "rejected" | "deferred" | string;
  productId: string | null;
  route: string;
  atMs: number;
} | null;

export type RawScenario = {
  tier: InvolvementTier;
  order: number;
  firstChosenLevel: AgencyLevel | null;
  finalLevel: AgencyLevel | null;
  levelChanges: { level: AgencyLevel; source: "chosen" | "adjusted"; atMs: number }[];
  assistantRun: boolean;
  profile: Record<string, unknown> | null;
  mandate: Record<string, unknown> | null;
  shown: string[];
  agentSelected: string | null;
  decision: RawDecision;
  purchasedIds: string[];
  cart?: string[];
  boughtOutsideShortlist: boolean | null;
  responses: Record<string, number>;
  endedAtMs: number;
};

export type RawSession = {
  participantId: string;
  participantName: string;
  completedAt: string;
  submittedAt?: string;
  design: {
    involvement: string;
    agencyLevel: string;
    tierOrder: InvolvementTier[];
    setSize: number;
    scenarioCount: number;
  };
  scenarios: RawScenario[];
  finalResponses: Record<string, number>;
  events: { kind: string; at: number; level: AgencyLevel | null; tier: InvolvementTier | null; detail?: string }[];
  /** Added by the loader, not by the client. */
  sourceFile?: string;
};

/* ── construct definitions ──────────────────────────────────────────────── */

export const constructItems = {
  control: ["ctrl_decided", "ctrl_influence", "ctrl_change"],
  risk: ["risk_financial", "risk_performance", "risk_privacy", "risk_hassle"],
  involvement: ["inv_important", "inv_matters", "inv_care", "inv_relevant"],
  convenience: ["conv_time", "conv_effort", "conv_easy"],
  trust: ["trust_competence", "trust_benevolence", "trust_integrity"],
  intention: ["pi_similar", "pi_likely", "pi_recommend"],
} as const;

export type ConstructName = keyof typeof constructItems;

export const LEVEL_VALUE: Record<AgencyLevel, number> = { L1: 1, L2: 2, L3: 3, L4: 4 };
export const TIER_VALUE: Record<InvolvementTier, number> = { low: 1, medium: 2, high: 3 };
export const TIER_ORDER: InvolvementTier[] = ["low", "medium", "high"];
export const LEVEL_ORDER: AgencyLevel[] = ["L1", "L2", "L3", "L4"];

/* ── small statistics, written out so the arithmetic is inspectable ─────── */

export const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : NaN);

export function sd(xs: number[]) {
  if (xs.length < 2) return NaN;
  const m = mean(xs);
  return Math.sqrt(xs.reduce((a, b) => a + (b - m) ** 2, 0) / (xs.length - 1));
}

/** Pearson r. Returns null rather than a number whenever it would be meaningless. */
export function corr(xs: number[], ys: number[]): number | null {
  const pairs = xs.map((x, i) => [x, ys[i]] as const).filter(([x, y]) => Number.isFinite(x) && Number.isFinite(y));
  if (pairs.length < 3) return null;
  const xm = mean(pairs.map((p) => p[0]));
  const ym = mean(pairs.map((p) => p[1]));
  let num = 0, dx = 0, dy = 0;
  for (const [x, y] of pairs) {
    num += (x - xm) * (y - ym);
    dx += (x - xm) ** 2;
    dy += (y - ym) ** 2;
  }
  if (dx === 0 || dy === 0) return null; // no variance on one side — r is undefined, not zero
  return num / Math.sqrt(dx * dy);
}

const round = (x: number, places = 2) =>
  Number.isFinite(x) ? Math.round(x * 10 ** places) / 10 ** places : NaN;

/** Mean of the items that were actually answered; NaN if none were. */
export function scoreConstruct(responses: Record<string, number>, name: ConstructName) {
  const vals = (constructItems[name] as readonly string[])
    .map((k) => responses?.[k])
    .filter((v): v is number => typeof v === "number" && Number.isFinite(v));
  return vals.length ? mean(vals) : NaN;
}

/* ── scored shapes ──────────────────────────────────────────────────────── */

export type TaskObservation = {
  participantId: string;
  participantName: string;
  tier: InvolvementTier;
  order: number;
  firstLevel: AgencyLevel | null;
  finalLevel: AgencyLevel | null;
  levelValue: number;
  moved: boolean;
  moveCount: number;
  assistantRun: boolean;
  outcome: string | null;
  route: string | null;
  accepted: boolean | null;
  purchasedCount: number;
  offSet: boolean | null;
  control: number;
  risk: number;
  involvement: number;
  riskFacets: Record<string, number>;
  /** Milliseconds from the task's first event to the survey submit. */
  durationMs: number;
  decisionMs: number | null;
  firstChoiceMs: number | null;
  responses: Record<string, number>;
};

export type ParticipantSummary = {
  id: string;
  name: string;
  completedAt: string;
  submittedAt: string | null;
  sourceFile: string;
  tierOrder: InvolvementTier[];
  tasks: TaskObservation[];
  convenience: number;
  trust: number;
  intention: number;
  mcWithoutAsking: number;
  mcApprovedOrder: number;
  meanLevel: number;
  /** Chosen level at high involvement minus at low involvement. Negative = the dial came down. */
  levelDelta: number;
  riskDelta: number;
  controlDelta: number;
  involvementDelta: number;
  totalMs: number;
  finalResponses: Record<string, number>;
  events: RawSession["events"];
};

export type Dataset = {
  participants: ParticipantSummary[];
  tasks: TaskObservation[];
  n: number;
  taskN: number;
  generatedAt: string;
  errors: string[];
};

/* ── scoring ────────────────────────────────────────────────────────────── */

function taskWindow(session: RawSession, scenario: RawScenario) {
  const start = session.events.find(
    (e) => e.kind === "scenario_start" && e.tier === scenario.tier,
  )?.at;
  const firstChoice = session.events.find(
    (e) => e.kind === "level_chosen" && e.tier === scenario.tier,
  )?.at;
  return {
    startMs: typeof start === "number" ? start : null,
    firstChoiceMs:
      typeof start === "number" && typeof firstChoice === "number" ? firstChoice - start : null,
  };
}

export function scoreSession(session: RawSession): ParticipantSummary {
  const tasks: TaskObservation[] = session.scenarios.map((s) => {
    const { startMs, firstChoiceMs } = taskWindow(session, s);
    const riskFacets: Record<string, number> = {};
    for (const k of constructItems.risk) riskFacets[k] = s.responses?.[k] ?? NaN;
    return {
      participantId: session.participantId,
      participantName: session.participantName,
      tier: s.tier,
      order: s.order,
      firstLevel: s.firstChosenLevel,
      finalLevel: s.finalLevel,
      levelValue: s.finalLevel ? LEVEL_VALUE[s.finalLevel] : NaN,
      moved: (s.levelChanges ?? []).some((c) => c.source === "adjusted"),
      moveCount: (s.levelChanges ?? []).filter((c) => c.source === "adjusted").length,
      assistantRun: !!s.assistantRun,
      outcome: s.decision?.outcome ?? null,
      route: s.decision?.route ?? null,
      accepted: s.decision ? s.decision.outcome === "accepted" : null,
      purchasedCount: (s.purchasedIds ?? []).length,
      offSet: s.boughtOutsideShortlist,
      control: scoreConstruct(s.responses, "control"),
      risk: scoreConstruct(s.responses, "risk"),
      involvement: scoreConstruct(s.responses, "involvement"),
      riskFacets,
      durationMs: startMs === null ? NaN : s.endedAtMs - startMs,
      decisionMs: s.decision && startMs !== null ? s.decision.atMs - startMs : null,
      firstChoiceMs,
      responses: s.responses ?? {},
    };
  });

  const byTier = (t: InvolvementTier) => tasks.find((x) => x.tier === t);
  const diff = (pick: (t: TaskObservation) => number) => {
    const hi = byTier("high");
    const lo = byTier("low");
    return hi && lo ? pick(hi) - pick(lo) : NaN;
  };

  return {
    id: session.participantId,
    name: session.participantName || "(no name)",
    completedAt: session.completedAt,
    submittedAt: session.submittedAt ?? null,
    sourceFile: session.sourceFile ?? "",
    tierOrder: session.design?.tierOrder ?? [],
    tasks,
    convenience: scoreConstruct(session.finalResponses, "convenience"),
    trust: scoreConstruct(session.finalResponses, "trust"),
    intention: scoreConstruct(session.finalResponses, "intention"),
    mcWithoutAsking: session.finalResponses?.mc_without_asking ?? NaN,
    mcApprovedOrder: session.finalResponses?.mc_approved_order ?? NaN,
    meanLevel: mean(tasks.map((t) => t.levelValue).filter(Number.isFinite)),
    levelDelta: diff((t) => t.levelValue),
    riskDelta: diff((t) => t.risk),
    controlDelta: diff((t) => t.control),
    involvementDelta: diff((t) => t.involvement),
    totalMs: Math.max(0, ...tasks.map((t) => (Number.isFinite(t.durationMs) ? t.durationMs : 0))),
    finalResponses: session.finalResponses ?? {},
    events: session.events ?? [],
  };
}

export function buildDataset(sessions: RawSession[], errors: string[] = []): Dataset {
  const participants = sessions
    .map(scoreSession)
    .sort((a, b) => (a.completedAt < b.completedAt ? -1 : 1));
  return {
    participants,
    tasks: participants.flatMap((p) => p.tasks),
    n: participants.length,
    taskN: participants.reduce((a, p) => a + p.tasks.length, 0),
    generatedAt: new Date().toISOString(),
    errors,
  };
}

/* ── aggregates the dashboard draws ─────────────────────────────────────── */

export type TierCell = {
  tier: InvolvementTier;
  n: number;
  level: number;
  levelSd: number;
  control: number;
  risk: number;
  involvement: number;
  acceptRate: number;
  durationMs: number;
  levelCounts: Record<AgencyLevel, number>;
};

export function byTier(tasks: TaskObservation[]): TierCell[] {
  return TIER_ORDER.map((tier) => {
    const cell = tasks.filter((t) => t.tier === tier);
    const decided = cell.filter((t) => t.accepted !== null);
    const levelCounts = { L1: 0, L2: 0, L3: 0, L4: 0 } as Record<AgencyLevel, number>;
    for (const t of cell) if (t.finalLevel) levelCounts[t.finalLevel] += 1;
    const levels = cell.map((t) => t.levelValue).filter(Number.isFinite);
    return {
      tier,
      n: cell.length,
      level: mean(levels),
      levelSd: sd(levels),
      control: mean(cell.map((t) => t.control).filter(Number.isFinite)),
      risk: mean(cell.map((t) => t.risk).filter(Number.isFinite)),
      involvement: mean(cell.map((t) => t.involvement).filter(Number.isFinite)),
      acceptRate: decided.length ? decided.filter((t) => t.accepted).length / decided.length : NaN,
      durationMs: mean(cell.map((t) => t.durationMs).filter(Number.isFinite)),
      levelCounts,
    };
  });
}

export type LevelCell = {
  level: AgencyLevel;
  n: number;
  control: number;
  risk: number;
  acceptRate: number;
};

export function byLevel(tasks: TaskObservation[]): LevelCell[] {
  return LEVEL_ORDER.map((level) => {
    const cell = tasks.filter((t) => t.finalLevel === level);
    const decided = cell.filter((t) => t.accepted !== null);
    return {
      level,
      n: cell.length,
      control: mean(cell.map((t) => t.control).filter(Number.isFinite)),
      risk: mean(cell.map((t) => t.risk).filter(Number.isFinite)),
      acceptRate: decided.length ? decided.filter((t) => t.accepted).length / decided.length : NaN,
    };
  });
}

/* ── hypothesis evidence ────────────────────────────────────────────────── */

export type Verdict = "consistent" | "inconsistent" | "flat" | "insufficient";

export type Evidence = {
  id: string;
  /** The statistic actually computed, named so nobody has to guess. */
  statLabel: string;
  stat: number | null;
  /** Unit of analysis and how many of them went in. */
  unit: string;
  n: number;
  expected: "+" | "−" | "±";
  verdict: Verdict;
  detail: string;
  /** Why the row is empty. Set only when the verdict is "insufficient" —
      "not enough data" on its own invites the wrong fix (wait for more
      people) when the real cause is often the measurement schedule. */
  shortWhy?: string;
};

/** A correlation that is honest about being a picture of very few people. */
function verdictFor(stat: number | null, expected: "+" | "−" | "±", n: number, minN: number): Verdict {
  if (stat === null || !Number.isFinite(stat) || n < minN) return "insufficient";
  if (Math.abs(stat) < 0.1) return "flat";
  if (expected === "±") return "consistent";
  const sign = stat > 0 ? "+" : "−";
  return sign === expected ? "consistent" : "inconsistent";
}

export function evidenceFor(data: Dataset): Record<string, Evidence> {
  const { participants, tasks } = data;
  const done = tasks.filter((t) => Number.isFinite(t.levelValue));
  const out: Record<string, Evidence> = {};

  const add = (e: Evidence) => { out[e.id] = e; };

  /* Primary — does the dial come down as involvement rises? Read within
     participant (each person's high minus low), which is the only read the
     design actually supports. */
  const deltas = participants.map((p) => p.levelDelta).filter(Number.isFinite);
  add({
    id: "P",
    statLabel: "Mean within-participant change in chosen level, high tier − low tier",
    stat: deltas.length ? round(mean(deltas)) : null,
    unit: "participants with both tiers complete",
    n: deltas.length,
    expected: "−",
    verdict: verdictFor(deltas.length ? mean(deltas) : null, "−", deltas.length, 1),
    detail: deltas.length
      ? `${deltas.filter((d) => d < 0).length} of ${deltas.length} lowered the dial at high involvement, ${deltas.filter((d) => d === 0).length} kept it, ${deltas.filter((d) => d > 0).length} raised it.`
      : "No participant has both a low and a high task scored yet.",
  });

  /* H1 — chosen level (participant mean) against convenience (asked once). */
  const pl = participants.map((p) => p.meanLevel);
  const pc = participants.map((p) => p.convenience);
  add({
    id: "H1",
    statLabel: "r(participant mean chosen level, perceived convenience)",
    stat: corr(pl, pc) === null ? null : round(corr(pl, pc)!),
    unit: "participants",
    n: participants.length,
    expected: "+",
    verdict: verdictFor(corr(pl, pc), "+", participants.length, 3),
    detail:
      "Convenience is asked once at the end, so the level side has to be a participant's mean across the three tasks. This is the weakest join in the study — flag it in the write-up.",
  });

  /* H2 / H3 — level against the two per-task constructs. */
  const lv = done.map((t) => t.levelValue);
  const h2 = corr(lv, done.map((t) => t.control));
  add({
    id: "H2",
    statLabel: "r(chosen level, perceived control)",
    stat: h2 === null ? null : round(h2),
    unit: "task observations",
    n: done.length,
    expected: "−",
    verdict: verdictFor(h2, "−", done.length, 6),
    detail:
      "Task observations are nested within participants, so treat this as a picture rather than a test. It is also the working check on the dial: if L4 does not feel less controlled than L1, the manipulation is not landing.",
  });
  const h3 = corr(lv, done.map((t) => t.risk));
  add({
    id: "H3",
    statLabel: "r(chosen level, perceived risk)",
    stat: h3 === null ? null : round(h3),
    unit: "task observations",
    n: done.length,
    expected: "+",
    verdict: verdictFor(h3, "+", done.length, 6),
    detail: "Same nesting caveat as H2.",
  });

  /* H4–H6 — the per-task constructs averaged per person, against trust. */
  const perPersonControl = participants.map((p) => mean(p.tasks.map((t) => t.control).filter(Number.isFinite)));
  const perPersonRisk = participants.map((p) => mean(p.tasks.map((t) => t.risk).filter(Number.isFinite)));
  const trust = participants.map((p) => p.trust);
  const h4 = corr(perPersonControl, trust);
  add({
    id: "H4",
    statLabel: "r(mean perceived control, trust)",
    stat: h4 === null ? null : round(h4),
    unit: "participants",
    n: participants.length,
    expected: "+",
    verdict: verdictFor(h4, "+", participants.length, 3),
    detail: "Control is per task, trust is once — control is averaged over the three tasks to join them.",
  });
  const h5 = corr(perPersonRisk, trust);
  add({
    id: "H5",
    statLabel: "r(mean perceived risk, trust)",
    stat: h5 === null ? null : round(h5),
    unit: "participants",
    n: participants.length,
    expected: "−",
    verdict: verdictFor(h5, "−", participants.length, 3),
    detail: "Risk is per task, trust is once — risk is averaged over the three tasks to join them.",
  });
  const h6 = corr(participants.map((p) => p.convenience), trust);
  add({
    id: "H6",
    statLabel: "r(perceived convenience, trust)",
    stat: h6 === null ? null : round(h6),
    unit: "participants",
    n: participants.length,
    expected: "+",
    verdict: verdictFor(h6, "+", participants.length, 3),
    detail: "Both asked once at the end, so this is the one link with no join to explain — but also the one whose statement is reconstructed.",
  });

  /* H7 — trust against intention, and trust against acceptance rate. */
  const h7 = corr(trust, participants.map((p) => p.intention));
  const acceptByPerson = participants.map((p) => {
    const d = p.tasks.filter((t) => t.accepted !== null);
    return d.length ? d.filter((t) => t.accepted).length / d.length : NaN;
  });
  const h7b = corr(trust, acceptByPerson);
  add({
    id: "H7",
    statLabel: "r(trust, purchase intention)",
    stat: h7 === null ? null : round(h7),
    unit: "participants",
    n: participants.length,
    expected: "+",
    verdict: verdictFor(h7, "+", participants.length, 3),
    detail:
      h7b === null
        ? "The behavioural half — r(trust, share of tasks accepted) — needs at least three participants with variance on both sides."
        : `Behavioural half: r(trust, share of tasks accepted) = ${round(h7b)}.`,
  });

  /* H8 / H9 — the tier claims, read within participant. */
  const riskDeltas = participants.map((p) => p.riskDelta).filter(Number.isFinite);
  add({
    id: "H8",
    statLabel: "Mean within-participant change in perceived risk, high tier − low tier",
    stat: riskDeltas.length ? round(mean(riskDeltas)) : null,
    unit: "participants with both tiers complete",
    n: riskDeltas.length,
    expected: "+",
    verdict: verdictFor(riskDeltas.length ? mean(riskDeltas) : null, "+", riskDeltas.length, 1),
    detail:
      "Within-participant, so it is not contaminated by between-person differences in how people use a 7-point scale. The second half of H8 — risk against chosen level — is the H3 correlation read the other way round.",
  });
  const ctrlDeltas = participants.map((p) => p.controlDelta).filter(Number.isFinite);
  add({
    id: "H9",
    statLabel: "Mean within-participant change in perceived control, high tier − low tier",
    stat: ctrlDeltas.length ? round(mean(ctrlDeltas)) : null,
    unit: "participants with both tiers complete",
    n: ctrlDeltas.length,
    expected: "+",
    verdict: verdictFor(ctrlDeltas.length ? mean(ctrlDeltas) : null, "+", ctrlDeltas.length, 1),
    detail: "Same within-participant read as H8.",
  });

  /* Explain every empty row. The reason differs by row and matters: a
     participant-level row is starved because the construct is asked once at
     the end, which no amount of task observations fixes. */
  for (const e of Object.values(out)) {
    if (e.verdict !== "insufficient") continue;
    if (e.stat !== null && Number.isFinite(e.stat)) {
      e.shortWhy = `Computed, but over only ${e.n} ${e.unit} — too few to read a direction from.`;
    } else if (e.unit.startsWith("task")) {
      e.shortWhy = `Only ${e.n} task observations so far.`;
    } else if (e.n < 3) {
      e.shortWhy =
        `Convenience, trust and intention are asked once at the end, so this row gets one value per participant — ${e.n} so far, and a correlation needs at least 3.`;
    } else {
      e.shortWhy =
        "Every participant gave the same answer on one side of this pair, so there is no variation for a correlation to work with.";
    }
  }

  return out;
}

/** The gate everything downstream depends on: did the three tiers separate? */
export function manipulationCheck(tasks: TaskObservation[]) {
  const cells = byTier(tasks);
  const low = cells.find((c) => c.tier === "low")!;
  const high = cells.find((c) => c.tier === "high")!;
  const spread = high.involvement - low.involvement;
  return {
    cells,
    spread: Number.isFinite(spread) ? round(spread) : NaN,
    passed: Number.isFinite(spread) ? spread > 0.5 : null,
    note:
      "The per-task involvement items are the manipulation check. If high does not sit clearly above low, the tiers did not separate and nothing downstream can be interpreted.",
  };
}

export const fmt = (x: number, places = 2) =>
  Number.isFinite(x) ? x.toFixed(places) : "—";

export const fmtPct = (x: number) => (Number.isFinite(x) ? `${Math.round(x * 100)}%` : "—");

export const fmtMs = (ms: number) => {
  if (!Number.isFinite(ms)) return "—";
  const s = Math.round(ms / 1000);
  return s < 60 ? `${s}s` : `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, "0")}s`;
};

/* ── the trade-off: what the dial gains you and what it costs ───────────── */

export type Swing = {
  construct: string;
  /** What moving along this axis is expected to do to the construct. */
  expected: "+" | "−";
  fromLabel: string;
  toLabel: string;
  from: number;
  to: number;
  delta: number;
  nFrom: number;
  nTo: number;
  /** Top of the scale the from/to values live on: 7 for a Likert construct,
      4 for the agency dial. Without it the dial gets labelled "of 7". */
  scale: number;
  /** Set when the construct could not be split at this sample size. */
  blocked?: string;
};

/**
 * The headline the study is actually about: hand the assistant more authority
 * and you buy convenience with control and risk. Read as a plain before/after
 * on a 7-point scale, because a difference of scale points is the thing a
 * reader can hold in their head — not a coefficient.
 *
 * L1/L2 versus L3/L4 is the authority boundary: below it the assistant advises
 * and the participant acts, at or above it the assistant acts.
 */
export function tradeOffByDial(tasks: TaskObservation[], participants: ParticipantSummary[]): Swing[] {
  const advisory = tasks.filter((t) => t.finalLevel === "L1" || t.finalLevel === "L2");
  const acting = tasks.filter((t) => t.finalLevel === "L3" || t.finalLevel === "L4");

  const perTask = (name: "control" | "risk", expected: "+" | "−"): Swing => {
    const from = mean(advisory.map((t) => t[name]).filter(Number.isFinite));
    const to = mean(acting.map((t) => t[name]).filter(Number.isFinite));
    return {
      construct: name === "control" ? "Perceived control" : "Perceived risk",
      expected,
      fromLabel: "L1–L2 · assistant advises, you buy",
      toLabel: "L3–L4 · assistant buys",
      from,
      to,
      delta: to - from,
      nFrom: advisory.length,
      nTo: acting.length,
      scale: 7,
      blocked: advisory.length === 0 || acting.length === 0
        ? "Nobody has run a task on one side of the line yet, so there is nothing to compare."
        : undefined,
    };
  };

  /* Convenience is asked once at the end, so it cannot be split per task. The
     closest honest split is by the participant's own typical level. */
  const withLevel = participants.filter((p) => Number.isFinite(p.meanLevel) && Number.isFinite(p.convenience));
  const cut = 2.5;
  const lowDial = withLevel.filter((p) => p.meanLevel < cut);
  const highDial = withLevel.filter((p) => p.meanLevel >= cut);
  const convenience: Swing = {
    construct: "Perceived convenience",
    expected: "+",
    fromLabel: "usually stayed at L1–L2",
    toLabel: "usually went to L3–L4",
    from: mean(lowDial.map((p) => p.convenience)),
    to: mean(highDial.map((p) => p.convenience)),
    delta: mean(highDial.map((p) => p.convenience)) - mean(lowDial.map((p) => p.convenience)),
    nFrom: lowDial.length,
    nTo: highDial.length,
    scale: 7,
    blocked: lowDial.length === 0 || highDial.length === 0
      ? `Convenience is only asked once, at the end, so there is no per-task score to split. It has to be split by how much authority each person usually handed over — and so far everyone lands on the same side (average ${fmt(mean(withLevel.map((p) => p.convenience)))} of 7), so there are no two groups to compare.`
      : undefined,
  };

  return [convenience, perTask("control", "−"), perTask("risk", "+")];
}

/** The same three constructs read across the stakes instead of across the dial. */
export function tradeOffByTier(tasks: TaskObservation[], participants: ParticipantSummary[]): Swing[] {
  const cells = byTier(tasks);
  const low = cells.find((c) => c.tier === "low")!;
  const high = cells.find((c) => c.tier === "high")!;

  const row = (name: "control" | "risk" | "involvement", label: string, expected: "+" | "−"): Swing => ({
    construct: label,
    expected,
    fromLabel: "cheap task (low involvement)",
    toLabel: "expensive task (high involvement)",
    from: low[name],
    to: high[name],
    delta: high[name] - low[name],
    nFrom: low.n,
    nTo: high.n,
    scale: 7,
    blocked: low.n === 0 || high.n === 0 ? "One of the two tasks has no answers yet." : undefined,
  });

  const levels = participants.map((p) => p.levelDelta).filter(Number.isFinite);
  const lowLvl = cells.find((c) => c.tier === "low")!.level;
  const highLvl = cells.find((c) => c.tier === "high")!.level;

  return [
    row("control", "Perceived control", "+"),
    row("risk", "Perceived risk", "+"),
    {
      construct: "Chosen agency level",
      expected: "−",
      fromLabel: "cheap task (low involvement)",
      toLabel: "expensive task (high involvement)",
      from: lowLvl,
      to: highLvl,
      delta: highLvl - lowLvl,
      nFrom: low.n,
      nTo: high.n,
      scale: 4,
      blocked: levels.length === 0 ? "Nobody has finished both the cheap and the expensive task yet." : undefined,
    },
  ];
}

"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  User,
  CircleDashed,
  FlaskConical,
  Layers,
  Minus,
  XCircle,
} from "lucide-react";

import {
  agencyLevels,
  hypotheses,
  involvementTiers,
  primaryPrediction,
  type Hypothesis,
} from "@/src/lib/dashboard/hypotheses";
import {
  osorStages,
  paperMeta,
  paperMethod,
  paperPaths,
} from "@/src/lib/dashboard/paper";
import {
  evidenceFor,
  fmt,
  tradeOffByDial,
  tradeOffByTier,
  type Dataset,
  type Evidence,
  type ParticipantSummary,
  type Swing,
} from "@/src/lib/dashboard/analysis";
import "@/app/dashboard/dashboard.css";

type TabId = "reference" | "design" | "combined";

const TABS: { id: TabId; n: string; label: string; sub: string; icon: typeof BookOpen }[] = [
  { id: "reference", n: "1", label: "The reference study", sub: "How Pang et al. got their results", icon: BookOpen },
  { id: "design", n: "2", label: "This study", sub: "How it works and what it predicts", icon: FlaskConical },
  { id: "combined", n: "3", label: "The results", sub: "What the answers so far show", icon: Layers },
];

/* ── small shared pieces ────────────────────────────────────────────────── */

function Tile({ label, value, sub, tone }: { label: string; value: string; sub?: string; tone?: string }) {
  return (
    <div className={`dash-tile${tone ? ` tone-${tone}` : ""}`}>
      <span className="dash-tile-label">{label}</span>
      <span className="dash-tile-value">{value}</span>
      {sub ? <span className="dash-tile-sub">{sub}</span> : null}
    </div>
  );
}

function Section({ title, lede, children }: { title: string; lede?: string; children: React.ReactNode }) {
  return (
    <section className="dash-section">
      <h2 className="dash-h2">{title}</h2>
      {lede ? <p className="dash-lede">{lede}</p> : null}
      {children}
    </section>
  );
}

function Note({ children, tone = "info" }: { children: React.ReactNode; tone?: "info" | "warn" }) {
  return (
    <p className={`dash-note tone-${tone}`}>
      {tone === "warn" ? <AlertTriangle size={15} aria-hidden /> : null}
      <span>{children}</span>
    </p>
  );
}

/* ── tab 1: the reference study ─────────────────────────────────────────── */

const PAPER_NODES: Record<string, { x: number; y: number; label: string; role: string }> = {
  PC: { x: 30, y: 24, label: "Perceived contingency", role: "O1" },
  EA: { x: 30, y: 128, label: "Emotional attachment", role: "O1" },
  PI: { x: 30, y: 232, label: "Perceived individuation", role: "O1" },
  RC: { x: 330, y: 76, label: "Responsive communication", role: "S" },
  CC: { x: 330, y: 180, label: "Conversational communication", role: "S" },
  CB: { x: 630, y: 128, label: "Consumer benefit", role: "O2" },
  IS: { x: 880, y: 128, label: "Impulse shopping", role: "R" },
};
const NODE_W = 172;
const NODE_H = 56;

/**
 * Hand-placed label anchors and landing offsets. Six of the nine paths cross
 * the same 128px gap, so midpoint labels stack on top of each other — every
 * anchor here was chosen to clear its neighbours. `dy2` fans the three arrows
 * arriving at each mediator so the heads do not land on one point.
 */
const PATH_GEOM: Record<string, { lx: number; ly: number; dy2?: number }> = {
  H1: { lx: 250, ly: 58, dy2: -16 },
  H2: { lx: 250, ly: 122, dy2: 0 },
  H3: { lx: 250, ly: 182, dy2: 16 },
  H4: { lx: 292, ly: 150, dy2: -16 },
  H5: { lx: 250, ly: 210, dy2: 0 },
  H6: { lx: 250, ly: 256, dy2: 16 },
  H7: { lx: 566, ly: 116, dy2: -10 },
  H8: { lx: 566, ly: 198, dy2: 10 },
  H9: { lx: 841, ly: 146 },
};

function PaperModel() {
  const [hover, setHover] = useState<string | null>(null);
  const cy = (k: string) => PAPER_NODES[k].y + NODE_H / 2;

  return (
    <figure className="dash-figure">
      <svg viewBox="0 0 1075 300" className="dash-svg" role="img" aria-label="Structural model with nine standardized path coefficients">
        <defs>
          <marker id="pm-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" fill="currentColor" />
          </marker>
        </defs>

        {paperPaths.map((p) => {
          const g = PATH_GEOM[p.id];
          const x1 = PAPER_NODES[p.fromCode].x + NODE_W;
          const y1 = cy(p.fromCode);
          const x2 = PAPER_NODES[p.toCode].x;
          const y2 = cy(p.toCode) + (g.dy2 ?? 0);
          const mx = (x1 + x2) / 2;
          const active = hover === p.id;
          return (
            <g
              key={p.id}
              className={`dash-path${p.supported ? "" : " is-null"}${active ? " is-active" : ""}`}
              onMouseEnter={() => setHover(p.id)}
              onMouseLeave={() => setHover(null)}
            >
              <path
                d={`M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`}
                fill="none"
                strokeWidth={p.supported ? 1 + Math.abs(p.beta) * 4 : 1}
                strokeDasharray={p.supported ? undefined : "5 4"}
                markerEnd="url(#pm-arrow)"
              />
              <text x={g.lx} y={g.ly} textAnchor="middle" className="dash-path-label">
                <tspan className="dash-path-id">{p.id}</tspan>
                <tspan dx="4">β {p.beta.toFixed(3)}</tspan>
              </text>
            </g>
          );
        })}

        {Object.entries(PAPER_NODES).map(([code, n]) => (
          <g key={code} className="dash-node">
            <rect x={n.x} y={n.y} width={NODE_W} height={NODE_H} rx="10" />
            <text x={n.x + NODE_W / 2} y={n.y + 22} textAnchor="middle" className="dash-node-code">
              {code} · {n.role}
            </text>
            <text x={n.x + NODE_W / 2} y={n.y + 40} textAnchor="middle" className="dash-node-label">
              {n.label.length > 24 ? `${n.label.slice(0, 23)}…` : n.label}
            </text>
          </g>
        ))}
      </svg>
      <figcaption>
        Line weight tracks |β|. The dashed line is H4 — perceived contingency → conversational
        communication, β = 0.010, p = 0.718 — the only path that did not hold.
      </figcaption>
    </figure>
  );
}

function ReferenceTab() {
  return (
    <>
      <Section title="What the paper set out to explain">
        <p className="dash-prose">
          Why do some AI shopping chatbots leave people better off — and buying more on impulse —
          when others do not? Their answer: what consumers notice about a chatbot never reaches
          behaviour directly. It reaches it through the kind of conversation the chatbot makes
          possible, and only then through the value the consumer feels they got.
        </p>
        <div className="dash-meta-grid">
          <Tile label="Design" value="Cross-sectional survey" sub="Single wave, self-report" />
          <Tile label="Valid N" value="541" sub="from 562 collected" />
          <Tile label="Scale" value="5-point Likert" sub="7 constructs, 24 items" />
          <Tile label="Analysis" value="CFA → SEM" sub="SPSS 28.0 · AMOS 26.0" />
        </div>
        <Note>
          {paperMeta.authors} ({paperMeta.journal} {paperMeta.volume}). Anchored in{" "}
          {paperMeta.theory.join(" and ")}. Context: {paperMeta.context}
        </Note>
      </Section>

      <Section
        title="The frame that orders the variables"
        lede="O-S-O-R is what licenses the direction of every arrow. Nothing in a cross-sectional survey tells you which construct came first — the sequence is imposed by the model, not discovered in the data."
      >
        <div className="dash-osor">
          {osorStages.map((s, i) => (
            <div key={s.code} className="dash-osor-stage">
              <div className="dash-osor-head">
                <span className="dash-osor-code">{s.code}</span>
                <span className="dash-osor-name">{s.name}</span>
              </div>
              <ul>
                {s.holds.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
              {i < osorStages.length - 1 ? <ArrowRight className="dash-osor-arrow" size={18} aria-hidden /> : null}
            </div>
          ))}
        </div>
      </Section>

      <Section
        title="How they got from a questionnaire to those numbers"
        lede="Seven steps, in the order they ran. The estimates come out of the last one; the first six are what makes them readable."
      >
        <ol className="dash-steps tight">
          {paperMethod.map((m, i) => (
            <li key={m.step}>
              <span className="dash-step-n">{i + 1}</span>
              <div>
                <h3>{m.step}</h3>
                <p>{m.detail}</p>
              </div>
            </li>
          ))}
        </ol>
        <Note>
          Measurement cleared every threshold (α &gt; 0.7, CR &gt; 0.7, AVE &gt; 0.5; CFI/TLI 0.930,
          RMSEA 0.078), the structural model fit well (χ²/d.f. = 1.917, RMSEA 0.041, CFI 0.998), and
          Harman&rsquo;s test plus a one-factor comparison ruled out common method variance. That is
          what the two stages bought them — and none of it transfers to a study of fifteen people.
        </Note>
      </Section>

      <Section title="The result" lede="Nine standardized paths; eight held, one did not.">
        <PaperModel />
        <div className="dash-table-wrap">
          <table className="dash-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Path</th>
                <th className="num">β</th>
                <th className="num">p</th>
                <th>Verdict</th>
              </tr>
            </thead>
            <tbody>
              {paperPaths.map((p) => (
                <tr key={p.id} className={p.supported ? "" : "is-null"}>
                  <th scope="row">{p.id}</th>
                  <td>
                    {p.from} <ArrowRight size={13} aria-hidden /> {p.to}
                    {p.note ? <span className="dash-item-sample">{p.note}</span> : null}
                  </td>
                  <td className="num strong">{p.beta.toFixed(3)}</td>
                  <td className="num">{p.p}</td>
                  <td>
                    {p.supported ? (
                      <span className="dash-pill tone-ok"><CheckCircle2 size={13} aria-hidden /> supported</span>
                    ) : (
                      <span className="dash-pill tone-no"><XCircle size={13} aria-hidden /> not supported</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Note tone="warn">
          Nothing was manipulated and there was no control group, so the chain is a model imposed on
          co-varying self-reports. The paper hedges its own hypotheses as supported “at the
          correlational level”.
        </Note>
      </Section>
    </>
  );
}

/* ── tab 2: this study ──────────────────────────────────────────────────── */

function StudyModel() {
  const boxes = [
    { id: "inv", x: 20, y: 110, w: 150, label: "Involvement tier", sub: "low · medium · high" },
    { id: "risk", x: 260, y: 20, w: 150, label: "Perceived risk", sub: "4 items, per task" },
    { id: "ctrl", x: 260, y: 200, w: 150, label: "Perceived control", sub: "5 items, per task" },
    { id: "lvl", x: 500, y: 110, w: 170, label: "Chosen agency level", sub: "L1 – L4, per task" },
  ];
  return (
    <figure className="dash-figure">
      <svg viewBox="0 0 700 300" className="dash-svg" role="img" aria-label="Block D: what involvement does">
        <defs>
          <marker id="sm-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" fill="currentColor" />
          </marker>
        </defs>
        <g className="dash-path">
          <path d="M 170 130 C 215 130, 215 48, 260 48" fill="none" markerEnd="url(#sm-arrow)" strokeWidth={2} />
          <text x="215" y="76" textAnchor="middle" className="dash-path-label">+</text>
          <path d="M 170 150 C 215 150, 215 228, 260 228" fill="none" markerEnd="url(#sm-arrow)" strokeWidth={2} />
          <text x="215" y="205" textAnchor="middle" className="dash-path-label">+</text>
          <path d="M 410 48 C 455 48, 455 130, 500 130" fill="none" markerEnd="url(#sm-arrow)" strokeWidth={2} />
          <path d="M 410 228 C 455 228, 455 150, 500 150" fill="none" markerEnd="url(#sm-arrow)" strokeWidth={2} />
          <text x="455" y="105" textAnchor="middle" className="dash-path-label">−</text>
          <path d="M 95 170 C 95 275, 585 275, 585 172" fill="none" markerEnd="url(#sm-arrow)" strokeWidth={2.5} strokeDasharray="6 4" />
          <text x="340" y="290" textAnchor="middle" className="dash-path-label strong">Primary measure — the dial comes down as the stakes rise</text>
        </g>
        {boxes.map((b) => (
          <g key={b.id} className="dash-node">
            <rect x={b.x} y={b.y} width={b.w} height={56} rx="10" />
            <text x={b.x + b.w / 2} y={b.y + 24} textAnchor="middle" className="dash-node-label strong">{b.label}</text>
            <text x={b.x + b.w / 2} y={b.y + 42} textAnchor="middle" className="dash-node-code">{b.sub}</text>
          </g>
        ))}
      </svg>
      <figcaption>The primary measure — stakes raise risk, risk raises the demand for control, and the dial comes down. H8 tests the same idea as a moderation of H1–H3.</figcaption>
    </figure>
  );
}

function StudyChain() {
  const boxes = [
    { x: 20, y: 120, w: 150, label: "Chosen agency level", sub: "L1 – L4" },
    { x: 270, y: 20, w: 150, label: "Convenience", sub: "5 items, per task" },
    { x: 270, y: 120, w: 150, label: "Control", sub: "5 items, per task" },
    { x: 270, y: 220, w: 150, label: "Risk", sub: "4 items, per task" },
    { x: 520, y: 120, w: 130, label: "Trust", sub: "7 items, per task" },
    { x: 740, y: 120, w: 150, label: "Purchase intention", sub: "4 items + route" },
  ];
  const arrows = [
    { d: "M 170 148 C 220 148, 220 48, 270 48", label: "H1 +", lx: 220, ly: 76 },
    { d: "M 170 150 L 270 150", label: "H2 −", lx: 220, ly: 142 },
    { d: "M 170 152 C 220 152, 220 248, 270 248", label: "H3 +", lx: 220, ly: 230 },
    { d: "M 420 48 C 470 48, 470 146, 520 146", label: "H4 +", lx: 470, ly: 76 },
    { d: "M 420 150 L 520 150", label: "H5 +", lx: 470, ly: 142 },
    { d: "M 420 248 C 470 248, 470 154, 520 154", label: "H6 −", lx: 470, ly: 230 },
    { d: "M 650 150 L 740 150", label: "H7 +", lx: 695, ly: 142 },
  ];
  return (
    <figure className="dash-figure">
      <svg viewBox="0 0 910 300" className="dash-svg" role="img" aria-label="Blocks A to C: the perception chain">
        <defs>
          <marker id="sc-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" fill="currentColor" />
          </marker>
        </defs>
        <g className="dash-path">
          {arrows.map((a) => (
            <g key={a.label}>
              <path d={a.d} fill="none" markerEnd="url(#sc-arrow)" strokeWidth={2} />
              <text x={a.lx} y={a.ly} textAnchor="middle" className="dash-path-label">{a.label}</text>
            </g>
          ))}
        </g>
        {boxes.map((b) => (
          <g key={b.label} className="dash-node">
            <rect x={b.x} y={b.y} width={b.w} height={56} rx="10" />
            <text x={b.x + b.w / 2} y={b.y + 24} textAnchor="middle" className="dash-node-label strong">{b.label}</text>
            <text x={b.x + b.w / 2} y={b.y + 42} textAnchor="middle" className="dash-node-code">{b.sub}</text>
          </g>
        ))}
      </svg>
      <figcaption>
        Blocks A–C. Correlational throughout: the level is self-selected, so these are associations
        between what a person chose and what they then reported.
      </figcaption>
    </figure>
  );
}

function HypothesisCard({ h }: { h: Hypothesis }) {
  const [open, setOpen] = useState(false);
  return (
    <li className={`dash-hyp${open ? " is-open" : ""}`}>
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open}>
        <span className="dash-hyp-id">{h.id}</span>
        <span className="dash-hyp-body">
          <span className="dash-hyp-statement">{h.statement}</span>
          <span className="dash-hyp-meta">
            <span className={`dash-pill tone-${h.direction === "−" ? "neg" : "pos"}`}>{h.direction}</span>
            <span className="dash-chip">{h.when}</span>
            {h.status === "reconstructed" ? (
              <span className="dash-pill tone-warn"><AlertTriangle size={12} aria-hidden /> reconstructed — confirm</span>
            ) : null}
          </span>
        </span>
        <ChevronDown size={18} className="dash-hyp-chev" aria-hidden />
      </button>
      {open ? (
        <div className="dash-hyp-detail">
          <p>{h.rationale}</p>
          <p className="dash-hyp-measures"><strong>Reads from:</strong> {h.measures.join(" · ")}</p>
        </div>
      ) : null}
    </li>
  );
}

function DesignTab() {
  const blocks = useMemo(() => {
    const map = new Map<string, Hypothesis[]>();
    for (const h of hypotheses) {
      const list = map.get(h.block) ?? [];
      list.push(h);
      map.set(h.block, list);
    }
    return [...map.entries()];
  }, []);

  return (
    <>
      <Section title="The design, in short">
        <p className="dash-prose">
          Fifteen people, three shopping tasks each, in one sitting. The three tasks differ in how
          much the purchase matters — a charging cable, a used Bluetooth speaker, a used iPhone — and{" "}
          <strong>everyone does all three</strong>, in a shuffled order. How much authority the
          assistant gets is <strong>never assigned</strong>: the participant sets it themselves on a
          dial before each task and can move it at any time. The thing being measured is which level
          they pick, and whether they pick a lower one when the purchase matters more.
        </p>
        <div className="dash-meta-grid">
          <Tile label="Design" value="Everyone does all 3" sub="Task order shuffled per person" />
          <Tile label="Target" value="15 people" sub="45 tasks in total"/>
          <Tile label="Agency level" value="Chosen by them" sub="What is measured, not what is assigned" />
          <Tile label="Questions" value="1 to 7" sub="26 after each task, all from journal scales" />
        </div>
        <Note tone="warn">
          People choose their own level, so any comparison between levels only shows that two things
          go together — it cannot show that one caused the other. The one thing this design can claim
          outright is how a single person&rsquo;s chosen level moves across the three tasks.
        </Note>
      </Section>

      <Section title="The dial and the stakes" lede="Each level does one more thing than the level below it. Every level shows the same four listings and the same best-fitting product, so the only thing that changes is who decides and who acts.">
        <div className="dash-levels">
          {agencyLevels.map((l) => (
            <div key={l.code} className="dash-level">
              <span className="dash-level-code">{l.code}</span>
              <h3>{l.name}</h3>
              <p>{l.adds}</p>
              <p className="dash-level-who">{l.who}</p>
            </div>
          ))}
        </div>
        <div className="dash-tiers">
          {involvementTiers.map((t) => (
            <div key={t.code} className="dash-tier-card">
              <span className={`dash-tier-dot t-${t.code}`} />
              <div>
                <h3>{t.name} involvement</h3>
                <p>{t.category}</p>
                <p className="dash-level-who">{t.price}</p>
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section title="What is supposed to happen" lede="This is the main prediction, and it sits outside H1–H8 because it is about what people do, not about how they felt.">
        <div className="dash-primary">
          <span className="dash-hyp-id big">P</span>
          <div>
            <h3>{primaryPrediction.statement}</h3>
            <p>{primaryPrediction.why}</p>
          </div>
        </div>
        <StudyModel />
        <StudyChain />
      </Section>

      <Section title="The eight hypotheses" lede="Open a row to see how it is worked out and why it carries that number.">
        {blocks.map(([block, list]) => (
          <div key={block} className="dash-block">
            <h3 className="dash-h3">{block}</h3>
            <ul className="dash-hyps">
              {list.map((h) => (
                <HypothesisCard key={h.id} h={h} />
              ))}
            </ul>
          </div>
        ))}
      </Section>
    </>
  );
}

/* ── tab 3: put together ────────────────────────────────────────────────── */

/** Plain words for what a swing means, so nobody has to decode a sign. */
function swingWords(s: Swing) {
  if (s.blocked || !Number.isFinite(s.delta)) return { word: "not enough data", tone: "muted" as const };
  if (Math.abs(s.delta) < 0.2) return { word: "barely any change", tone: "muted" as const };
  if (s.construct.includes("control")) return { word: s.delta < 0 ? "felt less in control" : "felt more in control", tone: s.delta < 0 ? ("no" as const) : ("ok" as const) };
  if (s.construct.includes("risk")) return { word: s.delta > 0 ? "felt riskier" : "felt safer", tone: s.delta > 0 ? ("no" as const) : ("ok" as const) };
  if (s.construct.includes("convenience")) return { word: s.delta > 0 ? "felt easier" : "felt harder", tone: s.delta > 0 ? ("ok" as const) : ("no" as const) };
  return { word: s.delta < 0 ? "handed over less" : "handed over more", tone: s.delta < 0 ? ("ok" as const) : ("no" as const) };
}

/** A diverging bar around a zero line: right is a rise, left is a fall. */
function SwingCard({ s }: { s: Swing }) {
  const { word, tone } = swingWords(s);
  /* Half the track is a swing of a bit over a third of the scale, so a 7-point
     construct and the 4-point dial are drawn at comparable visual weight. */
  const full = s.scale * 0.36;
  const mag = Number.isFinite(s.delta) ? Math.min(Math.abs(s.delta) / full, 1) * 50 : 0;
  const up = s.delta > 0;
  return (
    <div className={`dash-swing tone-${tone}`}>
      <span className="dash-swing-name">{s.construct}</span>
      <span className="dash-swing-delta">
        {Number.isFinite(s.delta) ? `${up ? "+" : s.delta < 0 ? "−" : ""}${Math.abs(s.delta).toFixed(2)}` : "—"}
        <small>of {s.scale}</small>
      </span>
      <span className="dash-swing-track" aria-hidden>
        <span className="dash-swing-zero" />
        {Number.isFinite(s.delta) && mag > 0 ? (
          <span
            className={`dash-swing-fill ${up ? "is-up" : "is-down"}`}
            style={up ? { left: "50%", width: `${mag}%` } : { right: "50%", width: `${mag}%` }}
          />
        ) : null}
      </span>
      <span className="dash-swing-word">{word}</span>
      <span className="dash-swing-from">
        {s.fromLabel} <strong>{fmt(s.from)}</strong> <ArrowRight size={11} aria-hidden /> {s.toLabel}{" "}
        <strong>{fmt(s.to)}</strong>
        <em>
          n = {s.nFrom} vs {s.nTo}
        </em>
      </span>
      {s.blocked ? <span className="dash-swing-blocked">{s.blocked}</span> : null}
    </div>
  );
}

const VERDICT_ICON: Record<string, React.ReactNode> = {
  consistent: <CheckCircle2 size={14} aria-hidden />,
  inconsistent: <XCircle size={14} aria-hidden />,
  flat: <Minus size={14} aria-hidden />,
  insufficient: <CircleDashed size={14} aria-hidden />,
};
const VERDICT_TONE: Record<string, string> = { consistent: "ok", inconsistent: "no", flat: "muted", insufficient: "muted" };
const VERDICT_WORD: Record<string, string> = {
  consistent: "points the way you predicted",
  inconsistent: "points the opposite way",
  flat: "no clear direction",
  insufficient: "not enough answers yet",
};

function EvidenceRow({ id, statement, ev }: { id: string; statement: string; ev?: Evidence }) {
  return (
    <tr>
      <th scope="row"><span className="dash-hyp-id small">{id}</span></th>
      <td><span className="dash-hyp-statement">{statement}</span></td>
      <td className="num strong">{ev && ev.stat !== null ? fmt(ev.stat) : "—"}</td>
      <td className="num">{ev ? ev.n : "—"}</td>
      <td>
        {ev ? (
          <span className={`dash-pill tone-${VERDICT_TONE[ev.verdict]}`}>
            {VERDICT_ICON[ev.verdict]} {VERDICT_WORD[ev.verdict]}
          </span>
        ) : null}
      </td>
    </tr>
  );
}

/** One participant's three tasks and their closing answers. */
function ParticipantPanel({ p }: { p: ParticipantSummary }) {
  return (
    <div className="dash-person">
      <header className="dash-person-head">
        <div>
          <h3>{p.name}</h3>
          <p className="dash-src">
            {p.id} · {new Date(p.completedAt).toLocaleString()}
            {(p.ageGroup || p.occupation) && <> · {[p.ageGroup, p.occupation].filter(Boolean).join(" · ")}</>}
          </p>
        </div>
        <div className="dash-person-tiles">
          <Tile label="Average level" value={fmt(p.meanLevel, 1)} sub="L1 = 1 … L4 = 4" />
          <Tile label="Convenience" value={fmt(p.convenience)} sub="of 7" />
          <Tile label="Trust" value={fmt(p.trust)} sub="of 7" />
          <Tile label="Intention" value={fmt(p.intention)} sub="of 7" />
        </div>
      </header>

      <div className="dash-table-wrap">
        <table className="dash-table">
          <thead>
            <tr>
              <th>Tier</th>
              <th>Level</th>
              <th>Outcome</th>
              <th className="num">Control</th>
              <th className="num">Risk</th>
            </tr>
          </thead>
          <tbody>
            {p.tasks.map((t) => (
              <tr key={`${t.tier}-${t.order}`}>
                <th scope="row"><span className={`dash-tier-dot t-${t.tier}`} /> {t.tier}</th>
                <td><span className="dash-chip">{t.finalLevel ?? "—"}</span></td>
                <td>
                  <span className={`dash-pill tone-${t.accepted === null ? "muted" : t.accepted ? "ok" : "no"}`}>
                    {t.route ?? "no decision"}
                  </span>
                </td>
                <td className="num">{fmt(t.control)}</td>
                <td className="num">{fmt(t.risk)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="dash-person-final">
        <h4>Answers at the end</h4>
        <div className="dash-itemgrid">
          {Object.entries(p.finalResponses).map(([k, v]) => (
            <div key={k} className="dash-itemcell">
              <span className="dash-src">{k}</span>
              <span className="dash-itemcell-bar"><span style={{ width: `${(v / 7) * 100}%` }} /></span>
              <strong>{v}</strong>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function CombinedTab({ data }: { data: Dataset }) {
  const evidence = useMemo(() => evidenceFor(data), [data]);
  const dialSwings = useMemo(() => tradeOffByDial(data.tasks, data.participants), [data]);
  const tierSwings = useMemo(() => tradeOffByTier(data.tasks, data.participants), [data]);
  const [who, setWho] = useState<string>(data.participants[0]?.id ?? "");
  const person = data.participants.find((p) => p.id === who) ?? data.participants[0];
  const hasData = data.n > 0;

  if (!hasData) {
    return (
      <Section title="No responses yet">
        {data.errors.length ? data.errors.map((e) => <Note key={e} tone="warn">{e}</Note>) : null}
        <p className="dash-prose">
          Finish a session and press <em>Submit my response</em>. This tab fills in on its own.
        </p>
      </Section>
    );
  }

  return (
    <>
      <Section
        title="What changed, and by how much"
        lede={`Each card sorts the tasks into two piles and compares the averages. Left of the line means it went down, right means it went up. ${data.n} ${data.n === 1 ? "person" : "people"}, ${data.taskN} tasks — this describes what happened, it does not test anything.`}
      >
        {data.errors.length ? data.errors.map((e) => <Note key={e} tone="warn">{e}</Note>) : null}

        <h3 className="dash-h3">When people let the assistant do more</h3>
        <div className="dash-swings">
          {dialSwings.map((s) => <SwingCard key={s.construct} s={s} />)}
        </div>

        <h3 className="dash-h3">When the purchase mattered more</h3>
        <div className="dash-swings">
          {tierSwings.map((s) => <SwingCard key={s.construct} s={s} />)}
        </div>
      </Section>

      <Section title="Every prediction, checked" lede="What was worked out, how many things went into it, and whether it points the way you expected. Nothing here is a significance test.">
        <div className="dash-table-wrap">
          <table className="dash-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Prediction</th>
                <th className="num">Value</th>
                <th className="num">n</th>
                <th>Reading</th>
              </tr>
            </thead>
            <tbody>
              <EvidenceRow id="P" statement={primaryPrediction.statement} ev={evidence.P} />
              {hypotheses.map((h) => (
                <EvidenceRow key={h.id} id={h.id} statement={h.statement} ev={evidence[h.id]} />
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      {person ? (
        <Section title="Person by person">
          <div className="dash-person-picker" role="tablist" aria-label="Participants">
            {data.participants.map((p) => (
              <button
                key={p.id}
                type="button"
                role="tab"
                aria-selected={p.id === person.id}
                className={p.id === person.id ? "is-on" : ""}
                onClick={() => setWho(p.id)}
              >
                <User size={14} aria-hidden />
                <span>{p.name}</span>
                <span className="dash-src">{p.tasks.map((t) => t.finalLevel ?? "–").join(" ")}</span>
              </button>
            ))}
          </div>
          <ParticipantPanel p={person} />
        </Section>
      ) : null}
    </>
  );
}

/* ── shell ──────────────────────────────────────────────────────────────── */

export function Dashboard({ data }: { data: Dataset }) {
  const [tab, setTab] = useState<TabId>("combined");

  return (
    <div className="dash">
      <header className="dash-top">
        <div>
          <h1>Adjustable AI agency in agentic commerce</h1>
          <p>Researcher-facing — participants never see this route.</p>
        </div>
        <span className="dash-stamp">
          {data.n} {data.n === 1 ? "session" : "sessions"} · {data.taskN} task observations
        </span>
      </header>

      <nav className="dash-tabs" role="tablist" aria-label="Dashboard sections">
        {TABS.map((t) => {
          const Icon = t.icon;
          return (
            <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} className={tab === t.id ? "is-on" : ""} onClick={() => setTab(t.id)}>
              <Icon size={17} aria-hidden />
              <span className="dash-tab-n">{t.n}</span>
              <span className="dash-tab-text">
                <strong>{t.label}</strong>
                <small>{t.sub}</small>
              </span>
            </button>
          );
        })}
      </nav>

      <main className="dash-body">
        {tab === "reference" ? <ReferenceTab /> : null}
        {tab === "design" ? <DesignTab /> : null}
        {tab === "combined" ? <CombinedTab data={data} /> : null}
      </main>

      <footer className="dash-foot">
        Built from <code>./responses</code> · under <code>npm run dev</code> this page re-reads the
        folder on every request, so reload after a submit.
      </footer>
    </div>
  );
}

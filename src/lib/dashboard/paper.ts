/**
 * Tab 1 source data — Pang, Wang, Sun & Wang (2026), "How artificial
 * intelligence functionalities boost consumer benefit and impulse shopping?
 * The significant role of responsive communication and conversational
 * communication", Computers in Human Behavior 181, 108999.
 *
 * Everything here is transcribed from the published article so the dashboard
 * can show HOW that paper reached its numbers, not a paraphrase of them.
 * Nothing in this file is computed; it is reference material.
 *
 * `paperSample`, `paperConstructs`, `paperFit`, `paperCmv` and `paperLimits`
 * are not rendered by the trimmed tab 1 — the demographics grid, the CFA
 * table, the two fit tables and the CMV block were cut as too detailed
 * (2026-09-17). They are kept here, correct and cited, because putting any of
 * those sections back is then a render, not another pass over the PDF.
 */

export const paperMeta = {
  title:
    "How artificial intelligence functionalities boost consumer benefit and impulse shopping? The significant role of responsive communication and conversational communication",
  authors: "Hua Pang, Yi Wang, Mohan Sun, Rui Wang",
  journal: "Computers in Human Behavior",
  volume: "181 (2026) 108999",
  doi: "10.1016/j.chb.2026.108999",
  theory: ["Value co-creation theory", "O-S-O-R communication mediation model"],
  context:
    "LLM + RAG shopping chatbots on mainstream Chinese e-commerce platforms (Taobao, JD.com).",
};

/** The O-S-O-R skeleton the paper hangs its model on. */
export const osorStages = [
  {
    code: "O1",
    name: "Pre-orientation",
    gloss: "Intrinsic cognitive-affective tendencies the consumer brings in.",
    holds: ["Perceived contingency", "Emotional attachment", "Perceived individuation"],
  },
  {
    code: "S",
    name: "Stimulus",
    gloss: "The interaction itself — the two forms chatbot communication takes.",
    holds: ["Responsive communication", "Conversational communication"],
  },
  {
    code: "O2",
    name: "Post-orientation",
    gloss: "The psychological response that mediates stimulus and behaviour.",
    holds: ["Consumer benefit"],
  },
  {
    code: "R",
    name: "Response",
    gloss: "The behavioural outcome.",
    holds: ["Impulse shopping"],
  },
];

/** The method chain, in the order the paper executed it. */
export const paperMethod = [
  {
    step: "Screen",
    detail:
      'A gate item — "Have you ever used AI shopping chatbots on mainstream Chinese e-commerce platforms such as Taobao and JD.com?" Only "Yes" continued.',
    why: "Restricts the sample to people with real experience of the object being asked about.",
  },
  {
    step: "Instrument",
    detail:
      "Written in English, then translated and back-translated into Mandarin for semantic equivalence. Piloted before launch to refine item clarity.",
    why: "Back-translation protects the borrowed scales; the pilot protects interpretability.",
  },
  {
    step: "Field",
    detail:
      "Self-administered online survey on sojump.com, 15–30 January 2025, Chinese respondents.",
    why: "Cross-sectional, single-wave, self-report — every construct from one respondent at one moment.",
  },
  {
    step: "Clean",
    detail:
      "562 submissions collected; cross-verification removed inconsistent or incomplete entries; 541 retained.",
    why: "3.7% attrition. All retained cases passed the screening item.",
  },
  {
    step: "Stage 1 — CFA",
    detail:
      "AMOS 26.0 confirmatory factor analysis: factor loadings, SMC, CR, AVE, Fornell–Larcker and HTMT.",
    why: "Establishes the measurement model before any structural path is read.",
  },
  {
    step: "Bias check",
    detail:
      "Harman's single-factor test (EFA) plus a one-factor vs multi-factor CFA comparison.",
    why: "Common method variance is the standing threat when one respondent answers everything.",
  },
  {
    step: "Stage 2 — SEM",
    detail:
      "Structural equation model in AMOS; standardized path coefficients read against the nine hypotheses.",
    why: "The estimates in the results table come from this step and this step only.",
  },
];

export const paperSample = {
  n: 541,
  collected: 562,
  rows: [
    { group: "Gender", items: [["Male", 262, 48.4], ["Female", 279, 51.6]] },
    {
      group: "Age",
      items: [
        ["<18", 23, 4.3],
        ["18–29", 184, 34.0],
        ["30–40", 214, 39.6],
        [">40", 120, 22.2],
      ],
    },
    {
      group: "Education",
      items: [
        ["Middle school or below", 34, 6.3],
        ["High school", 62, 11.4],
        ["Undergraduate", 275, 50.8],
        ["Master's or above", 170, 31.4],
      ],
    },
    {
      group: "Monthly spend",
      items: [
        ["≤ RMB 1,000", 55, 10.2],
        ["RMB 1,001–2,000", 106, 19.6],
        ["RMB 2,001–3,000", 142, 26.2],
        ["RMB 3,001–4,000", 168, 31.1],
        ["> RMB 4,000", 70, 12.9],
      ],
    },
    {
      group: "Daily use time",
      items: [
        ["< 2 h", 65, 12.0],
        ["2–4 h", 293, 54.2],
        ["4–6 h", 164, 30.3],
        ["> 6 h", 19, 3.5],
      ],
    },
  ] as { group: string; items: [string, number, number][] }[],
};

/** Seven constructs: how each was measured and how it behaved. */
export const paperConstructs = [
  {
    code: "PC",
    name: "Perceived contingency",
    role: "O1",
    items: 4,
    alpha: 0.942,
    m: 3.01,
    sd: 1.29,
    cr: 0.943,
    ave: 0.805,
    source: "Lew & Stohl (2023); Sundar et al. (2016)",
    sample: "I believe the chatbot pays attention to what I say and generally avoids irrelevant responses.",
  },
  {
    code: "EA",
    name: "Emotional attachment",
    role: "O1",
    items: 4,
    alpha: 0.833,
    m: 3.54,
    sd: 0.98,
    cr: 0.817,
    ave: 0.529,
    source: "Baglivo et al. (2024)",
    sample: "I find interacting with the chatbot cognitively enjoyable.",
  },
  {
    code: "PI",
    name: "Perceived individuation",
    role: "O1",
    items: 3,
    alpha: 0.853,
    m: 3.52,
    sd: 1.09,
    cr: 0.851,
    ave: 0.656,
    source: "Liu et al. (2021)",
    sample: "I perceive that this chatbot understands my unique personal needs.",
  },
  {
    code: "RC",
    name: "Responsive communication",
    role: "S",
    items: 4,
    alpha: 0.878,
    m: 3.18,
    sd: 1.06,
    cr: 0.843,
    ave: 0.575,
    source: "Hsu & Lin (2023); Jiang et al. (2022)",
    sample: "The chatbot adjusts its responses appropriately to my feedback during our interaction.",
  },
  {
    code: "CC",
    name: "Conversational communication",
    role: "S",
    items: 3,
    alpha: 0.823,
    m: 3.57,
    sd: 1.05,
    cr: 0.826,
    ave: 0.614,
    source: "Balakrishnan & Dwivedi (2024); Jiang et al. (2022)",
    sample: "The chatbot and I engage in communication as genuine conversation partners.",
  },
  {
    code: "CB",
    name: "Consumer benefit",
    role: "O2",
    items: 3,
    alpha: 0.867,
    m: 2.87,
    sd: 1.11,
    cr: 0.864,
    ave: 0.679,
    source: "Rahim et al. (2022); Sun et al. (2023)",
    sample: "I derive substantial benefits from interacting with the chatbot.",
  },
  {
    code: "IS",
    name: "Impulse shopping",
    role: "R",
    items: 3,
    alpha: 0.897,
    m: 2.77,
    sd: 1.16,
    cr: 0.897,
    ave: 0.744,
    source: "Gallin & Portes (2024)",
    sample: "I suddenly want to buy products that I had not planned to buy.",
  },
];

export const paperFit = {
  measurement: {
    label: "Measurement model (CFA)",
    chiSq: "χ² = 983.195, d.f. = 229",
    rows: [
      { index: "χ²/d.f.", criterion: "< 5", value: "4.293", ok: true },
      { index: "RMSEA", criterion: "< 0.08", value: "0.078", ok: true },
      { index: "SRMR", criterion: "< 0.08", value: "0.0651", ok: true },
      { index: "CFI", criterion: "> 0.9", value: "0.930", ok: true },
      { index: "AGFI", criterion: "> 0.8", value: "0.817", ok: true },
      { index: "IFI", criterion: "> 0.9", value: "0.930", ok: true },
      { index: "TLI", criterion: "> 0.9", value: "0.930", ok: true },
    ],
  },
  structural: {
    label: "Structural model (SEM)",
    chiSq: "",
    rows: [
      { index: "χ²/d.f.", criterion: "< 3", value: "1.917", ok: true },
      { index: "RMSEA", criterion: "< 0.08", value: "0.041", ok: true },
      { index: "CFI", criterion: "> 0.9", value: "0.998", ok: true },
      { index: "AGFI", criterion: "> 0.8", value: "0.973", ok: true },
      { index: "IFI", criterion: "> 0.9", value: "0.998", ok: true },
      { index: "TLI", criterion: "> 0.9", value: "0.993", ok: true },
    ],
  },
};

export const paperCmv = [
  "Harman's single-factor EFA — variance explained by all extracted factors fell below the 50% threshold.",
  "One-factor vs multi-factor CFA — multi-factor fits significantly better (Δχ² = 3953.757, Δd.f. = 21, Δχ²/Δd.f. = 15.452, p < 0.001).",
];

export type PaperPath = {
  id: string;
  from: string;
  to: string;
  fromCode: string;
  toCode: string;
  beta: number;
  p: string;
  supported: boolean;
  note?: string;
};

/** Table 5 — the nine standardized path coefficients. */
export const paperPaths: PaperPath[] = [
  { id: "H1", fromCode: "PC", toCode: "RC", from: "Perceived contingency", to: "Responsive communication", beta: 0.214, p: "< 0.001", supported: true },
  { id: "H2", fromCode: "EA", toCode: "RC", from: "Emotional attachment", to: "Responsive communication", beta: 0.419, p: "< 0.001", supported: true },
  { id: "H3", fromCode: "PI", toCode: "RC", from: "Perceived individuation", to: "Responsive communication", beta: 0.355, p: "< 0.001", supported: true },
  {
    id: "H4",
    fromCode: "PC",
    toCode: "CC",
    from: "Perceived contingency",
    to: "Conversational communication",
    beta: 0.010,
    p: "0.718",
    supported: false,
    note: "The only rejected path. The authors read it as over-explanation: a RAG module that answers a simple question with redundant rules suppresses the LLM's conversational register, and heavy contextual adaptation reads to users as being monitored.",
  },
  { id: "H5", fromCode: "EA", toCode: "CC", from: "Emotional attachment", to: "Conversational communication", beta: 0.332, p: "< 0.001", supported: true },
  { id: "H6", fromCode: "PI", toCode: "CC", from: "Perceived individuation", to: "Conversational communication", beta: 0.511, p: "< 0.001", supported: true },
  { id: "H7", fromCode: "RC", toCode: "CB", from: "Responsive communication", to: "Consumer benefit", beta: 0.617, p: "< 0.001", supported: true },
  { id: "H8", fromCode: "CC", toCode: "CB", from: "Conversational communication", to: "Consumer benefit", beta: 0.127, p: "< 0.001", supported: true },
  { id: "H9", fromCode: "CB", toCode: "IS", from: "Consumer benefit", to: "Impulse shopping", beta: 0.762, p: "< 0.001", supported: true },
];

/** What the design can and cannot carry — stated so tab 3 can compare like with like. */
export const paperLimits = [
  "Cross-sectional and single-wave: every construct is measured at one moment from one respondent, so the arrows are associations the model imposes, not effects the design isolates.",
  "All seven constructs are self-report Likert. Impulse shopping is a stated tendency, not an observed purchase.",
  "No manipulation and no control group — nothing was varied by the researchers, so the ordering of the chain comes from theory, not from the data.",
  "The paper itself hedges: hypotheses are described as supported \"at the correlational level\".",
];

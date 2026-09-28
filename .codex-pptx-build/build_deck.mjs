import fs from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { Presentation, PresentationFile } from "@oai/artifact-tool";

const workspaceDir = "/Volumes/Mac External/projects/agentic-commerce-research";
const SKILL_DIR = "/Users/pascal/.codex/plugins/cache/openai-primary-runtime/presentations/26.909.12148/skills/presentations";
const TMP_DIR = path.join(workspaceDir, ".codex-pptx-build");
const FINAL_PPTX = path.join(workspaceDir, "output/presentations/AI_Choice_and_Consumer_Control_2026_Updated_v2.pptx");
const RUNTIME_PYTHON = "/Users/pascal/.cache/codex-runtimes/codex-primary-runtime/dependencies/python/bin/python3";

const { resolvePresentationFont, finalizePresentation } = await import(
  pathToFileURL(path.join(SKILL_DIR, "container_tools/artifact_tool_utils.mjs")).href,
);
const FONT = resolvePresentationFont();
const P = Presentation.create({ slideSize: { width: 1280, height: 720 } });

const C = {
  bg: "#F6F3ED", paper: "#FFFDFC", navy: "#17324D", teal: "#287C73",
  coral: "#D36B4B", ink: "#1E2933", muted: "#5C6872", line: "#D7D3CA",
  paleTeal: "#DDECE8", paleCoral: "#F4E3DC", white: "#FFFFFF", gold: "#B88B2A"
};

function box(slide, x, y, w, h, fill = "none", radius = false, line = "none") {
  return slide.shapes.add({
    geometry: radius ? "roundRect" : "rect",
    position: { left: x, top: y, width: w, height: h },
    fill,
    line: { fill: line, width: line === "none" ? 0 : 1 },
  });
}

function text(slide, value, x, y, w, h, size = 26, color = C.ink, bold = false, align = "left") {
  const s = slide.shapes.add({
    geometry: "textbox", position: { left: x, top: y, width: w, height: h },
    fill: "none", line: { fill: "none", width: 0 },
  });
  s.text = value;
  s.text.style = { typeface: FONT, fontSize: size, color, bold, autoFit: "shrinkText", alignment: align };
  return s;
}

function base(title, section, number) {
  const slide = P.slides.add();
  slide.background.fill = C.bg;
  box(slide, 0, 0, 18, 720, number === 16 ? C.coral : C.teal);
  text(slide, section.toUpperCase(), 64, 38, 500, 26, 14, C.teal, true);
  text(slide, title, 64, 72, 1130, 64, 38, C.navy, true);
  box(slide, 64, 142, 1150, 2, C.line);
  text(slide, String(number).padStart(2, "0"), 1160, 666, 52, 24, 14, C.muted, false, "right");
  return slide;
}

function note(slide, notes, sources = "") {
  slide.speakerNotes.textFrame.setText(`${notes}${sources ? `\n\nSources: ${sources}` : ""}`);
  slide.speakerNotes.setVisible(true);
}

function bullets(slide, items, x = 78, y = 176, w = 1100, size = 25, gap = 72, accent = C.teal) {
  items.forEach((item, i) => {
    box(slide, x, y + i * gap + 10, 11, 11, accent, true);
    text(slide, item, x + 28, y + i * gap, w - 28, gap - 8, size, C.ink, false);
  });
}

function label(slide, value, x, y, w, fill = C.paleTeal, color = C.teal) {
  box(slide, x, y, w, 42, fill, true);
  text(slide, value, x + 12, y + 7, w - 24, 28, 17, color, true, "center");
}

function table(slide, values, x, y, w, h, widths) {
  const t = slide.tables.add({
    rows: values.length, columns: values[0].length, left: x, top: y, width: w, height: h,
    values, columnWidths: widths,
  });
  t.styleOptions = { headerRow: true, bandedRows: true };
  t.borders.assign({ style: "solid", fill: C.line, width: 1 });
  t.cells.block({ row: 0, column: 0, rowCount: 1, columnCount: values[0].length }).assign({
    fill: C.navy, textStyle: { typeface: FONT, fontSize: 20, color: C.white, bold: true },
    margins: { left: 12, right: 12, top: 8, bottom: 8 },
  });
  if (values.length > 1) {
    t.cells.block({ row: 1, column: 0, rowCount: values.length - 1, columnCount: values[0].length }).assign({
      textStyle: { typeface: FONT, fontSize: 20, color: C.ink },
      margins: { left: 12, right: 12, top: 8, bottom: 8 },
    });
  }
  return t;
}

// 1
{
  const s = P.slides.add(); s.background.fill = C.navy;
  box(s, 72, 86, 10, 470, C.coral);
  text(s, "AI Choice and\nConsumer Control", 118, 120, 900, 190, 58, C.white, true);
  text(s, "How recommendation-set size shapes decision satisfaction", 122, 334, 850, 52, 25, "#DDE7EE");
  label(s, "UPDATED WITH PANG ET AL. (2026)", 122, 430, 386, C.coral, C.white);
  text(s, "Research proposal · Used electronics · Taiwan", 122, 600, 820, 34, 18, "#CBD6DE");
  note(s, "This proposal examines how many options an AI shopping assistant should initially show and how that affects satisfaction with the decision process. A separate extension examines authority to place an order. The initial application is used electronics in Taiwan.");
}

// 2
{
  const s = base("When does AI narrowing help consumers decide?", "Research question", 2);
  const cards = [
    ["1 option", "Efficient, but may feel restrictive"],
    ["4 options", "A manageable comparison set"],
    ["12 options", "More variety, with more effort"],
  ];
  cards.forEach((c, i) => {
    const x = 72 + i * 397;
    box(s, x, 195, 360, 190, C.paper, true, C.line);
    text(s, c[0], x + 24, 220, 312, 44, 30, i === 1 ? C.teal : C.navy, true);
    text(s, c[1], x + 24, 285, 312, 72, 22, C.ink);
  });
  text(s, "Primary outcome", 74, 470, 260, 34, 18, C.muted, true);
  text(s, "Satisfaction with the decision process", 74, 510, 1000, 54, 36, C.navy, true);
  note(s, "The proposal tests these possibilities rather than assuming fewer options are always preferable. Product satisfaction, purchase intention, and permission for AI to execute a purchase are different outcomes.", "Mochon (2013); Chernev et al. (2015).");
}

// 3
{
  const s = base("Four constructs that must remain separate", "Framework", 3);
  table(s, [
    ["Construct", "Meaning"],
    ["Retailer assortment", "Products the shop actually offers"],
    ["Agent search pool", "Eligible products the AI considers"],
    ["Displayed set", "Products initially shown to the shopper"],
    ["Purchase authority", "Who authorizes the order, and when"],
  ], 72, 184, 1136, 330, [320, 816]);
  text(s, "A small displayed set can come from a large catalogue.", 74, 566, 1080, 42, 28, C.teal, true);
  note(s, "These dimensions can vary independently. Showing one item does not mean the assistant can purchase it. Comparing retailers with different catalogue sizes is also different from varying the interface within one retailer.", "Häubl & Trifts (2000); Parasuraman et al. (2000).");
}

// 4
{
  const s = base("Four modes of shopping assistance", "Framework", 4);
  table(s, [
    ["Mode", "AI role", "Consumer role"],
    ["L1 Retrieve", "Find matching listings", "Compare, choose, buy"],
    ["L2 Advise", "Evaluate and recommend", "Choose and check out"],
    ["L3 Prepare", "Prepare a specific order", "Approve, change, reject"],
    ["L4 Execute", "Act within authorized rules", "Set limits, review result"],
  ], 64, 178, 1152, 344, [220, 430, 502]);
  text(s, "Study-specific modes, not a universal maturity ladder", 72, 562, 1040, 36, 24, C.coral, true);
  note(s, "The four shopping modes are an operational design choice. L3 and L4 differ in when order authorization occurs. Avoid presenting L4 as the best or inevitable endpoint.", "Adapted conceptually from Parasuraman et al. (2000).");
}

// 5
{
  const s = base("Choice overload is conditional", "Prior evidence", 5);
  table(s, [
    ["Evidence", "Design implication"],
    ["Effects vary across studies", "Avoid a universal less-is-better claim"],
    ["Complexity and goals matter", "Pretest the shopping task"],
    ["Single-option aversion exists", "Compare one option with a shortlist"],
  ], 72, 190, 1136, 292, [520, 616]);
  text(s, "1 vs 4 tests insufficiency. 4 vs 12 tests excess effort.", 74, 545, 1090, 42, 30, C.navy, true);
  note(s, "If four performs best among the three tested sizes, the result establishes that comparison only. It does not establish an exact optimal number across products or consumers.", "Scheibehenne et al. (2010); Chernev et al. (2015); Mochon (2013).");
}

// 6
{
  const s = base("What adjacent AI research already tells us", "Prior evidence", 6);
  bullets(s, [
    "Decision aids can improve screening and comparison.",
    "Recommender experience depends on perceived quality and variety.",
    "Voice shopping links fewer evaluated alternatives with satisfaction and delegation.",
    "Chatbot communication is associated with consumer benefit and impulse shopping.",
  ], 82, 174, 1080, 24, 82);
  box(s, 82, 532, 1080, 78, C.paleTeal, true);
  text(s, "Extension: randomize the initial displayed set and separate it from purchase authority.", 108, 551, 1030, 40, 25, C.teal, true);
  note(s, "The contribution is not simply that AI reduces choice overload. The proposed design distinguishes assigned exposure from a shopper's decision to stop searching. Pang et al. surveyed 541 Chinese online shoppers. Their model is relevant background, but it does not identify the causal effect of set size.", "Häubl & Trifts (2000); Knijnenburg et al. (2012); Mari et al. (2026); Pang et al. (2026), DOI 10.1016/j.chb.2026.108999.");
}

// 7
{
  const s = base("Maximizing is not one thing", "Individual differences", 7);
  table(s, [
    ["Tendency", "Research implication"],
    ["Best-choice goal", "Does the shopper want evidence of a strong match?"],
    ["Alternative search", "Does the shopper want to inspect more options personally?"],
    ["Satisficing", "Will the shopper stop when requirements are met?"],
  ], 72, 186, 1136, 296, [330, 806]);
  text(s, "Wanting more options does not necessarily mean feeling more satisfied.", 74, 546, 1100, 44, 28, C.coral, true);
  note(s, "Use continuous pretreatment measures rather than splitting the sample at its median. Analyze best-choice goal separately from alternative-search strategy.", "Cheek & Schwartz (2016); Kim (2023).");
}

// 8
{
  const s = base("Proposed conceptual model", "Theory", 8);
  label(s, "INITIAL DISPLAY", 68, 186, 250);
  text(s, "1 · 4 · 12 options", 76, 243, 240, 55, 30, C.navy, true, "center");
  box(s, 361, 214, 310, 94, C.paper, true, C.line);
  text(s, "Decision effort", 381, 240, 270, 38, 26, C.ink, true, "center");
  box(s, 361, 350, 310, 94, C.paper, true, C.line);
  text(s, "Set insufficiency", 381, 376, 270, 38, 26, C.ink, true, "center");
  box(s, 766, 275, 390, 114, C.paleTeal, true);
  text(s, "Decision-process\nsatisfaction", 792, 296, 338, 72, 30, C.teal, true, "center");
  text(s, "→", 317, 286, 44, 48, 34, C.coral, true, "center");
  text(s, "→", 684, 286, 64, 48, 34, C.coral, true, "center");
  text(s, "→", 684, 392, 64, 48, 34, C.coral, true, "center");
  box(s, 68, 514, 1088, 74, C.paleCoral, true);
  text(s, "Moderator: pretreatment alternative-search tendency", 92, 533, 650, 34, 23, C.coral, true);
  text(s, "Behavior: expand · inspect · select · defer", 740, 533, 390, 34, 21, C.ink, false, "right");
  note(s, "Set size points to each proposed mediator and directly to satisfaction. The mediators are proposed negative pathways. Same-session mediation is consistent with a mechanism but cannot prove causal ordering.", "Proposed model informed by choice and recommender research.");
}

// 9
{
  const s = base("Main experiment", "Design", 9);
  [["A", "1 initial option"], ["B", "4 initial options"], ["C", "12 initial options"]].forEach((c, i) => {
    const x = 74 + i * 397;
    box(s, x, 190, 356, 164, i === 1 ? C.paleTeal : C.paper, true, i === 1 ? C.teal : C.line);
    text(s, `GROUP ${c[0]}`, x + 20, 212, 316, 30, 17, C.muted, true, "center");
    text(s, c[1], x + 20, 268, 316, 46, 29, i === 1 ? C.teal : C.navy, true, "center");
  });
  text(s, "All groups use L2: AI advises; the consumer decides and checks out.", 84, 412, 1080, 42, 27, C.navy, true, "center");
  bullets(s, ["One product category", "Matched product information", "Identical recommendation rules"], 164, 478, 950, 22, 46, C.coral);
  note(s, "Use a single substitutable category such as used wireless headphones. The same top recommendation must be present across conditions for a given preference profile. Counts are pilot conditions, not established optima.");
}

// 10
{
  const s = base("Control communication as well as products", "Design controls", 10);
  bullets(s, [
    "Capture preferences before random assignment.",
    "Keep the top item and explanation identical.",
    "Pretest added options for fit and meaningful differences.",
    "Match tone, response timing, personalization, and question opportunities.",
    "Offer the same deferral and expansion routes.",
  ], 80, 166, 1100, 23, 76);
  box(s, 80, 570, 1090, 48, C.navy, true);
  text(s, "Treatment = initial presentation policy, not total products eventually viewed", 98, 580, 1052, 28, 21, C.white, true, "center");
  note(s, "Pang et al. makes communication an important control. Explanation structure, responsiveness, conversational style, and degree of individuation should not vary with set-size condition. Analyze by assigned condition even when participants expand.", "Pang et al. (2026); matched-stimulus design principles.");
}

// 11
{
  const s = base("Two primary, falsifiable contrasts", "Hypotheses", 11);
  box(s, 76, 188, 1120, 146, C.paper, true, C.line);
  label(s, "H1", 100, 219, 84, C.paleTeal, C.teal);
  text(s, "Four options produce higher decision-process satisfaction than twelve.", 214, 214, 930, 70, 28, C.navy, true);
  box(s, 76, 370, 1120, 146, C.paper, true, C.line);
  label(s, "H2", 100, 401, 84, C.paleCoral, C.coral);
  text(s, "Four options produce higher decision-process satisfaction than one.", 214, 396, 930, 70, 28, C.navy, true);
  text(s, "Predictions apply to the pretested task, not every product or set size.", 84, 574, 1090, 32, 21, C.muted, false, "center");
  note(s, "Use planned four-versus-twelve and four-versus-one contrasts with a prespecified multiplicity correction. A null result with narrow uncertainty can be informative; an imprecise result cannot establish equivalence.", "Scheibehenne et al. (2010); Chernev et al. (2015); Mochon (2013).");
}

// 12
{
  const s = base("Mechanisms and moderation", "Hypotheses", 12);
  const rows = [
    ["H3", "12 vs 4", "Greater perceived decision effort"],
    ["H4", "1 vs 4", "Greater perceived set insufficiency"],
    ["H5", "Search tendency", "Stronger desire to see more options"],
  ];
  rows.forEach((r, i) => {
    const y = 186 + i * 112;
    label(s, r[0], 78, y + 10, 78, i === 2 ? C.paleCoral : C.paleTeal, i === 2 ? C.coral : C.teal);
    text(s, r[1], 188, y, 220, 56, 23, C.navy, true);
    text(s, r[2], 416, y, 724, 62, 25, C.ink);
  });
  box(s, 78, 548, 1064, 58, C.paper, true, C.line);
  text(s, "Exploratory: best-choice goals may differ from personal search tendency.", 98, 563, 1024, 31, 22, C.coral, true);
  note(s, "H5 concerns a measured moderator, so it does not establish that changing personality changes behavior. Keep desire to search, actual expansion, and satisfaction distinct.", "Cheek & Schwartz (2016); Kim (2023).");
}

// 13
{
  const s = base("Outcomes and measurement", "Measurement", 13);
  table(s, [
    ["Role", "Measure"],
    ["Primary", "Decision-process satisfaction"],
    ["Mechanisms", "Effort; perceived set insufficiency"],
    ["Secondary", "Confidence; trust; assistant-use intention"],
    ["Quality checks", "Responsiveness; conversational naturalness"],
    ["Behavior", "Expansion; inspection; selection; deferral"],
    ["Pretreatment", "Maximizing; involvement; expertise"],
  ], 72, 174, 1136, 402, [310, 826]);
  text(s, "Purchase intention and AI delegation intention remain separate.", 76, 603, 1090, 30, 21, C.coral, true);
  note(s, "Communication items are secondary quality checks, not mediators in the primary model. Retrieve and check the original instruments, including Pang et al.'s measures, before translation and adaptation.", "Heitmann et al. (2007); McKnight et al. (2002); Cheek & Schwartz (2016); Pang et al. (2026).");
}

// 14
{
  const s = base("Keep the first study narrow", "Scope", 14);
  bullets(s, [
    "Begin with one category and one clearly specified shopping need.",
    "Measure personal relevance and familiarity before treatment.",
    "Do not infer involvement from price alone.",
    "Reserve category and purchase-stakes comparisons for later studies.",
  ], 82, 184, 1080, 25, 86);
  box(s, 82, 544, 1076, 64, C.paleCoral, true);
  text(s, "Comparing cables with laptops changes more than involvement.", 104, 560, 1032, 32, 25, C.coral, true, "center");
  note(s, "The current prototype should not prime satisficing by telling a low-stakes group that good enough is fine. Keep task instructions neutral unless decision strategy is deliberately manipulated.", "Zaichkowsky (1994); proposed design scope.");
}

// 15
{
  const s = base("Purchase-authority extension", "Study 2", 15);
  table(s, [
    ["L3: Approve a prepared order", "L4: Authorize a bounded mandate"],
    ["AI prepares a specific order", "AI selects and executes within preset limits"],
    ["Consumer approves before execution", "No extra approval for a qualifying order"],
  ], 72, 184, 1136, 238, [568, 568]);
  label(s, "D1", 82, 486, 72, C.paleTeal, C.teal);
  text(s, "L4 reduces perceived order-specific control.", 176, 486, 950, 38, 24, C.navy, true);
  label(s, "D2", 82, 548, 72, C.paleCoral, C.coral);
  text(s, "L4 increases perceived transaction risk under matched conditions.", 176, 548, 960, 44, 24, C.navy, true);
  note(s, "Use a simulated transaction, not real payment. Record refusal to authorize rather than excluding it. Holding the product and safeguards constant helps identify authority effects.", "Parasuraman et al. (2000); Featherman & Pavlou (2003).");
}

// 16
{
  const s = base("Communication is a pathway, not the treatment", "New paper", 16);
  text(s, "Pang et al. (2026)", 72, 170, 420, 42, 27, C.coral, true);
  text(s, "Survey of 541 Chinese online shoppers · structural equation modeling", 72, 212, 1000, 34, 20, C.muted);
  const items = [
    ["AI functions", "Contingency · attachment · individuation"],
    ["Communication", "Responsive + conversational"],
    ["Outcomes", "Consumer benefit → impulse shopping"],
  ];
  items.forEach((r, i) => {
    const y = 282 + i * 82;
    label(s, r[0], 76, y, 230, i === 2 ? C.paleCoral : C.paleTeal, i === 2 ? C.coral : C.teal);
    text(s, r[1], 336, y + 4, 800, 44, 24, C.ink, i === 1);
  });
  box(s, 74, 556, 1080, 62, C.navy, true);
  text(s, "Use now: hold communication quality constant. Test responsive explanations later.", 96, 570, 1036, 34, 22, C.white, true, "center");
  note(s, "The publisher abstract reports positive associations between responsive and conversational communication and consumer benefit, and between consumer benefit and impulse shopping. Emotional attachment and individuation related to both communication pathways; contingency related only to responsive communication. Because the design is a self-report survey, describe these as associations. The full coefficients and item wording still need verification. A planned-need task does not establish impulse buying.", "Pang, H., Wang, Y., Sun, M., & Wang, R. (2026). Computers in Human Behavior, 181, 108999. https://doi.org/10.1016/j.chb.2026.108999");
}

// 17
{
  const s = base("Test curation before reducing inventory", "Business relevance", 17);
  bullets(s, [
    "Test the display policy before reducing inventory.",
    "Compare conversion and contribution per eligible visitor.",
    "Track returns, cancellations, and delayed satisfaction.",
    "Separate traffic advantages from decision-experience advantages.",
  ], 82, 184, 1080, 25, 82);
  box(s, 82, 536, 1076, 72, C.paleTeal, true);
  text(s, "Assortment reduction can help in some contexts. It is not a universal sales rule.", 104, 552, 1032, 42, 24, C.teal, true, "center");
  note(s, "A small retailer may have higher conversion yet lower total revenue. First compare curated presentation with the existing catalogue using randomized visitors and stable pricing and promotions.", "Boatwright & Nunes (2001).");
}

// 18
{
  const s = base("Analysis and feasibility", "Execution", 18);
  const steps = [
    "Pilot realism, comprehension, and option composition",
    "Preregister two primary contrasts and continuous moderators",
    "Set sample size from the smallest meaningful effect",
    "Analyze participants by randomized assignment",
    "Report estimates, uncertainty, and behavioral outcomes",
  ];
  steps.forEach((v, i) => {
    const y = 170 + i * 82;
    box(s, 78, y, 46, 46, i === 0 ? C.coral : C.teal, true);
    text(s, String(i + 1), 78, y + 7, 46, 30, 18, C.white, true, "center");
    text(s, v, 154, y + 3, 990, 48, 24, C.ink, i === 1);
  });
  text(s, "If recruitment is limited, prioritize the three-condition main study.", 84, 603, 1080, 30, 21, C.coral, true, "center");
  note(s, "Use a prespecified correction for the primary contrasts. Moderation needs separate power planning. Avoid post-treatment clicks, trust, or perceived quality as routine covariates.");
}

// 19
{
  const s = base("Contribution and application", "Close", 19);
  const cols = [
    ["RESEARCH", "Identify when AI narrowing supports satisfaction and when alternatives should return."],
    ["PRODUCT", "Build preference-based recommendations, meaningful comparisons, optional expansion, and explicit permissions."],
    ["NEXT TEST", "Ask whether truthful evidence of a broad search makes a shortlist feel sufficient."],
  ];
  cols.forEach((c, i) => {
    const x = 72 + i * 397;
    text(s, c[0], x, 190, 350, 30, 17, i === 1 ? C.coral : C.teal, true);
    box(s, x, 236, 350, 4, i === 1 ? C.coral : C.teal);
    text(s, c[1], x, 278, 350, 190, 25, C.navy, true);
  });
  text(s, "The result can justify a curation default, not a universal optimum.", 80, 570, 1090, 38, 25, C.muted, false, "center");
  note(s, "The design can support a curation default for a defined task and population. It cannot prove that all customers prefer four products or that small inventories always outperform large ones.");
}

// 20
{
  const s = base("Core sources", "References", 20);
  const refs = [
    ["Choice", "Scheibehenne et al. (2010) · Chernev et al. (2015) · Mochon (2013)"],
    ["AI + automation", "Häubl & Trifts (2000) · Knijnenburg et al. (2012) · Mari et al. (2026)"],
    ["Traits + measures", "Cheek & Schwartz (2016) · Kim (2023) · Heitmann et al. (2007)"],
    ["Communication", "Pang et al. (2026), Computers in Human Behavior 181, 108999"],
    ["Risk + assortment", "Featherman & Pavlou (2003) · Boatwright & Nunes (2001)"],
  ];
  refs.forEach((r, i) => {
    const y = 164 + i * 86;
    text(s, r[0].toUpperCase(), 78, y + 2, 220, 30, 16, i === 3 ? C.coral : C.teal, true);
    text(s, r[1], 308, y, 846, 50, 22, C.ink, i === 3);
    box(s, 78, y + 56, 1076, 1, C.line);
  });
  text(s, "Full references and evidence limitations are in the speaker notes and research memo.", 80, 625, 1080, 30, 18, C.muted, false, "center");
  note(s, "Full bibliographic details appear in research/revised-slide-text.md. Slides 8 through 12 and 15 contain proposed design choices and hypotheses. Slides 18 and 19 contain recommendations and intended applications, not results. Pang et al. (2026): https://doi.org/10.1016/j.chb.2026.108999");
}

await fs.mkdir(TMP_DIR, { recursive: true });
await fs.mkdir(path.dirname(FINAL_PPTX), { recursive: true });
const candidatePath = path.join(TMP_DIR, "candidate.pptx");
await (await PresentationFile.exportPptx(P)).save(candidatePath);

const requiredNativeTableOwnerSlides = [3, 4, 5, 7, 13, 15];
const result = await finalizePresentation({
  workspaceDir,
  candidatePath,
  finalPath: FINAL_PPTX,
  pythonExecutable: RUNTIME_PYTHON,
  integrityValidatorPath: path.join(SKILL_DIR, "container_tools/inspect_presentation_package_integrity.py"),
  layoutValidatorPath: path.join(SKILL_DIR, "container_tools/inspect_presentation_layout_geometry.py"),
  layoutArgs: [
    "--expected-slide-size-emu", "12192000,6858000",
    "--validate-heading-fit",
    ...requiredNativeTableOwnerSlides.flatMap((n) => ["--require-native-table-slide", String(n)]),
  ],
  explicitTotalSlideCount: 20,
  requiredNativeTableOwnerSlides,
  requiredNativeChartOwnerSlides: [],
  fontPolicy: { basis: "design", families: [FONT] },
  verifyArtifactToolImport: true,
  receiptPath: path.join(TMP_DIR, "AI_Choice_and_Consumer_Control_2026_Updated_v2.validation.json"),
});
console.log(JSON.stringify({ finalPath: FINAL_PPTX, font: FONT, result }, null, 2));

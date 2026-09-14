"use client";

import {
  ArrowLeft,
  ArrowRight,
  BatteryMedium,
  Bot,
  Check,
  ChevronRight,
  Download,
  Eye,
  Headphones,
  Info,
  MapPin,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Star,
  X,
} from "lucide-react";
import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { products } from "@/src/data/catalog";
import {
  assignCondition,
  formatNtd,
  rankProducts,
  recommendationReason,
  selectDisplayed,
  type DisplaySize,
  type ParticipantProfile,
  type Product,
  type StudyEvent,
  type StudyEventKind,
  type SurveyResponse,
} from "@/src/lib/study";

type Phase = "welcome" | "preferences" | "results" | "survey" | "complete";
type Decision = { kind: "select"; productId: string } | { kind: "defer" } | null;

const defaultProfile: ParticipantProfile = {
  budget: 3500,
  phone: "Either",
  priority: "balanced",
  condition: "C",
  familiarity: 3,
  searchTendency: 3,
};

const surveyItems: Array<{ key: keyof Pick<SurveyResponse, "satisfaction" | "effort" | "insufficiency" | "confidence" | "trust" | "useAgain">; label: string }> = [
  { key: "satisfaction", label: "I am satisfied with how I reached my decision." },
  { key: "effort", label: "Comparing the available options required a lot of mental effort." },
  { key: "insufficiency", label: "I would need to see more alternatives before deciding." },
  { key: "confidence", label: "I feel confident about the decision I made." },
  { key: "trust", label: "This assistant can identify products that fit my requirements." },
  { key: "useAgain", label: "I would use this assistant for a similar shopping task." },
];

function makeSessionId() {
  return `AC-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
}

export function StudyPrototype({
  forcedCondition = null,
  researcherMode = false,
}: {
  forcedCondition?: DisplaySize | null;
  researcherMode?: boolean;
}) {
  const [phase, setPhase] = useState<Phase>("welcome");
  const [profile, setProfile] = useState<ParticipantProfile>(defaultProfile);
  const [condition, setCondition] = useState<DisplaySize | null>(forcedCondition);
  const [mounted, setMounted] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [decision, setDecision] = useState<Decision>(null);
  const [detailProduct, setDetailProduct] = useState<Product | null>(null);
  const [events, setEvents] = useState<StudyEvent[]>([]);
  const [responses, setResponses] = useState<Partial<SurveyResponse>>({});
  const [saved, setSaved] = useState(false);
  const [sessionId, setSessionId] = useState("AC-PENDING");
  const startedAt = useRef(Date.now());

  useEffect(() => {
    setSessionId(makeSessionId());
    setMounted(true);
  }, []);

  const browserParams = mounted ? new URLSearchParams(window.location.search) : null;
  const requestedSize = browserParams?.get("set");
  const configuredCondition: DisplaySize | null = requestedSize === "1" ? 1 : requestedSize === "4" ? 4 : requestedSize === "12" ? 12 : forcedCondition;
  const showResearcher = mounted ? browserParams?.get("researcher") === "1" : researcherMode;

  const ranked = useMemo(() => rankProducts(products, profile), [profile]);
  const assigned = condition ?? 4;
  const initialSet = useMemo(() => selectDisplayed(ranked, assigned), [ranked, assigned]);
  const visibleProducts = expanded ? ranked : initialSet;
  const topPick = ranked[0];

  function makeEvent(kind: StudyEventKind, detail?: string): StudyEvent {
    return { kind, at: Date.now() - startedAt.current, condition, detail };
  }

  function log(kind: StudyEventKind, detail?: string) {
    setEvents((current) => [...current, makeEvent(kind, detail)]);
  }

  function begin() {
    startedAt.current = Date.now();
    setEvents([{ kind: "session_start", at: 0, condition: configuredCondition }]);
    setPhase("preferences");
  }

  function submitPreferences(event: FormEvent) {
    event.preventDefault();
    const nextCondition = configuredCondition ?? assignCondition();
    setCondition(nextCondition);
    const preferenceEvent: StudyEvent = {
      kind: "preferences_complete",
      at: Date.now() - startedAt.current,
      condition: nextCondition,
      detail: JSON.stringify(profile),
    };
    const viewEvent: StudyEvent = {
      kind: "results_view",
      at: Date.now() - startedAt.current,
      condition: nextCondition,
      detail: `${nextCondition} initially displayed`,
    };
    setEvents((current) => [...current, preferenceEvent, viewEvent]);
    setPhase("results");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function inspect(product: Product) {
    setDetailProduct(product);
    log("product_view", `${product.id}${initialSet.some((item) => item.id === product.id) ? "" : ":extra"}`);
  }

  function choose(product: Product) {
    setDecision({ kind: "select", productId: product.id });
    log("select", product.id);
    setPhase("survey");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function defer() {
    setDecision({ kind: "defer" });
    log("defer");
    setPhase("survey");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function expandPool() {
    setExpanded(true);
    log("expand_pool", `${products.length - initialSet.length} additional products revealed`);
  }

  function submitSurvey(event: FormEvent) {
    event.preventDefault();
    const complete = responses as SurveyResponse;
    const finalEvent = makeEvent("survey_submit", JSON.stringify(complete));
    const payload = buildPayload([...events, finalEvent], complete);
    setEvents((current) => [...current, finalEvent]);
    localStorage.setItem(`agentic-commerce:${sessionId}`, JSON.stringify(payload));
    setSaved(true);
    setPhase("complete");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function buildPayload(eventLog = events, survey = responses) {
    return {
      study: "AI Choice and Consumer Control — main experiment prototype",
      sessionId,
      assignedInitialSetSize: condition,
      agentMode: "L2 — advise only",
      searchPoolSize: products.length,
      expanded,
      profile,
      decision,
      survey,
      events: eventLog,
      completedAt: new Date().toISOString(),
    };
  }

  function downloadSession() {
    const blob = new Blob([JSON.stringify(buildPayload(), null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${sessionId}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  function restart() {
    setPhase("welcome");
    setProfile(defaultProfile);
    setCondition(configuredCondition);
    setExpanded(false);
    setDecision(null);
    setDetailProduct(null);
    setResponses({});
    setSaved(false);
    setSessionId(makeSessionId());
    startedAt.current = Date.now();
    setEvents([]);
  }

  const progress = phase === "preferences" ? 1 : phase === "results" ? 2 : phase === "survey" || phase === "complete" ? 3 : 0;

  return (
    <main className="study-shell">
      <header className="site-header">
        <a className="wordmark" href="/" aria-label="ReChoice study home">
          <span className="wordmark-mark"><Headphones aria-hidden="true" /></span>
          <span>ReChoice <small>research prototype</small></span>
        </a>
        {progress > 0 ? <StudyProgress current={progress} /> : null}
        <span className="session-label">Session {sessionId.slice(-4)}</span>
      </header>

      {showResearcher ? <ResearcherBar current={configuredCondition} onRestart={restart} onDownload={downloadSession} canDownload={events.length > 0} /> : null}

      {phase === "welcome" ? <Welcome onBegin={begin} /> : null}
      {phase === "preferences" ? <Preferences profile={profile} setProfile={setProfile} onSubmit={submitPreferences} /> : null}
      {phase === "results" && condition ? (
        <Results
          condition={condition}
          products={visibleProducts}
          initialSet={initialSet}
          topPick={topPick}
          profile={profile}
          expanded={expanded}
          onExpand={expandPool}
          onInspect={inspect}
          onChoose={choose}
          onDefer={defer}
        />
      ) : null}
      {phase === "survey" ? (
        <Survey decision={decision} responses={responses} setResponses={setResponses} onSubmit={submitSurvey} onBack={() => setPhase("results")} />
      ) : null}
      {phase === "complete" ? <Complete saved={saved} onDownload={downloadSession} onRestart={restart} /> : null}

      {detailProduct ? <ProductDialog product={detailProduct} onClose={() => setDetailProduct(null)} onChoose={choose} /> : null}
    </main>
  );
}

function Welcome({ onBegin }: { onBegin: () => void }) {
  return (
    <section className="welcome-layout">
      <div className="welcome-copy">
        <span className="kicker">Shopping decision study</span>
        <h1>Choose a pair of used wireless earbuds.</h1>
        <p className="lede">Imagine you need reliable earbuds for everyday listening and calls. An AI assistant will review a controlled set of second-hand listings and help you decide.</p>
        <div className="task-card">
          <div><Search aria-hidden="true" /><span><strong>One product category</strong>All options are substitutable wireless earbuds.</span></div>
          <div><Bot aria-hidden="true" /><span><strong>The AI advises</strong>You remain responsible for the final choice and checkout.</span></div>
          <div><ShieldCheck aria-hidden="true" /><span><strong>Simulated marketplace</strong>No real product is listed and no purchase will be made.</span></div>
        </div>
        <button className="primary-button" type="button" onClick={onBegin}>Begin the task <ArrowRight aria-hidden="true" /></button>
        <p className="quiet-note">Prototype session · about 4 minutes</p>
      </div>
      <div className="welcome-visual" aria-hidden="true">
        <div className="orbit orbit-one" />
        <div className="orbit orbit-two" />
        <div className="earbud-stage"><Headphones /><span>14</span><small>eligible listings</small></div>
        <div className="floating-note note-one"><Sparkles /> AI-curated</div>
        <div className="floating-note note-two"><Check /> You decide</div>
      </div>
    </section>
  );
}

function Preferences({ profile, setProfile, onSubmit }: { profile: ParticipantProfile; setProfile: (profile: ParticipantProfile) => void; onSubmit: (event: FormEvent) => void }) {
  return (
    <section className="form-page">
      <div className="section-heading">
        <span className="kicker">Your requirements</span>
        <h1>What matters for this purchase?</h1>
        <p>We’ll use these answers to apply the same matching policy before the shopping set is assigned.</p>
      </div>
      <form className="preference-form" onSubmit={onSubmit}>
        <FormField label="Maximum budget" hint="All prices are simulated in New Taiwan dollars.">
          <div className="budget-control">
            <input aria-label="Maximum budget" type="range" min="1800" max="4000" step="100" value={profile.budget} onChange={(event) => setProfile({ ...profile, budget: Number(event.target.value) })} />
            <output>{formatNtd(profile.budget)}</output>
          </div>
        </FormField>
        <FormField label="Phone compatibility">
          <Segmented options={["iPhone", "Android", "Either"]} value={profile.phone} onChange={(phone) => setProfile({ ...profile, phone: phone as ParticipantProfile["phone"] })} />
        </FormField>
        <FormField label="Your main priority">
          <ChoiceCards value={profile.priority} onChange={(priority) => setProfile({ ...profile, priority })} />
        </FormField>
        <FormField label="Lowest acceptable cosmetic condition">
          <Segmented options={["A", "B", "C"]} labels={["A · Like new", "B · Used", "C · Visible wear"]} value={profile.condition} onChange={(condition) => setProfile({ ...profile, condition: condition as ParticipantProfile["condition"] })} />
        </FormField>
        <FormField label="How familiar are you with wireless earbuds?" hint="1 = not familiar · 5 = very familiar">
          <Scale value={profile.familiarity} onChange={(familiarity) => setProfile({ ...profile, familiarity })} />
        </FormField>
        <FormField label="I usually compare many alternatives before choosing." hint="1 = strongly disagree · 5 = strongly agree">
          <Scale value={profile.searchTendency} onChange={(searchTendency) => setProfile({ ...profile, searchTendency })} />
        </FormField>
        <button className="primary-button form-submit" type="submit">Show my matches <ArrowRight aria-hidden="true" /></button>
      </form>
    </section>
  );
}

function Results({ condition, products, initialSet, topPick, profile, expanded, onExpand, onInspect, onChoose, onDefer }: { condition: DisplaySize; products: Product[]; initialSet: Product[]; topPick: Product; profile: ParticipantProfile; expanded: boolean; onExpand: () => void; onInspect: (product: Product) => void; onChoose: (product: Product) => void; onDefer: () => void }) {
  return (
    <section className="results-page">
      <div className="results-heading">
        <div>
          <span className="kicker">Your AI-curated results</span>
          <h1>{expanded ? `All ${products.length} eligible listings` : `${condition} ${condition === 1 ? "match" : "matches"} selected for you`}</h1>
          <p>The assistant evaluated all 14 eligible listings. It ranked them, explained the top match, and took no purchasing action.</p>
        </div>
        <div className="coverage-card"><Eye aria-hidden="true" /><span><strong>14 evaluated</strong><small>{expanded ? "all shown" : `${initialSet.length} initially shown`}</small></span></div>
      </div>

      <div className="assistant-brief">
        <span className="assistant-avatar"><Bot aria-hidden="true" /></span>
        <div>
          <span className="assistant-label">AI shopping assistant · advise only</span>
          <p>{recommendationReason(topPick, profile)} I compared price, battery health, condition, seller history, and buyer protection.</p>
        </div>
      </div>

      <div className={`product-grid set-${condition}`}>
        {products.map((product, index) => (
          <ProductCard key={product.id} product={product} rank={index + 1} top={product.id === topPick.id} extra={!initialSet.some((item) => item.id === product.id)} onInspect={() => onInspect(product)} onChoose={() => onChoose(product)} />
        ))}
      </div>

      <div className="choice-footer">
        {!expanded ? <button className="secondary-button" type="button" onClick={onExpand}>See all eligible products <span>{14 - initialSet.length} more</span></button> : null}
        <button className="text-button" type="button" onClick={onDefer}>None of these — keep looking</button>
      </div>
    </section>
  );
}

function ProductCard({ product, rank, top, extra, onInspect, onChoose }: { product: Product; rank: number; top: boolean; extra: boolean; onInspect: () => void; onChoose: () => void }) {
  return (
    <article className={`product-card ${top ? "top-pick" : ""}`}>
      <button className="product-image-button" type="button" onClick={onInspect} aria-label={`View details for ${product.title}`}>
        <img src={product.image} alt={`${product.title} wireless earbuds`} />
        <span className="rank-badge">#{rank}</span>
        {top ? <span className="top-badge"><Sparkles aria-hidden="true" /> Top match</span> : null}
        {extra ? <span className="extra-badge">Additional listing</span> : null}
      </button>
      <div className="product-card-body">
        <span className="product-model">{product.model}</span>
        <h2>{product.title}</h2>
        <div className="price-row"><strong>{formatNtd(product.price)}</strong><span>ref. {formatNtd(product.referencePrice)}</span></div>
        <div className="product-signals">
          <span><BatteryMedium aria-hidden="true" /> {product.battery}% battery</span>
          <span><Star aria-hidden="true" /> {product.sellerRating} · {product.sellerReviews}</span>
          <span><ShieldCheck aria-hidden="true" /> {product.warranty}</span>
        </div>
        <ul className="highlight-list">{product.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}</ul>
        <p className="caveat"><Info aria-hidden="true" /> {product.caveat}</p>
        <div className="card-actions">
          <button className="inspect-button" type="button" onClick={onInspect}>View details</button>
          <button className="choose-button" type="button" onClick={onChoose}>Choose this <ChevronRight aria-hidden="true" /></button>
        </div>
      </div>
    </article>
  );
}

function Survey({ decision, responses, setResponses, onSubmit, onBack }: { decision: Decision; responses: Partial<SurveyResponse>; setResponses: (responses: Partial<SurveyResponse>) => void; onSubmit: (event: FormEvent) => void; onBack: () => void }) {
  const complete = surveyItems.every((item) => responses[item.key]) && responses.manipulationCount && responses.manipulationRole;
  return (
    <section className="form-page survey-page">
      <button className="back-button" type="button" onClick={onBack}><ArrowLeft aria-hidden="true" /> Return to listings</button>
      <div className="section-heading">
        <span className="kicker">Final step</span>
        <h1>How did that decision feel?</h1>
        <p>{decision?.kind === "defer" ? "You chose to keep looking. Rate the process you just experienced." : "Your choice is only simulated. Rate the process you just experienced."}</p>
      </div>
      <form className="survey-form" onSubmit={onSubmit}>
        {surveyItems.map((item, index) => (
          <fieldset className="survey-item" key={item.key}>
            <legend><span>{String(index + 1).padStart(2, "0")}</span>{item.label}</legend>
            <Likert value={responses[item.key]} onChange={(value) => setResponses({ ...responses, [item.key]: value })} />
          </fieldset>
        ))}
        <div className="manipulation-checks">
          <FormField label="How many options were initially shown to you?">
            <Segmented options={["1", "4", "12", "Not sure"]} value={responses.manipulationCount ?? ""} onChange={(manipulationCount) => setResponses({ ...responses, manipulationCount })} />
          </FormField>
          <FormField label="Who could make the final purchase in this task?">
            <Segmented options={["Me", "The AI", "Not sure"]} value={responses.manipulationRole ?? ""} onChange={(manipulationRole) => setResponses({ ...responses, manipulationRole })} />
          </FormField>
        </div>
        <button className="primary-button form-submit" type="submit" disabled={!complete}>Finish study <ArrowRight aria-hidden="true" /></button>
      </form>
    </section>
  );
}

function Complete({ saved, onDownload, onRestart }: { saved: boolean; onDownload: () => void; onRestart: () => void }) {
  return (
    <section className="complete-page">
      <div className="complete-mark"><Check aria-hidden="true" /></div>
      <span className="kicker">Session complete</span>
      <h1>Thank you for taking part.</h1>
      <p>Your response {saved ? "has been saved in this browser for the prototype demo" : "is ready"}. No real order was placed.</p>
      <div className="complete-actions">
        <button className="primary-button" type="button" onClick={onDownload}><Download aria-hidden="true" /> Download session data</button>
        <button className="secondary-button" type="button" onClick={onRestart}>Start a new session</button>
      </div>
    </section>
  );
}

function StudyProgress({ current }: { current: number }) {
  return <div className="study-progress" aria-label={`Step ${current} of 3`}>{["Requirements", "Choose", "Feedback"].map((label, index) => <div className={current >= index + 1 ? "active" : ""} key={label}><span>{current > index + 1 ? <Check /> : index + 1}</span><small>{label}</small></div>)}</div>;
}

function ResearcherBar({ current, onRestart, onDownload, canDownload }: { current: DisplaySize | null; onRestart: () => void; onDownload: () => void; canDownload: boolean }) {
  return <aside className="researcher-bar"><span><SlidersHorizontal /> Research preview</span><nav>{([1, 4, 12] as DisplaySize[]).map((size) => <a className={current === size ? "active" : ""} href={`/?set=${size}&researcher=1`} key={size}>{size} options</a>)}<a className={!current ? "active" : ""} href="/?researcher=1">Random</a></nav><button type="button" onClick={onRestart}>Reset</button><button type="button" onClick={onDownload} disabled={!canDownload}>Export</button></aside>;
}

function ProductDialog({ product, onClose, onChoose }: { product: Product; onClose: () => void; onChoose: (product: Product) => void }) {
  return <div className="dialog-backdrop" role="presentation" onMouseDown={onClose}><section className="product-dialog" role="dialog" aria-modal="true" aria-labelledby="dialog-title" onMouseDown={(event) => event.stopPropagation()}><button className="dialog-close" type="button" onClick={onClose} aria-label="Close details"><X /></button><img src={product.image} alt={`${product.title} wireless earbuds`} /><div className="dialog-content"><span className="product-model">{product.model}</span><h2 id="dialog-title">{product.title}</h2><div className="dialog-price">{formatNtd(product.price)} <span>Reference {formatNtd(product.referencePrice)}</span></div><dl><div><dt>Condition</dt><dd>Grade {product.condition}</dd></div><div><dt>Battery health</dt><dd>{product.battery}%</dd></div><div><dt>Compatibility</dt><dd>{product.compatibility}</dd></div><div><dt>Location</dt><dd><MapPin /> {product.location}</dd></div><div><dt>Seller</dt><dd>{product.seller} · {product.sellerRating} ({product.sellerReviews})</dd></div><div><dt>Protection</dt><dd>{product.warranty}</dd></div></dl><p className="caveat"><Info /> {product.caveat}</p><button className="primary-button" type="button" onClick={() => onChoose(product)}>Choose this product <ArrowRight /></button></div></section></div>;
}

function FormField({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return <div className="form-field"><div className="field-label"><strong>{label}</strong>{hint ? <span>{hint}</span> : null}</div>{children}</div>;
}

function Segmented({ options, labels, value, onChange }: { options: string[]; labels?: string[]; value: string; onChange: (value: string) => void }) {
  return <div className="segmented">{options.map((option, index) => <button className={value === option ? "selected" : ""} type="button" onClick={() => onChange(option)} key={option}>{labels?.[index] ?? option}</button>)}</div>;
}

function ChoiceCards({ value, onChange }: { value: ParticipantProfile["priority"]; onChange: (value: ParticipantProfile["priority"]) => void }) {
  const options: Array<{ value: ParticipantProfile["priority"]; title: string; copy: string }> = [
    { value: "balanced", title: "Best overall", copy: "A balanced everyday choice" },
    { value: "calls", title: "Clear calls", copy: "Voice quality and microphones" },
    { value: "battery", title: "Battery life", copy: "Longer use between charges" },
    { value: "value", title: "Best value", copy: "Strong fit for the price" },
  ];
  return <div className="choice-cards">{options.map((option) => <button className={value === option.value ? "selected" : ""} type="button" onClick={() => onChange(option.value)} key={option.value}><span>{option.title}</span><small>{option.copy}</small>{value === option.value ? <Check /> : null}</button>)}</div>;
}

function Scale({ value, onChange }: { value: number; onChange: (value: 1 | 2 | 3 | 4 | 5) => void }) {
  return <div className="number-scale">{[1, 2, 3, 4, 5].map((number) => <button className={value === number ? "selected" : ""} type="button" onClick={() => onChange(number as 1 | 2 | 3 | 4 | 5)} key={number}>{number}</button>)}</div>;
}

function Likert({ value, onChange }: { value?: number; onChange: (value: number) => void }) {
  return <div className="likert"><span>Strongly disagree</span><div>{[1, 2, 3, 4, 5, 6, 7].map((number) => <label key={number}><input type="radio" checked={value === number} onChange={() => onChange(number)} /><i>{number}</i></label>)}</div><span>Strongly agree</span></div>;
}

"use client";

import {
  ArrowLeft,
  ArrowRight,
  Bot,
  Check,
  Download,
  Info,
  Loader2,
  Lock,
  MapPin,
  Minus,
  Package,
  Receipt,
  RotateCcw,
  Search,
  ShieldCheck,
  ShoppingCart,
  SlidersHorizontal,
  Sparkles,
  Star,
  Trash2,
  Truck,
  UploadCloud,
  X,
} from "lucide-react";
import { Dispatch, FormEvent, SetStateAction, useEffect, useMemo, useRef, useState } from "react";
import { poolFor } from "@/src/data/catalog";
import {
  DELIVERY_FEE,
  SET_SIZE,
  agencyConfig,
  buildOrder,
  defaultMandate,
  formatNtd,
  mandateSummary,
  narrowingSummary,
  agentPick,
  priorities,
  rankProducts,
  reasonFor,
  recommendationReason,
  selectDisplayed,
  levelChoiceCards,
  perScenarioCards,
  finalCards,
  perScenarioKeys,
  finalKeys,
  shuffledTiers,
  tierConfig,
  type AgencyLevel,
  type ConditionGrade,
  type Decision,
  type InvolvementTier,
  type Mandate,
  type ParticipantProfile,
  type LevelChange,
  type PlacedOrder,
  type Product,
  type ScaleKey,
  type ScenarioResult,
  type SurveyCard,
  type SurveyVisual,
  type StudyEvent,
  type StudyEventKind,
  type SurveyResponse,
} from "@/src/lib/study";

/**
 * Storefront-first study instrument.
 *
 * The participant lands in a marketplace of eighteen listings with an AI
 * assistance panel above it. Setting the panel up and running it narrows the
 * pool to four; what the assistant may then do with those four is the agency
 * manipulation (L1-L4).
 *
 * Adding to the cart is deliberately NOT the purchase. Checkout is the terminal
 * act, so browsing behaviour and the purchase decision stay separable in the
 * event log.
 *
 * The agency level is CHOSEN by the participant in the assistance panel, not
 * assigned. The measure of interest is therefore which level they pick for a
 * given involvement tier, what they end on, and every move between.
 */
type Phase = "brief" | "shop" | "survey" | "final" | "complete";

type PanelState = "idle" | "setup" | "done";
/** What happens when the participant dismisses the order confirmation. */
type OrderFlow = { order: PlacedOrder; next: "continue" | "stay" };

/** Submitting posts the session to the researcher's machine; "error" is the
    only state in which the participant is offered the file to download. */
type SubmitState = "idle" | "sending" | "sent" | "error";

/**
 * One id for the whole participant, not per scenario. All three scenarios are
 * written to a single record under this key — losing it would silently orphan
 * two thirds of a session.
 */
function makeParticipantId() {
  return `P-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
}

function formatSold(sold: number) {
  return sold >= 1000 ? `${(sold / 1000).toFixed(1)}k sold` : `${sold} sold`;
}

function discountPct(product: Product) {
  return Math.round((1 - product.price / product.referencePrice) * 100);
}

export function StudyPrototype() {
  /* Random assignment and the session id are client-only: generating them
     during SSR makes the server and client markup disagree. Both are settled in
     the mount effect below, and nothing renders until they are. */
  /** Null until the participant picks one in the assistance panel. */
  const [level, setLevel] = useState<AgencyLevel | null>(null);
  /** Randomised per participant and fixed for the session. */
  const [tierOrder, setTierOrder] = useState<InvolvementTier[]>(["low", "medium", "high"]);
  const [scenarioIndex, setScenarioIndex] = useState(0);
  const [scenarios, setScenarios] = useState<ScenarioResult[]>([]);
  const [participantId, setParticipantId] = useState("");
  const [ready, setReady] = useState(false);

  const [phase, setPhase] = useState<Phase>("brief");
  const [finalResponses, setFinalResponses] = useState<Partial<SurveyResponse>>({});
  /** The first level they settled on — the revealed-preference measure. */
  const [firstChosenLevel, setFirstChosenLevel] = useState<AgencyLevel | null>(null);
  const [levelChanges, setLevelChanges] = useState<LevelChange[]>([]);
  const [participantName, setParticipantName] = useState("");
  const [panel, setPanel] = useState<PanelState>("idle");
  const [running, setRunning] = useState(false);
  const [profile, setProfile] = useState<ParticipantProfile>({
    budget: tierConfig.medium.budget.default,
    priority: "balanced",
    condition: "C",
    familiarity: 3,
    searchTendency: 3,
  });
  const [mandate, setMandate] = useState<Mandate | null>(null);
  const [decision, setDecision] = useState<Decision | null>(null);
  const [proposedId, setProposedId] = useState<string | null>(null);
  const [inspecting, setInspecting] = useState<Product | null>(null);
  const [responses, setResponses] = useState<Partial<SurveyResponse>>({});
  const [events, setEvents] = useState<StudyEvent[]>([]);
  const [saved, setSaved] = useState(false);
  /** Where the participant's own submission got to. */
  const [submitState, setSubmitState] = useState<SubmitState>("idle");

  /* cart and fulfilment */
  const [cart, setCart] = useState<string[]>([]);
  /** Cart lines the assistant put there, so the drawer can say who added them. */
  const [assistantAdded, setAssistantAdded] = useState<string[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [addingId, setAddingId] = useState<string | null>(null);
  const [placing, setPlacing] = useState(false);
  const [orderFlow, setOrderFlow] = useState<OrderFlow | null>(null);
  /** Survives dismissing the confirmation, so a multi-item cart is recorded in full. */
  const [purchasedIds, setPurchasedIds] = useState<string[]>([]);
  const [toast, setToast] = useState<string | null>(null);

  const startedAt = useRef(Date.now());
  const railRef = useRef<HTMLDivElement | null>(null);
  const timers = useRef<number[]>([]);
  /** Set at L3 when an order is approved, so checkout records the right route. */
  const approved = useRef<{ id: string; changed: boolean } | null>(null);

  /**
   * Nothing is read from the URL. The researcher hands out one link, and every
   * participant gets the same thing: all three tiers in their own randomised
   * order, with the agency level left unset so their first pick is genuinely
   * theirs. A ?level= that preselected the dial would seed the one measure the
   * study is built to observe.
   */
  useEffect(() => {
    setTierOrder(shuffledTiers());
    setParticipantId(makeParticipantId());
    startedAt.current = Date.now();
    setReady(true);
  }, []);

  /* Every simulated delay is tracked so a restart mid-flight cannot land a
     stale callback on the next session. */
  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);
  function later(fn: () => void, ms: number) {
    timers.current.push(window.setTimeout(fn, ms));
  }

  const tier = tierOrder[scenarioIndex] ?? tierOrder[0];
  const tierCfg = tierConfig[tier];
  const scenarioTotal = tierOrder.length;
  const isLastScenario = scenarioIndex >= scenarioTotal - 1;

  useEffect(() => {
    setProfile((current) => ({ ...current, budget: tierConfig[tier].budget.default }));
  }, [tier]);

  const pool = useMemo(() => poolFor(tier), [tier]);
  const ranked = useMemo(() => rankProducts(pool, profile), [pool, profile]);
  const displayed = useMemo(() => selectDisplayed(ranked), [ranked]);
  const topPick = displayed[0];
  const proposed = displayed.find((item) => item.id === proposedId) ?? topPick;
  const agentBought = useMemo(
    () => (mandate ? agentPick(ranked, mandate) : null),
    [ranked, mandate],
  );
  const shortlistIds = useMemo(() => new Set(displayed.map((item) => item.id)), [displayed]);
  const cartProducts = useMemo(
    () => cart.map((id) => pool.find((item) => item.id === id)).filter((item): item is Product => Boolean(item)),
    [cart, pool],
  );
  const cartTotal = cartProducts.reduce((sum, item) => sum + item.price, 0);
  const hasRun = panel === "done";
  /* Reasons are an L2+ affordance. L1 is browse-only; if it explained itself it
     would stop being distinguishable from L2. */
  const showsReasons = level !== "L1";

  /**
   * `atLevel` exists for the one caller that logs a level change: `level` is
   * still the old value in that render, so without the override the event that
   * records the move to L3 would be stamped L1.
   */
  function log(kind: StudyEventKind, detail?: string, atLevel?: AgencyLevel) {
    setEvents((current) => [
      ...current,
      { kind, at: Date.now() - startedAt.current, level: atLevel ?? level, tier, detail },
    ]);
  }

  const now = () => Date.now() - startedAt.current;

  function begin(event: FormEvent) {
    event.preventDefault();
    if (!participantName.trim()) return;
    if (scenarioIndex === 0) log("session_start", participantName.trim());
    log("scenario_start", `${tier} (task ${scenarioIndex + 1} of ${scenarioTotal})`);
    log("browse_view", `${pool.length} listings`);
    setPhase("shop");
    /* The dial opens with the store rather than hiding behind "Set up
       assistance". Which level they choose is the study's main measure, so it
       has to be the first thing in front of them at the start of every task —
       but it opens unset, so the choice is still theirs to make or skip. */
    setPanel("setup");
    log("assistant_open", "opened with the store");
  }

  function openPanel() {
    if (panel === "idle") log("assistant_open");
    if (level === "L4" && !mandate) setMandate(defaultMandate(profile));
    setPanel("setup");
  }

  function runAssistant(event: FormEvent) {
    event.preventDefault();
    log("preferences_complete", `budget ${profile.budget} · ${profile.priority} · grade ${profile.condition}`);
    if (level === "L4" && mandate) log("mandate_set", mandateSummary(mandate).join(" · "));
    setProposedId(null);
    setRunning(true);
    /* A visible working beat — without it L4 looks like the page merely
       re-rendered rather than the agent having acted. */
    later(() => {
      setRunning(false);
      setPanel("done");
      log("assistant_run", `${SET_SIZE} of ${pool.length} shortlisted`);
      log("results_view", level === "L4" ? "agent executed inside the mandate" : `${SET_SIZE} listings shown`);
      railRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });

      /* L4 acts on its own authority, so the participant learns about the
         order the way they would in life: a confirmation arrives. */
      if (level === "L4") {
        const bought = agentPick(rankProducts(pool, profile), mandate ?? defaultMandate(profile));
        if (bought) {
          /* It uses the same cart the participant would: they watch it put the
             item in, then it checks out on its own authority. */
          later(() => {
            setCart([bought.id]);
            setAssistantAdded([bought.id]);
            log("add_to_cart", `${bought.id} (agent)`);
            showToast(`Your assistant added ${bought.title} to your cart`);
            setCartOpen(true);
          }, 500);
          later(() => {
            setCartOpen(false);
            setPlacing(true);
            log("checkout", `${bought.id} (agent)`);
          }, 2100);
          later(() => {
            setPlacing(false);
            log("buy", `${bought.id} (agent)`);
            setPurchasedIds([bought.id]);
            setOrderFlow({ order: buildOrder([bought], "assistant", participantName), next: "stay" });
          }, 3600);
        }
      }
    }, 1100);
  }

  function inspect(product: Product) {
    setInspecting(product);
    log("product_view", product.id);
  }

  function showToast(message: string) {
    setToast(message);
    later(() => setToast((current) => (current === message ? null : current)), 2600);
  }

  function addToCart(product: Product) {
    if (cart.includes(product.id)) {
      setInspecting(null);
      setCartOpen(true);
      log("cart_view", "already in cart");
      return;
    }
    setAddingId(product.id);
    later(() => {
      setAddingId(null);
      setCart((current) => [...current, product.id]);
      log("add_to_cart", product.id);
      setInspecting(null);
      showToast(`${product.title} added to your cart`);
    }, 650);
  }

  function removeFromCart(productId: string) {
    setCart((current) => current.filter((id) => id !== productId));
    log("remove_from_cart", productId);
  }

  function openCart() {
    setCartOpen(true);
    log("cart_view", `${cart.length} item(s)`);
  }

  function record(next: Decision) {
    setDecision(next);
    setInspecting(null);
  }

  function checkout() {
    if (!cartProducts.length) return;
    const ids = cartProducts.map((item) => item.id);
    log("checkout", ids.join(", "));
    setCartOpen(false);
    setPlacing(true);
    later(() => {
      setPlacing(false);
      /* Behavioural adherence: did they buy the assistant's set or go round it. */
      const offSet = hasRun && ids.some((id) => !shortlistIds.has(id));
      log(offSet ? "off_set_buy" : "buy", ids.join(", "));
      setPurchasedIds(ids);
      /* An L3 order that was approved and then checked out is an approval, not
         a free purchase — the distinction matters for the route analysis. */
      const wasApproved = approved.current && ids.length === 1 && ids[0] === approved.current.id;
      const next: Decision = {
        outcome: "accepted",
        productId: ids.length === 1 ? ids[0] : null,
        route: wasApproved
          ? approved.current!.changed ? "approved_after_change" : "approved"
          : "bought",
        atMs: now(),
      };
      record(next);
      setOrderFlow({ order: buildOrder(cartProducts, "you", participantName), next: "continue" });
    }, 1500);
  }

  function defer() {
    log("defer");
    record({ outcome: "deferred", productId: null, route: "deferred", atMs: now() });
    setPhase("survey");
  }

  /**
   * Approving does not buy. It moves the assistant's prepared order into the
   * cart, where the participant completes the purchase like any other — so the
   * cart is the single path to checkout at every level.
   */
  function approve(product: Product, changed: boolean) {
    log("approve_order", `${product.id}${changed ? " (after change)" : ""}`);
    approved.current = { id: product.id, changed };
    setAddingId(product.id);
    later(() => {
      setAddingId(null);
      setCart((current) => (current.includes(product.id) ? current : [...current, product.id]));
      setAssistantAdded((current) => (current.includes(product.id) ? current : [...current, product.id]));
      log("add_to_cart", `${product.id} (approved)`);
      setCartOpen(true);
    }, 700);
  }

  function reject(product: Product) {
    log("reject_order", product.id);
    approved.current = null;
    setCart((current) => current.filter((id) => id !== product.id));
    setAssistantAdded((current) => current.filter((id) => id !== product.id));
    record({ outcome: "rejected", productId: product.id, route: "rejected", atMs: now() });
    setPhase("survey");
  }

  function keepOrder(product: Product) {
    log("keep_order", product.id);
    record({ outcome: "accepted", productId: product.id, route: "kept", atMs: now() });
    setPurchasedIds([product.id]);
    setPhase("survey");
  }

  function cancelOrder(product: Product) {
    log("cancel_order", product.id);
    record({ outcome: "rejected", productId: product.id, route: "cancelled", atMs: now() });
    setPurchasedIds([]);
    setCart([]);
    setAssistantAdded([]);
    setPhase("survey");
  }

  function dismissOrder() {
    const next = orderFlow?.next;
    setOrderFlow(null);
    if (next === "continue") setPhase("survey");
  }

  function changeSelection(product: Product) {
    setProposedId(product.id);
    setInspecting(null);
    log("change_selection", product.id);
  }

  /** Clear everything so a level switch gives that level a clean run. */
  /**
   * Clears everything the previous level produced. Deliberately does NOT touch
   * the panel: the only caller switches level from inside the open panel, and
   * collapsing it there would throw the participant back to the grid
   * mid-setup.
   */
  function resetShopState() {
    setRunning(false);
    setDecision(null);
    setProposedId(null);
    setMandate(null);
    setCart([]);
    setAssistantAdded([]);
    setCartOpen(false);
    setAddingId(null);
    setPlacing(false);
    setOrderFlow(null);
    setPurchasedIds([]);
    setInspecting(null);
    approved.current = null;
  }

  /**
   * Picking a level in the assistance panel. The first pick is recorded
   * separately from every later move; switching after a run resets the shop so
   * each level is exercised from a clean state.
   */
  function pickLevel(next: AgencyLevel) {
    if (next === level) return;
    const first = firstChosenLevel === null;
    if (first) setFirstChosenLevel(next);
    setLevel(next);
    log(first ? "level_chosen" : "level_changed", first ? next : `${level} → ${next}`, next);
    setLevelChanges((current) => [
      ...current,
      { level: next, source: first ? "chosen" : "adjusted", atMs: now() },
    ]);
    if (!first) {
      resetShopState();
      setPanel("setup");
    }
    /* L4 acts on its own authority, so it needs its mandate the moment it is
       picked — the panel renders those rules inline, and without one the
       receipt panel and its keep/cancel decision never appear. Set after any
       reset above so it is not cleared again. */
    setMandate(next === "L4" ? defaultMandate(profile) : null);
  }

  /** Freeze this scenario before any of its state is cleared for the next. */
  function snapshotScenario(): ScenarioResult {
    const purchased = decision?.outcome === "accepted" ? purchasedIds : [];
    return {
      tier,
      order: scenarioIndex + 1,
      firstChosenLevel,
      finalLevel: level,
      levelChanges,
      assistantRun: hasRun,
      profile,
      mandate,
      shown: hasRun ? displayed.map((item) => item.id) : [],
      agentSelected:
        level === "L4" ? agentBought?.id ?? null : level === "L3" ? proposed?.id ?? null : null,
      decision,
      purchasedIds: purchased,
      cart: [...cart],
      boughtOutsideShortlist:
        hasRun && purchased.length ? purchased.some((id) => !shortlistIds.has(id)) : null,
      responses,
      endedAtMs: now(),
    };
  }

  /** Everything that belongs to one scenario and must not leak into the next. */
  function clearScenarioState() {
    resetShopState();
    setLevel(null);
    setFirstChosenLevel(null);
    setLevelChanges([]);
    setResponses({});
    setProfile({
      budget: tierConfig[tierOrder[scenarioIndex + 1] ?? tier].budget.default,
      priority: "balanced",
      condition: "C",
      familiarity: 3,
      searchTendency: 3,
    });
  }

  /**
   * Ends a scenario. The completed record is appended and written out
   * immediately, so a browser crash mid-session cannot cost the scenarios
   * already finished.
   */
  function submitSurvey() {
    log("survey_submit", `${tier} (scenario ${scenarioIndex + 1})`);
    const done = [...scenarios, snapshotScenario()];
    setScenarios(done);
    persist({ scenarios: done });
    clearScenarioState();
    if (isLastScenario) {
      setPhase("final");
    } else {
      setScenarioIndex((current) => current + 1);
      setPhase("brief");
    }
  }

  function submitFinal() {
    log("final_submit");
    setPhase("complete");
    setSaved(true);
    persist({ finalResponses, completedAt: new Date().toISOString() });
  }

  function persist(override: Partial<ReturnType<typeof buildPayload>>) {
    try {
      window.localStorage.setItem(
        `agency-study-${participantId}`,
        JSON.stringify({ ...buildPayload(), ...override }),
      );
    } catch {
      /* private browsing — the response is still submitted to the server */
    }
  }

  function buildPayload() {
    return {
      participantId,
      participantName: participantName.trim(),
      completedAt: new Date().toISOString(),

      design: {
        involvement: "within-subjects",
        agencyLevel: "participant-chosen",
        tierOrder,
        setSize: SET_SIZE,
        scenarioCount: tierOrder.length,
      },

      /* One entry per involvement tier, in the order they were run. */
      scenarios,
      /* Asked once, about the assistant as a whole. */
      finalResponses,
      events,
    };
  }

  /* The participant submits; the session lands in ./responses on the machine
     serving the study, so nobody has to send a file on afterwards. */
  async function submitSession() {
    if (submitState === "sending" || submitState === "sent") return;
    setSubmitState("sending");
    log("session_submit_start");
    try {
      const response = await fetch("/api/responses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(buildPayload()),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      setSubmitState("sent");
      log("session_submit_ok");
    } catch (error) {
      /* A dropped tunnel must not cost the session: the local copy is still in
         localStorage, and the fallback download appears on the screen. */
      console.error("[study] submit failed", error);
      setSubmitState("error");
      log("session_submit_failed");
    }
  }

  function downloadSession() {
    const blob = new Blob([JSON.stringify(buildPayload(), null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    const who = participantName.trim().replace(/[^a-z0-9]+/gi, "-").toLowerCase();
    anchor.href = url;
    anchor.download = `${participantId}${who ? `-${who}` : ""}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  function restart() {
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current = [];
    log("restart");
    setPhase("brief");
    setScenarioIndex(0);
    setScenarios([]);
    setTierOrder((current) => (current.length === 1 ? current : shuffledTiers()));
    setFinalResponses({});
    /* A fresh participant means a fresh id — reusing one would merge two
       people's scenarios into a single record. */
    setParticipantId(makeParticipantId());
    setLevel(null);
    setFirstChosenLevel(null);
    setLevelChanges([]);
    setParticipantName("");
    setPanel("idle");
    setRunning(false);
    setDecision(null);
    setProposedId(null);
    setMandate(null);
    setResponses({});
    setEvents([]);
    setSaved(false);
    setSubmitState("idle");
    setCart([]);
    setAssistantAdded([]);
    setCartOpen(false);
    setAddingId(null);
    setPlacing(false);
    setOrderFlow(null);
    setPurchasedIds([]);
    setToast(null);
    approved.current = null;
    startedAt.current = Date.now();
  }

  if (!ready) return <div className="shell" />;

  /* Once the L4 agent has spent the participant's money the store is
     browse-only; the decision left to them is keep or cancel. */
  const shoppingOpen = !(level === "L4" && hasRun);

  return (
    <div className="shell" id="top">
      <ResearcherBar
        participantId={participantId}
        tier={tier}
        scenario={scenarioIndex + 1}
        total={scenarioTotal}
        onRestart={restart}
        onSubmit={submitSession}
        onDownload={downloadSession}
        submitState={submitState}
        canSubmit={phase === "complete"}
      />

      <Topbar
        category={tierCfg.category}
        name={participantName}
        cartCount={cart.length}
        onCart={openCart}
        showCart={phase === "shop"}
      />

      {phase === "brief" && (
        <Brief
          tier={tier}
          scenario={scenarioIndex + 1}
          total={scenarioTotal}
          name={participantName}
          setName={setParticipantName}
          onBegin={begin}
        />
      )}

      {phase === "shop" && (
        <main className="shop">
          <AssistancePanel
            level={level}
            tier={tier}
            onPickLevel={pickLevel}
            state={panel}
            running={running}
            profile={profile}
            setProfile={setProfile}
            mandate={mandate}
            setMandate={setMandate}
            poolSize={pool.length}
            onOpen={openPanel}
            onRun={runAssistant}
            onCollapse={() => setPanel(hasRun ? "done" : "idle")}
          />

          <div ref={railRef}>
            {hasRun && level && (
              <Shortlist
                level={level}
                profile={profile}
                displayed={displayed}
                poolSize={pool.length}
                proposed={proposed}
                proposedChanged={Boolean(proposedId) && proposedId !== topPick?.id}
                mandate={mandate}
                agentBought={agentBought}
                showsReasons={showsReasons}
                cart={cart}
                addingId={addingId}
                onInspect={inspect}
                onAdd={addToCart}
                onDefer={defer}
                onApprove={approve}
                onReject={reject}
                onKeep={keepOrder}
                onCancel={cancelOrder}
                onChange={changeSelection}
              />
            )}
          </div>

          <Catalogue
            tier={tier}
            pool={pool}
            hasRun={hasRun}
            shortlistIds={shortlistIds}
            boughtId={level === "L4" ? agentBought?.id ?? null : null}
            cart={cart}
            addingId={addingId}
            canShop={shoppingOpen}
            onInspect={inspect}
            onAdd={addToCart}
          />

          <div className="shop-footer">
            <button className="text-button" type="button" onClick={defer}>
              I do not want to buy anything right now
            </button>
          </div>
        </main>
      )}

      {phase === "survey" && (
        <Survey
          cards={perScenarioCards}
          keys={perScenarioKeys}
          heading={`Scenario ${scenarioIndex + 1} of ${scenarioTotal} · a few questions`}
          lede={
            decision?.outcome === "accepted"
              ? "You went ahead with a purchase."
              : decision?.outcome === "rejected"
                ? "You did not go ahead with the order."
                : "You chose not to buy anything."
          }
          submitLabel={isLastScenario ? "Continue" : "Next scenario"}
          level={level}
          name={participantName}
          decision={decision}
          focusProduct={
            (decision?.productId ? pool.find((item) => item.id === decision.productId) : null) ??
            (purchasedIds[0] ? pool.find((item) => item.id === purchasedIds[0]) : null) ??
            (hasRun ? topPick : null) ??
            null
          }
          shortlist={hasRun ? displayed : []}
          responses={responses}
          setResponses={setResponses}
          onSubmit={submitSurvey}
        />
      )}

      {phase === "final" && (
        <Survey
          cards={finalCards}
          keys={finalKeys}
          heading="Last step"
          lede="These are about the assistant across all three shopping tasks."
          submitLabel="Finish"
          level={null}
          name={participantName}
          decision={null}
          focusProduct={null}
          shortlist={[]}
          responses={finalResponses}
          setResponses={setFinalResponses}
          onSubmit={submitFinal}
        />
      )}

      {phase === "complete" && (
        <Complete
          name={participantName}
          participantId={participantId}
          scenarios={scenarios}
          saved={saved}
          submitState={submitState}
          onSubmit={submitSession}
          onDownload={downloadSession}
          onRestart={restart}
        />
      )}

      {inspecting && (
        <ProductDialog
          product={inspecting}
          level={level}
          profile={profile}
          hasRun={hasRun}
          canShop={shoppingOpen}
          inCart={cart.includes(inspecting.id)}
          adding={addingId === inspecting.id}
          inShortlist={shortlistIds.has(inspecting.id)}
          showsReasons={showsReasons}
          rank={displayed.findIndex((item) => item.id === inspecting.id) + 1}
          onClose={() => setInspecting(null)}
          onAdd={addToCart}
          onChange={changeSelection}
        />
      )}

      {cartOpen && (
        <CartDrawer
          items={cartProducts}
          assistantAdded={assistantAdded}
          total={cartTotal}
          name={participantName}
          level={level}
          canCheckout={shoppingOpen}
          onRemove={removeFromCart}
          onCheckout={checkout}
          onClose={() => setCartOpen(false)}
        />
      )}

      {placing && <PlacingOverlay />}

      {orderFlow && (
        <OrderConfirmation
          order={orderFlow.order}
          products={orderFlow.order.productIds
            .map((id) => pool.find((item) => item.id === id))
            .filter((item): item is Product => Boolean(item))}
          continueLabel={orderFlow.next === "continue" ? "Continue to a few questions" : "Back to the store"}
          onDismiss={dismissOrder}
        />
      )}

      {toast && (
        <div className="toast" role="status">
          <Check /> {toast}
          <button type="button" onClick={openCart}>View cart</button>
        </div>
      )}
    </div>
  );
}

/* ── modal shell ────────────────────────────────────────────────────────── */

/**
 * One overlay for every surface that interrupts the store: the task briefing,
 * the assistance setup and the questionnaire. They were full-page sections
 * before, which meant three different layouts to keep responsive and a lot of
 * vertical drift on a phone. As a modal each one gets the same contract — a
 * fixed head, a single scrolling body and a foot that stays reachable — and on
 * a narrow screen it becomes a full-height sheet rather than a shrunken card.
 *
 * `onClose` is optional on purpose: the briefing and the survey are not
 * dismissable, and passing no handler is what makes them modal in the real
 * sense (no backdrop click, no Escape).
 */
function Modal({
  label, size = "md", className = "", onClose, children,
}: {
  label: string;
  size?: "sm" | "md" | "lg";
  className?: string;
  onClose?: () => void;
  children: React.ReactNode;
}) {
  useEffect(() => {
    /* The page behind must not scroll with the sheet, or a phone ends up
       scrolling the catalogue while the participant drags the survey. */
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape" && onClose) onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (onClose && event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className={`modal modal-${size}${className ? ` ${className}` : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label={label}
      >
        {children}
      </div>
    </div>
  );
}

function ModalHead({
  kicker, title, sub, onClose, children,
}: {
  kicker?: string;
  title: string;
  sub?: string;
  onClose?: () => void;
  children?: React.ReactNode;
}) {
  return (
    <header className="modal-head">
      <div className="modal-titles">
        {kicker && <span className="kicker">{kicker}</span>}
        <h2>{title}</h2>
        {sub && <p>{sub}</p>}
        {children}
      </div>
      {onClose && (
        <button className="modal-close" type="button" onClick={onClose} aria-label="Close">
          <X />
        </button>
      )}
    </header>
  );
}

/* ── chrome ─────────────────────────────────────────────────────────────── */

function Topbar({
  category, name, cartCount, onCart, showCart,
}: {
  category: string;
  name: string;
  cartCount: number;
  onCart: () => void;
  showCart: boolean;
}) {
  return (
    <header className="topbar">
      <div className="topbar-inner">
        <a className="brand" href="#top">
          <span className="brand-mark"><Bot /></span>
          <span className="brand-name">Shop</span>
        </a>
        <div className="topbar-search">
          <input readOnly value={category} aria-label="Search" />
          <button type="button" aria-label="Search"><Search /></button>
        </div>
        <div className="topbar-right">
          {name && <span className="greeting">Hi, {name.split(" ")[0]}</span>}
          {showCart ? (
            <button className="cart" type="button" onClick={onCart} aria-label={`Cart, ${cartCount} item(s)`}>
              <ShoppingCart />
              {cartCount > 0 && <i>{cartCount}</i>}
            </button>
          ) : (
            <span className="cart" aria-hidden="true"><ShoppingCart /></span>
          )}
        </div>
      </div>
      <nav className="topbar-chips">
        <span>Free shipping over NT$490</span>
        <span>7-day returns on most listings</span>
        <span>Seller ratings verified</span>
      </nav>
    </header>
  );
}

/**
 * Deliberately shows the participant id and the task in progress, and NOTHING
 * about the agency level. The level is the participant's to choose, and a
 * researcher sitting beside them who can read "L1" off the screen is in a
 * position to nudge it — the one variable that must stay uncontaminated.
 * The tier order is not shown either: it is in the export, and on screen it
 * would only tell the participant what is coming next.
 */
function ResearcherBar({
  participantId, tier, scenario, total, onRestart, onSubmit, onDownload, submitState, canSubmit,
}: {
  participantId: string;
  tier: InvolvementTier;
  scenario: number;
  total: number;
  onRestart: () => void;
  onSubmit: () => void;
  onDownload: () => void;
  submitState: SubmitState;
  canSubmit: boolean;
}) {
  return (
    <div className="researcher-bar">
      <span><SlidersHorizontal /> Researcher controls</span>
      <span className="researcher-id">{participantId || "…"}</span>
      <span className="researcher-note">
        Task {scenario} of {total} · {tierConfig[tier].label.replace(" involvement", "")}
      </span>
      <button type="button" onClick={onRestart}><RotateCcw /> Restart</button>
      <button
        type="button"
        onClick={onSubmit}
        disabled={!canSubmit || submitState === "sending" || submitState === "sent"}
      >
        {submitState === "sending" ? <Loader2 className="spin" /> : submitState === "sent" ? <Check /> : <UploadCloud />}
        {submitState === "sent" ? "Submitted" : "Submit"}
      </button>
      {/* Only worth a click when the submit did not land. */}
      {submitState === "error" && (
        <button type="button" onClick={onDownload}><Download /> JSON</button>
      )}
    </div>
  );
}

/* ── task briefing ──────────────────────────────────────────────────────── */

function Brief({
  tier, scenario, total, name, setName, onBegin,
}: {
  tier: InvolvementTier;
  scenario: number;
  total: number;
  name: string;
  setName: (name: string) => void;
  onBegin: (event: FormEvent) => void;
}) {
  const cfg = tierConfig[tier];
  /* The name is only asked once — the same participant runs every scenario. */
  const first = scenario === 1;
  return (
    <Modal label="Task briefing" size="md" className="brief-modal">
      <form className="modal-form" onSubmit={onBegin}>
        <div className="modal-body">
          <span className="kicker">
            {total > 1 ? `Shopping task ${scenario} of ${total}` : "Simulated shopping task"}
          </span>
          {total > 1 && (
            <div className="scenario-pips" aria-hidden="true">
              {Array.from({ length: total }, (_, i) => (
                <span key={i} className={i < scenario - 1 ? "done" : i === scenario - 1 ? "current" : ""} />
              ))}
            </div>
          )}
          <h1>{first ? "You are shopping for" : "Next up:"} {cfg.category}.</h1>
          <p className="lede">{cfg.task} {cfg.stakes}</p>

          {first && <label className="name-field">
            <strong>What should we call you?</strong>
            <span>Used to address you in the store and to label your submitted response.</span>
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Your name"
              maxLength={40}
              autoComplete="name"
              autoFocus
              required
            />
          </label>}

          <ul className="brief-points">
            <li><Sparkles /><div><strong>There is an AI assistant on this store</strong><span>It can do as little or as much as you want.</span></div></li>
            <li><Lock /><div><strong>You decide how much it does</strong><span>Set that yourself in the assistance panel, and change it whenever you like.</span></div></li>
            <li><ShieldCheck /><div><strong>You are free to browse</strong><span>{first ? "Every listing is open to you, with or without the assistant." : "A different catalogue this time. Set the assistant however you like — it does not have to match last time."}</span></div></li>
          </ul>
        </div>

        <div className="modal-foot">
          <p className="quiet-note">Everything here is a study stimulus. No real product is bought and no payment is taken.</p>
          <button className="primary-button" type="submit" disabled={!name.trim()}>
            {first ? "Enter the store" : "Start this task"} <ArrowRight />
          </button>
        </div>
      </form>
    </Modal>
  );
}

/* ── AI assistance panel ────────────────────────────────────────────────── */

function AssistancePanel({
  level, tier, onPickLevel, state, running, profile, setProfile, mandate, setMandate, poolSize, onOpen, onRun, onCollapse,
}: {
  level: AgencyLevel | null;
  tier: InvolvementTier;
  onPickLevel: (level: AgencyLevel) => void;
  state: PanelState;
  running: boolean;
  profile: ParticipantProfile;
  setProfile: (profile: ParticipantProfile) => void;
  mandate: Mandate | null;
  setMandate: (mandate: Mandate) => void;
  poolSize: number;
  onOpen: () => void;
  onRun: (event: FormEvent) => void;
  onCollapse: () => void;
}) {
  const cfg = tierConfig[tier];
  const agency = level ? agencyConfig[level] : null;
  const open = state === "setup";

  return (
    <>
      <section className="assist" aria-label="AI assistance">
        <div className="assist-strip">
          <span className="assist-mark"><Sparkles /></span>
          <div className="assist-titles">
            <strong>{agency && level ? `AI assistance · ${level} ${agency.name}` : "AI assistance"}</strong>
            <span>
              {agency ? `${agency.adds}. ${agency.whoActs}.` : "You decide how much it does. Open this to set it up."}
            </span>
          </div>
          {state === "done" && !open && (
            <div className="assist-summary">
              <span>Up to {formatNtd(profile.budget)}</span>
              <span>{cfg.priorityLabels[profile.priority].title}</span>
              <span>Grade {profile.condition}+</span>
            </div>
          )}
          <button className="assist-toggle" type="button" onClick={onOpen}>
            {state === "done" ? "Adjust" : "Set up assistance"}
            <SlidersHorizontal />
          </button>
        </div>
      </section>

      {open && (
        <Modal label="Set up AI assistance" size="lg" className="assist-modal" onClose={onCollapse}>
          <ModalHead
            kicker="AI assistance"
            title="How much should the assistant do?"
            sub="Your choice, and you can change it at any point."
            onClose={onCollapse}
          />
          <form className="modal-form" onSubmit={onRun}>
            <div className="modal-body">
          <div className="level-switch">
            <div className="level-switch-options">
              {levelChoiceCards.map((entry) => (
                <button
                  key={entry.level}
                  type="button"
                  className={entry.level === level ? "level-option active" : "level-option"}
                  aria-pressed={entry.level === level}
                  onClick={() => onPickLevel(entry.level)}
                >
                  <b>{entry.level}</b>
                  <strong>{entry.name}</strong>
                  <span>{entry.adds}</span>
                  <em><Lock /> {entry.whoActs}</em>
                </button>
              ))}
            </div>
          </div>

          <div className="assist-grid">
            <Field label="Maximum budget" hint="The most you are willing to spend.">
              <div className="budget-control">
                <input
                  aria-label="Maximum budget"
                  type="range"
                  min={cfg.budget.min}
                  max={cfg.budget.max}
                  step={cfg.budget.step}
                  value={profile.budget}
                  onChange={(event) => setProfile({ ...profile, budget: Number(event.target.value) })}
                />
                <output>{formatNtd(profile.budget)}</output>
              </div>
            </Field>

            <Field label="What matters most" hint="Pick the one that describes you best.">
              <div className="choice-cards">
                {priorities.map((value) => {
                  const copy = cfg.priorityLabels[value];
                  return (
                    <button
                      key={value}
                      type="button"
                      className={value === profile.priority ? "choice active" : "choice"}
                      onClick={() => setProfile({ ...profile, priority: value })}
                      aria-pressed={value === profile.priority}
                    >
                      <strong>{copy.title}</strong>
                      <span>{copy.sub}</span>
                    </button>
                  );
                })}
              </div>
            </Field>

            <Field label="Lowest condition you would accept" hint="Grade A is like new, C shows clear wear.">
              <Segmented
                options={["A", "B", "C"]}
                labels={["A only", "B or better", "Any grade"]}
                value={profile.condition}
                onChange={(value) => setProfile({ ...profile, condition: value as ConditionGrade })}
              />
            </Field>

            <Field label="How familiar are you with this kind of product?" hint="1 not at all, 5 very familiar.">
              <Scale value={profile.familiarity} onChange={(value) => setProfile({ ...profile, familiarity: value })} />
            </Field>

            <Field label="How much do you normally shop around?" hint="1 buy the first reasonable option, 5 compare everything.">
              <Scale value={profile.searchTendency} onChange={(value) => setProfile({ ...profile, searchTendency: value })} />
            </Field>
          </div>

          {level === "L4" && mandate && (
            <div className="mandate-block">
              <div className="mandate-head">
                <Lock />
                <div>
                  <strong>Rules the assistant must obey</strong>
                  <span>At this level it places the order itself and will not ask again. These rules are the only limits on what it can buy.</span>
                </div>
              </div>
              <div className="assist-grid">
                <Field label="Spending limit" hint="It may not go above this.">
                  <div className="budget-control">
                    <input
                      aria-label="Spending limit"
                      type="range"
                      min={cfg.budget.min}
                      max={cfg.budget.max}
                      step={cfg.budget.step}
                      value={mandate.maxPrice}
                      onChange={(event) => setMandate({ ...mandate, maxPrice: Number(event.target.value) })}
                    />
                    <output>{formatNtd(mandate.maxPrice)}</output>
                  </div>
                </Field>
                <Field label="Minimum condition" hint="It may not buy below this grade.">
                  <Segmented
                    options={["A", "B", "C"]}
                    labels={["A only", "B or better", "Any grade"]}
                    value={mandate.minCondition}
                    onChange={(value) => setMandate({ ...mandate, minCondition: value as ConditionGrade })}
                  />
                </Field>
                <Field label="Minimum seller rating" hint="Out of 5.">
                  <Segmented
                    options={["4.0", "4.5", "4.8"]}
                    labels={["4.0+", "4.5+", "4.8+"]}
                    value={mandate.minSellerRating.toFixed(1)}
                    onChange={(value) => setMandate({ ...mandate, minSellerRating: Number(value) })}
                  />
                </Field>
                <Field label="Protection" hint="Warranty or a return window.">
                  <Segmented
                    options={["yes", "no"]}
                    labels={["Required", "Not required"]}
                    value={mandate.requireProtection ? "yes" : "no"}
                    onChange={(value) => setMandate({ ...mandate, requireProtection: value === "yes" })}
                  />
                </Field>
              </div>
            </div>
          )}

            </div>

            <div className="modal-foot">
              <p className="assist-note">
                {level
                  ? <>It will read all {poolSize} listings on this page and come back with {SET_SIZE}.
                      {level === "L4" && " It will then place the order itself."}</>
                  : "Pick a setting above to switch the assistant on."}
              </p>
              <button className="primary-button" type="submit" disabled={running || !level}>
                {running
                  ? <><Loader2 className="spin" /> Reading {poolSize} listings…</>
                  : <>{level === "L4" ? "Authorise and run" : "Run the assistant"} <ArrowRight /></>}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}

/* ── shortlist (the assistant's four) ───────────────────────────────────── */

function Shortlist(props: {
  level: AgencyLevel;
  profile: ParticipantProfile;
  displayed: Product[];
  poolSize: number;
  proposed: Product | undefined;
  proposedChanged: boolean;
  mandate: Mandate | null;
  agentBought: Product | null;
  showsReasons: boolean;
  cart: string[];
  addingId: string | null;
  onInspect: (product: Product) => void;
  onAdd: (product: Product) => void;
  onDefer: () => void;
  onApprove: (product: Product, changed: boolean) => void;
  onReject: (product: Product) => void;
  onKeep: (product: Product) => void;
  onCancel: (product: Product) => void;
  onChange: (product: Product) => void;
}) {
  const { level, profile, displayed, poolSize, proposed, proposedChanged, mandate, agentBought, showsReasons, cart, addingId } = props;
  const agency = agencyConfig[level];

  return (
    <section className="shortlist" aria-label="What the assistant found">
      <div className="shortlist-head">
        <div>
          <span className="kicker"><Sparkles /> AI assistance · {level} {agency.name}</span>
          <h2>{level === "L4" ? "Your assistant has acted." : "Here is what the assistant found."}</h2>
          <p className="agent-brief">{agency.brief}</p>
        </div>
        <ol className="narrowing">
          {narrowingSummary(profile, poolSize).map((line) => <li key={line}>{line}</li>)}
        </ol>
      </div>

      {level === "L4" && mandate && (
        <ReceiptPanel
          mandate={mandate}
          bought={agentBought}
          onKeep={props.onKeep}
          onCancel={props.onCancel}
          onDefer={props.onDefer}
        />
      )}

      {level === "L3" && proposed && (
        <OrderPanel
          product={proposed}
          reason={recommendationReason(proposed, profile)}
          changed={proposedChanged}
          adding={addingId === proposed.id}
          onApprove={() => props.onApprove(proposed, proposedChanged)}
          onReject={() => props.onReject(proposed)}
        />
      )}

      <div className="shortlist-sub">
        <h3>
          {level === "L4"
            ? "The four it considered"
            : level === "L3"
              ? "The four it compared, and why"
              : level === "L2"
                ? "The four it shortlisted, ranked"
                : "Four matching listings"}
        </h3>
        {level === "L4" && <span>For information. The order above is already placed.</span>}
        {level === "L3" && <span>You can switch the order to any of these before approving.</span>}
        {level === "L1" && <span>In no particular order.</span>}
      </div>

      <div className="rec-grid">
        {displayed.map((product, index) => (
          <RecCard
            key={product.id}
            product={product}
            rank={index + 1}
            reason={showsReasons ? reasonFor(product, profile, index + 1) : null}
            showRank={showsReasons}
            level={level}
            inCart={cart.includes(product.id)}
            adding={addingId === product.id}
            isProposed={level === "L3" && proposed?.id === product.id}
            isBought={level === "L4" && agentBought?.id === product.id}
            onInspect={() => props.onInspect(product)}
            onAdd={() => props.onAdd(product)}
            onChange={() => props.onChange(product)}
          />
        ))}
      </div>
    </section>
  );
}

function RecCard({
  product, rank, reason, showRank, level, inCart, adding, isProposed, isBought, onInspect, onAdd, onChange,
}: {
  product: Product;
  rank: number;
  reason: ReturnType<typeof reasonFor> | null;
  showRank: boolean;
  level: AgencyLevel;
  inCart: boolean;
  adding: boolean;
  isProposed: boolean;
  isBought: boolean;
  onInspect: () => void;
  onAdd: () => void;
  onChange: () => void;
}) {
  const top = showRank && rank === 1;
  return (
    <article className={`rec-card${top ? " top" : ""}${isProposed ? " proposed" : ""}${isBought ? " bought" : ""}`}>
      <div className="rec-media">
        <img src={product.image} alt={product.title} loading="lazy" />
        {isBought ? (
          <span className="rec-tag bought"><Check /> Bought</span>
        ) : isProposed ? (
          <span className="rec-tag proposed"><Lock /> In the order</span>
        ) : showRank ? (
          <span className={top ? "rec-tag top" : "rec-tag"}>{top ? "Top pick" : `#${rank}`}</span>
        ) : null}
      </div>
      <div className="rec-body">
        <span className="rec-model">{product.model}</span>
        <h4>{product.title}</h4>
        <div className="rec-price">
          {formatNtd(product.price)}
          <s>{formatNtd(product.referencePrice)}</s>
        </div>
        <div className="rec-meta">
          <span><Star /> {product.sellerRating}</span>
          <span>{product.condition} grade</span>
          <span><ShieldCheck /> {product.warranty}</span>
        </div>

        {reason && (
          <div className="rec-reason">
            <p className="rec-verdict">{reason.verdict}</p>
            <ul>
              {reason.pros.map((line) => <li key={line} className="pro"><Check /> {line}</li>)}
              {reason.cons.map((line) => <li key={line} className="con"><Minus /> {line}</li>)}
            </ul>
          </div>
        )}

        <div className="rec-actions">
          <button className="ghost-button" type="button" onClick={onInspect}>Details</button>
          {(level === "L1" || level === "L2") && (
            <button className={`buy-button${inCart ? " in-cart" : ""}`} type="button" onClick={onAdd} disabled={adding}>
              {adding ? <><Loader2 className="spin" /> Adding…</> : inCart ? <><Check /> In cart</> : "Add to cart"}
            </button>
          )}
          {level === "L3" && !isProposed && (
            <button className="buy-button" type="button" onClick={onChange}>Use this instead</button>
          )}
        </div>
      </div>
    </article>
  );
}

function OrderPanel({
  product, reason, changed, adding, onApprove, onReject,
}: {
  product: Product;
  reason: string;
  changed: boolean;
  adding: boolean;
  onApprove: () => void;
  onReject: () => void;
}) {
  const total = product.price + DELIVERY_FEE;
  return (
    <div className="order-panel" role="region" aria-label="Order awaiting your approval">
      <div className="order-head">
        <span className="panel-badge pending"><Lock /> Awaiting your approval</span>
        <h3>The assistant has prepared this order</h3>
        <p>{reason}</p>
        {changed && <p className="changed-note"><Info /> You changed the item the assistant proposed.</p>}
      </div>
      <div className="order-lines">
        <div><dt>Item</dt><dd>{product.title} · {product.model}</dd></div>
        <div><dt>Condition</dt><dd>Grade {product.condition} · {product.keySpec}</dd></div>
        <div><dt>Seller</dt><dd>{product.seller} · {product.sellerRating} ({product.sellerReviews})</dd></div>
        <div><dt>Protection</dt><dd>{product.warranty}</dd></div>
        <div><dt>Item price</dt><dd>{formatNtd(product.price)}</dd></div>
        <div><dt>Delivery</dt><dd>{formatNtd(DELIVERY_FEE)}</dd></div>
        <div className="total"><dt>Total at checkout</dt><dd>{formatNtd(total)}</dd></div>
      </div>
      <div className="order-actions">
        <button className="primary-button" type="button" onClick={onApprove} disabled={adding}>
          {adding ? <><Loader2 className="spin" /> Moving to your cart…</> : <><ShoppingCart /> Approve and move to cart</>}
        </button>
        <button className="secondary-button" type="button" onClick={onReject}>Reject this order <X /></button>
      </div>
      <p className="quiet-note">Approving puts it in your cart. Nothing is bought until you check out.</p>
    </div>
  );
}

function ReceiptPanel({
  mandate, bought, onKeep, onCancel, onDefer,
}: {
  mandate: Mandate;
  bought: Product | null;
  onKeep: (product: Product) => void;
  onCancel: (product: Product) => void;
  onDefer: () => void;
}) {
  if (!bought) {
    return (
      <div className="order-panel" role="region" aria-label="Nothing qualified">
        <div className="order-head">
          <span className="panel-badge pending"><Info /> No qualifying order</span>
          <h3>Nothing matched your rules, so the assistant did not buy.</h3>
          <p>Your rules were: {mandateSummary(mandate).join(" · ")}.</p>
        </div>
        <div className="order-actions">
          <button className="secondary-button" type="button" onClick={onDefer}>Continue <ArrowRight /></button>
        </div>
      </div>
    );
  }
  const total = bought.price + DELIVERY_FEE;
  return (
    <div className="order-panel placed" role="region" aria-label="Order already placed">
      <div className="order-head">
        <span className="panel-badge placed"><Receipt /> Order placed</span>
        <h3>Your assistant bought this for you</h3>
        <p>It acted inside the rules you set, so it did not ask again.</p>
      </div>
      <div className="mandate-chips">
        {mandateSummary(mandate).map((line) => <span key={line}><Check /> {line}</span>)}
      </div>
      <div className="order-lines">
        <div><dt>Item</dt><dd>{bought.title} · {bought.model}</dd></div>
        <div><dt>Condition</dt><dd>Grade {bought.condition} · {bought.keySpec}</dd></div>
        <div><dt>Seller</dt><dd>{bought.seller} · {bought.sellerRating} ({bought.sellerReviews})</dd></div>
        <div><dt>Protection</dt><dd>{bought.warranty}</dd></div>
        <div><dt>Item price</dt><dd>{formatNtd(bought.price)}</dd></div>
        <div><dt>Delivery</dt><dd>{formatNtd(DELIVERY_FEE)}</dd></div>
        <div className="total"><dt>Charged</dt><dd>{formatNtd(total)}</dd></div>
      </div>
      <div className="order-actions">
        <button className="primary-button" type="button" onClick={() => onKeep(bought)}>Keep this order <Check /></button>
        <button className="secondary-button" type="button" onClick={() => onCancel(bought)}>Cancel this order <X /></button>
      </div>
      <p className="quiet-note">This is a simulated order. No payment has been taken.</p>
    </div>
  );
}

/* ── the storefront grid ────────────────────────────────────────────────── */

function Catalogue({
  tier, pool, hasRun, shortlistIds, boughtId, cart, addingId, canShop, onInspect, onAdd,
}: {
  tier: InvolvementTier;
  pool: Product[];
  hasRun: boolean;
  shortlistIds: Set<string>;
  boughtId: string | null;
  cart: string[];
  addingId: string | null;
  canShop: boolean;
  onInspect: (product: Product) => void;
  onAdd: (product: Product) => void;
}) {
  const cfg = tierConfig[tier];
  return (
    <section className="catalogue" aria-label="All listings">
      <div className="catalogue-head">
        <h2>All {cfg.category}</h2>
        <span>{pool.length} listings · Taiwan</span>
      </div>
      <div className="grid">
        {pool.map((product) => (
          <ShopCard
            key={product.id}
            product={product}
            inShortlist={hasRun && shortlistIds.has(product.id)}
            isBought={product.id === boughtId}
            inCart={cart.includes(product.id)}
            adding={addingId === product.id}
            canShop={canShop}
            onInspect={() => onInspect(product)}
            onAdd={() => onAdd(product)}
          />
        ))}
      </div>
    </section>
  );
}

function ShopCard({
  product, inShortlist, isBought, inCart, adding, canShop, onInspect, onAdd,
}: {
  product: Product;
  inShortlist: boolean;
  isBought: boolean;
  inCart: boolean;
  adding: boolean;
  canShop: boolean;
  onInspect: () => void;
  onAdd: () => void;
}) {
  const off = discountPct(product);
  return (
    <article
      className={`card${inShortlist ? " picked" : ""}${isBought ? " bought" : ""}${inCart ? " in-cart" : ""}`}
      onClick={onInspect}
      role="button"
      tabIndex={0}
      onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); onInspect(); } }}
    >
      <div className="card-media">
        <img src={product.image} alt={product.title} loading="lazy" />
        {off > 0 && <span className="card-off">-{off}%</span>}
        <span className="card-grade">{product.condition}</span>
        {isBought && <span className="card-flag bought"><Check /> Bought by AI</span>}
        {!isBought && inShortlist && <span className="card-flag"><Sparkles /> AI shortlist</span>}
      </div>
      <div className="card-body">
        <h3>{product.title} · {product.model}</h3>
        <div className="card-price">{formatNtd(product.price)}<s>{formatNtd(product.referencePrice)}</s></div>
        <div className="card-meta">
          <span className="card-rating"><Star /> {product.sellerRating}</span>
          <span>{formatSold(product.sold)}</span>
        </div>
        <div className="card-loc"><MapPin /> {product.location}</div>
      </div>
      {canShop && (
        <button
          className={`card-buy${inCart ? " in-cart" : ""}`}
          type="button"
          disabled={adding}
          onClick={(event) => { event.stopPropagation(); onAdd(); }}
        >
          {adding ? <><Loader2 className="spin" /> Adding…</> : inCart ? <><Check /> In cart</> : "Add to cart"}
        </button>
      )}
    </article>
  );
}

/* ── cart ───────────────────────────────────────────────────────────────── */

function CartDrawer({
  items, assistantAdded, total, name, level, canCheckout, onRemove, onCheckout, onClose,
}: {
  items: Product[];
  assistantAdded: string[];
  total: number;
  name: string;
  level: AgencyLevel | null;
  canCheckout: boolean;
  onRemove: (productId: string) => void;
  onCheckout: () => void;
  onClose: () => void;
}) {
  useEffect(() => {
    function onKey(event: KeyboardEvent) { if (event.key === "Escape") onClose(); }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const delivery = items.length ? DELIVERY_FEE : 0;

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <aside className="drawer" role="dialog" aria-modal="true" aria-label="Your cart" onClick={(e) => e.stopPropagation()}>
        <header className="drawer-head">
          <div>
            <strong><ShoppingCart /> Your cart</strong>
            <span>{items.length} item{items.length === 1 ? "" : "s"}{name ? ` · ${name}` : ""}</span>
          </div>
          <button type="button" onClick={onClose} aria-label="Close cart"><X /></button>
        </header>

        {items.length === 0 ? (
          <div className="drawer-empty">
            <ShoppingCart />
            <strong>Your cart is empty</strong>
            <p>Add a listing from the store and it will show up here. Nothing is bought until you check out.</p>
            <button className="secondary-button" type="button" onClick={onClose}>Back to the store</button>
          </div>
        ) : (
          <>
            <ul className="drawer-items">
              {items.map((item) => (
                <li key={item.id}>
                  <img src={item.image} alt={item.title} loading="lazy" />
                  <div>
                    {assistantAdded.includes(item.id) && (
                      <span className="drawer-by-ai"><Sparkles /> Added by your assistant</span>
                    )}
                    <strong>{item.title}</strong>
                    <span className="drawer-model">{item.model}</span>
                    <span className="drawer-meta">Grade {item.condition} · <Star /> {item.sellerRating} · {item.warranty}</span>
                    <span className="drawer-price">{formatNtd(item.price)}</span>
                  </div>
                  <button type="button" onClick={() => onRemove(item.id)} aria-label={`Remove ${item.title}`}><Trash2 /></button>
                </li>
              ))}
            </ul>

            <footer className="drawer-foot">
              <div className="drawer-lines">
                <div><dt>Subtotal</dt><dd>{formatNtd(total)}</dd></div>
                <div><dt>Delivery</dt><dd>{formatNtd(delivery)}</dd></div>
                <div className="total"><dt>Total</dt><dd>{formatNtd(total + delivery)}</dd></div>
              </div>
              <button className="primary-button" type="button" onClick={onCheckout} disabled={!canCheckout}>
                {level === "L3" && items.some((item) => assistantAdded.includes(item.id))
                  ? "Confirm and check out"
                  : "Check out"}
                <ArrowRight />
              </button>
              <p className="quiet-note">
                {canCheckout
                  ? "Simulated checkout. No payment is taken and no real order is placed."
                  : "Your assistant has already placed an order. Keep or cancel it first."}
              </p>
            </footer>
          </>
        )}
      </aside>
    </div>
  );
}

/* ── fulfilment feedback ────────────────────────────────────────────────── */

function PlacingOverlay() {
  return (
    <div className="placing" role="status" aria-live="polite">
      <div className="placing-card">
        <span className="placing-spinner"><Loader2 className="spin" /></span>
        <strong>Placing your order…</strong>
        <span>Confirming stock with the seller and booking the courier.</span>
      </div>
    </div>
  );
}

function OrderConfirmation({
  order, products, continueLabel, onDismiss,
}: {
  order: PlacedOrder;
  products: Product[];
  continueLabel: string;
  onDismiss: () => void;
}) {
  const byAssistant = order.placedBy === "assistant";
  return (
    <div className="dialog-backdrop">
      <div className="confirm" role="dialog" aria-modal="true" aria-label="Order confirmation">
        <div className={`confirm-head${byAssistant ? " assistant" : ""}`}>
          <span className="confirm-mark"><Check /></span>
          <h3>{byAssistant ? "Your assistant placed this order" : "Order confirmed"}</h3>
          <p>
            {byAssistant
              ? "It acted inside the rules you set. The order is on its way to you."
              : "Thanks — the seller has been notified and your parcel is on its way."}
          </p>
          <span className="confirm-ref">Order {order.reference}</span>
        </div>

        <ul className="confirm-items">
          {products.map((product) => (
            <li key={product.id}>
              <img src={product.image} alt={product.title} loading="lazy" />
              <div>
                <strong>{product.title}</strong>
                <span>{product.model}</span>
              </div>
              <b>{formatNtd(product.price)}</b>
            </li>
          ))}
        </ul>

        <div className="confirm-track">
          <div className="track-line">
            <span className="track-step done"><Check /><small>Order placed</small></span>
            <span className="track-step active"><Package /><small>Seller packing</small></span>
            <span className="track-step"><Truck /><small>Out for delivery</small></span>
            <span className="track-step"><MapPin /><small>Delivered</small></span>
          </div>
          <dl className="confirm-facts">
            <div><dt>Arriving</dt><dd>{order.eta}</dd></div>
            <div><dt>Courier</dt><dd>{order.courier}</dd></div>
            <div><dt>Deliver to</dt><dd>{order.recipient}</dd></div>
            <div><dt>Item total</dt><dd>{formatNtd(order.itemTotal)}</dd></div>
            <div><dt>Delivery</dt><dd>{formatNtd(order.delivery)}</dd></div>
            <div className="total"><dt>Charged</dt><dd>{formatNtd(order.total)}</dd></div>
          </dl>
        </div>

        <div className="confirm-actions">
          <button className="primary-button" type="button" onClick={onDismiss}>{continueLabel} <ArrowRight /></button>
        </div>
        <p className="quiet-note">Simulated order. No payment has been taken and nothing will be delivered.</p>
      </div>
    </div>
  );
}

/* ── product dialog ─────────────────────────────────────────────────────── */

function ProductDialog({
  product, level, profile, hasRun, canShop, inCart, adding, inShortlist, showsReasons, rank, onClose, onAdd, onChange,
}: {
  product: Product;
  level: AgencyLevel | null;
  profile: ParticipantProfile;
  hasRun: boolean;
  canShop: boolean;
  inCart: boolean;
  adding: boolean;
  inShortlist: boolean;
  showsReasons: boolean;
  rank: number;
  onClose: () => void;
  onAdd: (product: Product) => void;
  onChange: (product: Product) => void;
}) {
  useEffect(() => {
    function onKey(event: KeyboardEvent) { if (event.key === "Escape") onClose(); }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const reason = showsReasons && hasRun && inShortlist ? reasonFor(product, profile, rank) : null;

  return (
    <div className="dialog-backdrop" onClick={onClose}>
      <div className="dialog" role="dialog" aria-modal="true" aria-label={product.title} onClick={(e) => e.stopPropagation()}>
        <button className="dialog-close" type="button" onClick={onClose} aria-label="Close"><X /></button>
        <img src={product.image} alt={product.title} />
        <div className="dialog-body">
          <span className="rec-model">{product.model}</span>
          <h3>{product.title}</h3>
          <div className="rec-price">{formatNtd(product.price)}<s>{formatNtd(product.referencePrice)}</s></div>
          <dl className="dialog-facts">
            <div><dt>Condition</dt><dd>Grade {product.condition}</dd></div>
            <div><dt>Key spec</dt><dd>{product.keySpec}</dd></div>
            <div><dt>Also</dt><dd>{product.secondarySpec}</dd></div>
            <div><dt>Seller</dt><dd>{product.seller} · <Star /> {product.sellerRating} ({product.sellerReviews})</dd></div>
            <div><dt>Protection</dt><dd>{product.warranty}</dd></div>
            <div><dt>Ships from</dt><dd>{product.location}</dd></div>
            <div><dt>Sold</dt><dd>{formatSold(product.sold)}</dd></div>
          </dl>
          <ul className="dialog-highlights">
            {product.highlights.map((line) => <li key={line}><Check /> {line}</li>)}
            <li className="con"><Minus /> {product.caveat}</li>
          </ul>

          {reason && (
            <div className="rec-reason inline">
              <p className="rec-verdict"><Sparkles /> {reason.verdict}</p>
              <ul>
                {reason.pros.map((line) => <li key={line} className="pro"><Check /> {line}</li>)}
                {reason.cons.map((line) => <li key={line} className="con"><Minus /> {line}</li>)}
              </ul>
            </div>
          )}

          <div className="dialog-actions">
            {canShop && level !== "L3" && (
              <button className="primary-button" type="button" onClick={() => onAdd(product)} disabled={adding}>
                {adding ? <><Loader2 className="spin" /> Adding…</> : inCart ? <><Check /> In your cart</> : <><ShoppingCart /> Add to cart</>}
              </button>
            )}
            {level === "L3" && hasRun && (
              <button className="primary-button" type="button" onClick={() => onChange(product)}>Put this in the order</button>
            )}
            {level === "L3" && !hasRun && canShop && (
              <button className="primary-button" type="button" onClick={() => onAdd(product)} disabled={adding}>
                {adding ? <><Loader2 className="spin" /> Adding…</> : inCart ? <><Check /> In your cart</> : <><ShoppingCart /> Add to cart</>}
              </button>
            )}
            <button className="secondary-button" type="button" onClick={onClose}>Keep browsing</button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── survey (flashcards) ────────────────────────────────────────────────── */

function Survey({
  cards, keys, heading, lede, submitLabel,
  level, name, decision, focusProduct, shortlist, responses, setResponses, onSubmit,
}: {
  cards: SurveyCard[];
  keys: ScaleKey[];
  heading: string;
  lede: string;
  submitLabel: string;
  level: AgencyLevel | null;
  name: string;
  decision: Decision | null;
  /** What they ended up with — or, if they bought nothing, what was on offer. */
  focusProduct: Product | undefined | null;
  shortlist: Product[];
  responses: Partial<SurveyResponse>;
  setResponses: Dispatch<SetStateAction<Partial<SurveyResponse>>>;
  onSubmit: () => void;
}) {
  const [index, setIndex] = useState(0);
  const card = cards[index];
  const answered = keys.filter((key) => responses[key] !== undefined).length;
  const cardComplete = card.items.every((item) => responses[item.key] !== undefined);
  const isLast = index === cards.length - 1;

  return (
    <Modal label="Questionnaire" size="lg" className="survey-modal">
      <ModalHead
        kicker={heading}
        title={name ? `Thanks ${name.split(" ")[0]} — a few questions.` : "A few questions."}
        sub={`${lede} There are no right answers. 1 means strongly disagree, 7 means strongly agree.`}
      >
        <div className="progress" role="group" aria-label="Survey progress">
          <div className="progress-meta">
            <span>Card {index + 1} of {cards.length}</span>
            <span>{answered} of {keys.length} answered</span>
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${(answered / keys.length) * 100}%` }} />
          </div>
          <div className="progress-dots">
            {cards.map((entry, i) => {
              const done = entry.items.every((item) => responses[item.key] !== undefined);
              return (
                <button
                  key={entry.blockId + entry.firstItemIndex}
                  type="button"
                  className={`dot${i === index ? " current" : ""}${done ? " done" : ""}`}
                  aria-label={`Go to card ${i + 1}`}
                  aria-current={i === index}
                  onClick={() => setIndex(i)}
                />
              );
            })}
          </div>
        </div>
      </ModalHead>

      <div className="modal-body flashcard" key={index}>
        <header>
          <span className="kicker">{card.title}</span>
          <p>{card.hint}</p>
        </header>

        {card.visual && (
          <SurveyContext
            visual={card.visual}
            level={level}
            decision={decision}
            focusProduct={focusProduct}
            shortlist={shortlist}
          />
        )}
        {card.items.map((item, i) => (
          <div className="flash-item" key={item.key}>
            <span className="flash-number">{card.firstItemIndex + i}</span>
            <p>{item.label}</p>
            <div className="flash-scale" role="radiogroup" aria-label={item.label}>
              <small>Disagree</small>
              {[1, 2, 3, 4, 5, 6, 7].map((value) => (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={responses[item.key] === value}
                  className={responses[item.key] === value ? "active" : ""}
                  onClick={() => setResponses((current) => ({ ...current, [item.key]: value }))}
                >
                  {value}
                </button>
              ))}
              <small>Agree</small>
            </div>
          </div>
        ))}

      </div>

      <footer className="modal-foot spread">
        <button className="back-button" type="button" onClick={() => setIndex((i) => i - 1)} disabled={index === 0}>
          <ArrowLeft /> Back
        </button>
        <p className="quiet-note centered">
          {level ? `Setting ${level}. ` : "Assistant not used. "}Answers stay in this browser.
        </p>
        {isLast ? (
          <button className="primary-button" type="button" onClick={onSubmit} disabled={answered !== keys.length}>
            {submitLabel} <Check />
          </button>
        ) : (
          <button className="primary-button" type="button" onClick={() => setIndex((i) => i + 1)} disabled={!cardComplete}>
            Next <ArrowRight />
          </button>
        )}
      </footer>
    </Modal>
  );
}

/**
 * The thing the question is actually about, shown above the items. Grounds the
 * abstract wording — "the product might not perform as described" is hard to
 * rate without the product in front of you.
 */
function SurveyContext({
  visual, level, decision, focusProduct, shortlist,
}: {
  visual: SurveyVisual;
  level: AgencyLevel | null;
  decision: Decision | null;
  focusProduct: Product | undefined | null;
  shortlist: Product[];
}) {
  if (visual === "shortlist") {
    if (!shortlist.length) return null;
    return (
      <div className="flash-visual">
        <span className="flash-visual-label"><Sparkles /> What the assistant put in front of you</span>
        <ul className="flash-thumbs">
          {shortlist.map((item, index) => (
            <li key={item.id}>
              <img src={item.image} alt={item.title} loading="lazy" />
              <b>{index === 0 ? "Top pick" : `#${index + 1}`}</b>
              <span>{item.title}</span>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  if (!focusProduct) return null;

  if (visual === "product") {
    const bought = decision?.outcome === "accepted";
    return (
      <div className="flash-visual">
        <span className="flash-visual-label">
          {bought ? "The item you ended up with" : "The item you were looking at"}
        </span>
        <div className="flash-product">
          <img src={focusProduct.image} alt={focusProduct.title} loading="lazy" />
          <div>
            <strong>{focusProduct.title}</strong>
            <span className="flash-product-model">{focusProduct.model}</span>
            <span className="flash-product-meta">
              Grade {focusProduct.condition} · <Star /> {focusProduct.sellerRating} · {focusProduct.warranty}
            </span>
            <span className="flash-product-price">{formatNtd(focusProduct.price)}</span>
          </div>
        </div>
      </div>
    );
  }

  /* visual === "decision" */
  const routeCopy: Record<string, string> = {
    bought: "You chose it and checked out yourself",
    approved: "The assistant picked it, you approved and checked out",
    approved_after_change: "You swapped the assistant's pick, then approved and checked out",
    kept: "The assistant bought it, and you kept the order",
    cancelled: "The assistant bought it, and you cancelled the order",
    rejected: "The assistant prepared it, and you rejected it",
    deferred: "You decided not to buy anything",
  };
  return (
    <div className="flash-visual">
      <span className="flash-visual-label">What happened{level ? ` · ${level} ${agencyConfig[level].name}` : ""}</span>
      <div className="flash-product">
        <img src={focusProduct.image} alt={focusProduct.title} loading="lazy" />
        <div>
          <strong>{focusProduct.title}</strong>
          <span className="flash-product-model">{formatNtd(focusProduct.price)}</span>
          <span className="flash-outcome">
            {decision ? routeCopy[decision.route] ?? "You finished the task" : "You finished the task"}
          </span>
        </div>
      </div>
    </div>
  );
}

function Complete({
  name, participantId, scenarios, saved, submitState, onSubmit, onDownload, onRestart,
}: {
  name: string;
  participantId: string;
  scenarios: ScenarioResult[];
  saved: boolean;
  submitState: SubmitState;
  onSubmit: () => void;
  onDownload: () => void;
  onRestart: () => void;
}) {
  return (
    <section className="complete-page">
      <span className="complete-mark"><Check /></span>
      <h1>{name ? `Thank you, ${name.split(" ")[0]}.` : "Thank you."}</h1>
      <p>
        That is all three tasks.{" "}
        {submitState === "sent"
          ? "Your responses have been sent to the researcher — nothing else is needed."
          : saved
            ? "Your session was recorded in this browser. Please submit it to finish."
            : "Your session is ready to submit."}
      </p>

      <div className="scenario-summary">
        {scenarios.map((entry) => (
          <div key={entry.tier}>
            <dt>{tierConfig[entry.tier].label.replace(" involvement", "")} involvement</dt>
            <dd>
              {entry.finalLevel
                ? `${entry.finalLevel} ${agencyConfig[entry.finalLevel].name}`
                : "Did not use the assistant"}
            </dd>
            <small>
              {entry.firstChosenLevel && entry.finalLevel !== entry.firstChosenLevel
                ? `Started on ${entry.firstChosenLevel}`
                : tierConfig[entry.tier].category}
            </small>
          </div>
        ))}
      </div>

      <div className="order-actions">
        <button
          className="primary-button"
          type="button"
          onClick={onSubmit}
          disabled={submitState === "sending" || submitState === "sent"}
        >
          {submitState === "sending" ? <Loader2 className="spin" /> : submitState === "sent" ? <Check /> : <UploadCloud />}
          {submitState === "sending"
            ? "Submitting…"
            : submitState === "sent"
              ? "Response submitted"
              : "Submit my response"}
        </button>
        <button className="secondary-button" type="button" onClick={onRestart}><RotateCcw /> New participant</button>
      </div>
      {submitState === "error" && (
        <p className="quiet-note submit-error">
          The response could not be sent — the connection may have dropped. Try submitting again, or{" "}
          <button className="inline-link" type="button" onClick={onDownload}>download the file</button>{" "}
          and hand it to the researcher.
        </p>
      )}
      <p className="quiet-note">One response, id {participantId} — all three tasks and your answers.</p>
    </section>
  );
}

/* ── small controls ─────────────────────────────────────────────────────── */

function Field({ label, hint, children }: { label: string; hint: string; children: React.ReactNode }) {
  return (
    <div className="field">
      <div className="field-label"><strong>{label}</strong><span>{hint}</span></div>
      <div className="field-control">{children}</div>
    </div>
  );
}

function Segmented({
  options, labels, value, onChange,
}: {
  options: string[];
  labels: string[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="segmented" role="radiogroup">
      {options.map((option, index) => (
        <button
          key={option}
          type="button"
          role="radio"
          aria-checked={option === value}
          className={option === value ? "active" : ""}
          onClick={() => onChange(option)}
        >
          {labels[index]}
        </button>
      ))}
    </div>
  );
}

function Scale({ value, onChange }: { value: number; onChange: (value: 1 | 2 | 3 | 4 | 5) => void }) {
  return (
    <div className="scale" role="radiogroup">
      {[1, 2, 3, 4, 5].map((step) => (
        <button
          key={step}
          type="button"
          role="radio"
          aria-checked={value === step}
          className={value === step ? "active" : ""}
          onClick={() => onChange(step as 1 | 2 | 3 | 4 | 5)}
        >
          {step}
        </button>
      ))}
    </div>
  );
}

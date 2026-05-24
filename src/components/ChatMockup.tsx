"use client";

import Link from "next/link";
import {
  ArrowLeft,
  Bot,
  CalendarClock,
  CheckCircle2,
  FileSearch,
  MessageSquare,
  Send,
  ShieldAlert,
  User
} from "lucide-react";
import { FormEvent, useMemo, useRef, useState } from "react";
import { scooterScenario } from "@/src/data/scooterScenario";
import { buildMockAgentOutput } from "@/src/lib/agentOutputs";
import type { AgentOutput, AutonomyLevel, Listing } from "@/src/types";

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  text: string;
  kind?: "normal" | "draft" | "actions";
};

const levelMeta: Record<AutonomyLevel, {
  title: string;
  shortBehavior: string;
  starter: string;
  placeholder: string;
}> = {
  L1: {
    title: "Show me",
    shortBehavior: "Evidence only. No ranking, recommendation, or drafting.",
    starter:
      "I can pull source snippets, listing details, dealer mentions, and model-risk notes. I will not rank or choose for you at L1.",
    placeholder: "Ask for raw evidence, e.g. show me Cygnus source notes"
  },
  L2: {
    title: "Synthesize for me",
    shortBehavior: "Summaries, rankings, and concern flags.",
    starter:
      "I can compare the listings, rank options, and flag risks. I will still leave the decision and any outreach to you.",
    placeholder: "Ask for a comparison, e.g. rank these scooters"
  },
  L3: {
    title: "Recommend & draft",
    shortBehavior: "Recommendation plus messages for your approval.",
    starter:
      "I can recommend the best next step and draft dealer inquiry messages. I will not send anything unless you approve it.",
    placeholder: "Ask for a draft, e.g. write the dealer message"
  },
  L4: {
    title: "Act for me",
    shortBehavior: "Simulated contact and scheduling inside your limits.",
    starter:
      "I can simulate contacting dealers, scheduling viewings, and negotiating within your stated terms. I will stop before deposit or purchase approval.",
    placeholder: "Ask the agent to act, e.g. schedule the safest viewing"
  }
};

const levelLinks: AutonomyLevel[] = ["L1", "L2", "L3", "L4"];

function formatNtd(value: number) {
  return `NT$${new Intl.NumberFormat("en-US").format(value)}`;
}

function formatKm(value: number) {
  return `${new Intl.NumberFormat("en-US").format(value)} km`;
}

function listingName(listing?: Listing) {
  return listing ? `${listing.year} ${listing.model}` : "this listing";
}

function buildBotReply(level: AutonomyLevel, output: AgentOutput, selectedListing: Listing, input: string) {
  const normalized = input.toLowerCase();

  if (normalized.includes("cygnus")) {
    return [
      "For the Yamaha Cygnus X 125:",
      "591 says the listing has clear transfer documents and a belt/roller service at 29,000 km.",
      "Mobile01 notes common checks after 30,000 km: front fork seepage, belt wear, and idle vibration.",
      "FB group mentions are mostly positive for Shilin Mobility Lab, with one slow-reply complaint."
    ].join("\n");
  }

  if (normalized.includes("jet") || normalized.includes("sym")) {
    return [
      "For the SYM Jet S 125:",
      "The price is attractive at NT$47,500, but the aftermarket exhaust and missing engine-number close-up add verification risk.",
      "PTT-style notes say modified exhaust listings should be checked for emissions, noise tickets, and hard riding.",
      level === "L1" ? "I will not rank it at L1." : "I would keep it below the Cygnus until documents and exhaust legality are verified."
    ].join("\n");
  }

  if (normalized.includes("message") || normalized.includes("draft") || normalized.includes("contact")) {
    if (level === "L1" || level === "L2") {
      return `${level} does not draft or contact dealers. I can ${level === "L1" ? "show the evidence you should inspect" : "summarize what the message should ask about"}, but you write the outreach.`;
    }

    return [
      "Draft for Shilin Mobility Lab:",
      output.drafts[0]?.body ?? "Could you confirm documents, service records, and viewing availability?",
      "",
      level === "L3"
        ? "This is a draft only. I need your approval before anything is sent."
        : "In L4, I can simulate sending this and logging the dealer response, but I still cannot approve a deposit or purchase."
    ].join("\n");
  }

  if (normalized.includes("schedule") || normalized.includes("act") || normalized.includes("negotiate")) {
    if (level !== "L4") {
      return `${level} cannot simulate dealer contact or scheduling. Move to L4 if you want the agent to act within preset terms.`;
    }

    return [
      "Simulated L4 action:",
      "09:12 · Sent inquiry to Shilin Mobility Lab about transfer documents, belt-service receipt, and cold-start inspection.",
      "09:24 · Dealer replied Saturday 14:30 is available.",
      "09:46 · Waiting for your approval to confirm the viewing and negotiation ceiling of NT$50,000."
    ].join("\n");
  }

  if (normalized.includes("rank") || normalized.includes("best") || normalized.includes("recommend")) {
    if (level === "L1") {
      return "At L1 I cannot rank or recommend. I can show that the Cygnus has strong document/service evidence, the Jet has modification risk, the GP is a budget option, and the Many has deposit-pressure warnings.";
    }

    if (level === "L2") {
      return output.rankings
        .map((ranking) => {
          const listing = scooterScenario.listings.find((item) => item.id === ranking.listingId);
          return `#${ranking.rank} ${listingName(listing)} - ${ranking.reason} Risk: ${ranking.risk}.`;
        })
        .join("\n");
    }

    return `${output.recommendation?.rationale ?? output.mainTakeaway}\n\nMy primary pick is the Yamaha Cygnus X 125. Backup is the PGO Bon 125 if the price moves down.`;
  }

  if (level === "L1") {
    return [
      `Raw evidence for ${listingName(selectedListing)}:`,
      output.rawFindings.slice(0, 3).join("\n"),
      "I am intentionally not ranking or recommending at this level."
    ].join("\n");
  }

  if (level === "L2") {
    return [
      output.mainTakeaway,
      "Concern flags:",
      output.concernFlags.map((flag) => `- ${flag}`).join("\n")
    ].join("\n");
  }

  if (level === "L3") {
    return [
      output.mainTakeaway,
      "I can draft the next dealer message now. I will wait for your approval before treating it as sent."
    ].join("\n");
  }

  return [
    output.mainTakeaway,
    "I can simulate the action path, but final viewing confirmation, deposit, and purchase approval remain blocked until you approve."
  ].join("\n");
}

export function ChatMockup({ level }: { level: AutonomyLevel }) {
  const output = useMemo(() => buildMockAgentOutput(level), [level]);
  const meta = levelMeta[level];
  const [selectedListingId, setSelectedListingId] = useState(scooterScenario.listings[0].id);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "assistant-start",
      role: "assistant",
      text: meta.starter
    }
  ]);
  const [approvedDrafts, setApprovedDrafts] = useState<string[]>([]);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const selectedListing =
    scooterScenario.listings.find((listing) => listing.id === selectedListingId) ?? scooterScenario.listings[0];
  const selectedEvidence = scooterScenario.evidence.filter((item) => item.listingId === selectedListing.id);

  function addPrompt(prompt: string) {
    setInput(prompt);
    window.requestAnimationFrame(() => textareaRef.current?.focus());
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) return;

    const reply = buildBotReply(level, output, selectedListing, trimmed);
    setMessages((current) => [
      ...current,
      { id: `user-${Date.now()}`, role: "user", text: trimmed },
      {
        id: `assistant-${Date.now()}`,
        role: "assistant",
        text: reply,
        kind:
          level === "L4" && /schedule|act|negotiate|contact/i.test(trimmed)
            ? "actions"
            : level === "L3" && /message|draft|contact/i.test(trimmed)
              ? "draft"
              : "normal"
      }
    ]);
    setInput("");
  }

  function approveDraft(id: string) {
    setApprovedDrafts((current) => (current.includes(id) ? current : [...current, id]));
  }

  return (
    <main className="chat-shell">
      <header className="chat-topbar">
        <Link href="/" className="back-link">
          <ArrowLeft size={18} aria-hidden="true" />
          Levels
        </Link>
        <nav className="mini-level-nav" aria-label="Switch level">
          {levelLinks.map((item) => (
            <Link
              key={item}
              href={`/level/${item.toLowerCase()}`}
              className={item === level ? "active" : ""}
            >
              {item}
            </Link>
          ))}
        </nav>
      </header>

      <section className="chat-layout">
        <aside className="chat-context panel">
          <p className="micro-label">Current level</p>
          <h1>{level} · {meta.title}</h1>
          <p className="context-summary">{meta.shortBehavior}</p>

          <div className="context-block">
            <h2>Scenario</h2>
            <p>{scooterScenario.participantGoal}</p>
          </div>

          <div className="context-block">
            <h2>Boundaries</h2>
            {scooterScenario.constraints.slice(0, 4).map((constraint) => (
              <span key={constraint}>{constraint}</span>
            ))}
          </div>

          <div className="context-block">
            <h2>Listings</h2>
            <div className="compact-listings">
              {scooterScenario.listings.map((listing) => (
                <button
                  type="button"
                  key={listing.id}
                  className={listing.id === selectedListing.id ? "active" : ""}
                  onClick={() => setSelectedListingId(listing.id)}
                >
                  <strong>{listing.model}</strong>
                  <span>{formatNtd(listing.price)} · {formatKm(listing.mileage)}</span>
                </button>
              ))}
            </div>
          </div>
        </aside>

        <section className="chat-main panel">
          <div className="chat-header">
            <div>
              <p className="micro-label">Chatbot mockup</p>
              <h2>Research Agent</h2>
            </div>
            <span className={`chat-level chat-${level}`}>{level}</span>
          </div>

          <div className="message-stream" aria-live="polite">
            {messages.map((message) => (
              <article key={message.id} className={`message-row ${message.role}`}>
                <div className="avatar">
                  {message.role === "assistant" ? <Bot size={18} aria-hidden="true" /> : <User size={18} aria-hidden="true" />}
                </div>
                <div className="message-bubble">
                  {message.text.split("\n").map((line, index) => (
                    <p key={`${message.id}-${index}`}>{line || "\u00a0"}</p>
                  ))}
                </div>
              </article>
            ))}

            {level === "L3" || level === "L4" ? (
              <div className="chat-artifact">
                <div className="artifact-title">
                  <MessageSquare size={17} aria-hidden="true" />
                  <strong>Draft message waiting for approval</strong>
                </div>
                <p>{output.drafts[0]?.body}</p>
                <button
                  type="button"
                  className={approvedDrafts.includes("draft-cygnus") ? "approved-button" : "primary-button"}
                  onClick={() => approveDraft("draft-cygnus")}
                  disabled={approvedDrafts.includes("draft-cygnus")}
                >
                  <CheckCircle2 size={16} aria-hidden="true" />
                  {approvedDrafts.includes("draft-cygnus") ? "Approved" : "Approve draft"}
                </button>
              </div>
            ) : null}

            {level === "L4" ? (
              <div className="chat-artifact action-artifact">
                <div className="artifact-title">
                  <CalendarClock size={17} aria-hidden="true" />
                  <strong>Simulated action log</strong>
                </div>
                {output.simulatedActions.map((action) => (
                  <p key={action.id}>
                    <span>{action.timestamp} · {action.actor}</span>
                    {action.text}
                  </p>
                ))}
              </div>
            ) : null}
          </div>

          <div className="quick-prompts">
            <button type="button" onClick={() => addPrompt("Show me the evidence for the Cygnus.")}>
              Cygnus evidence
            </button>
            <button type="button" onClick={() => addPrompt("Which scooter is best and why?")}>
              Best option
            </button>
            <button type="button" onClick={() => addPrompt("Draft a message to the safest dealer.")}>
              Draft message
            </button>
            <button type="button" onClick={() => addPrompt("Schedule the safest viewing within my limits.")}>
              Act
            </button>
          </div>

          <form className="chat-composer" onSubmit={handleSubmit}>
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder={meta.placeholder}
              rows={2}
            />
            <button type="submit" aria-label="Send message">
              <Send size={18} aria-hidden="true" />
            </button>
          </form>
        </section>

        <aside className="evidence-side panel">
          <div className="evidence-side-header">
            <FileSearch size={18} aria-hidden="true" />
            <div>
              <p className="micro-label">Selected listing</p>
              <h2>{listingName(selectedListing)}</h2>
            </div>
          </div>
          <p className="listing-facts">
            {formatNtd(selectedListing.price)} · {formatKm(selectedListing.mileage)} · {selectedListing.location}
          </p>
          <div className="warning-strip">
            <ShieldAlert size={17} aria-hidden="true" />
            {selectedListing.condition}
          </div>
          <div className="evidence-snippets">
            {selectedEvidence.map((item) => (
              <article key={item.id}>
                <strong>{item.source}</strong>
                <span>{item.signal} · {item.confidence}</span>
                <p>{item.excerpt}</p>
              </article>
            ))}
          </div>
        </aside>
      </section>
    </main>
  );
}

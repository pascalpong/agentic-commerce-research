import Link from "next/link";
import { ArrowRight, Bot, MessageSquareText } from "lucide-react";

export default function Home() {
  const levels = [
    {
      href: "/level/l1",
      level: "L1",
      title: "Show me",
      description: "The bot only retrieves and shows source evidence."
    },
    {
      href: "/level/l2",
      level: "L2",
      title: "Synthesize for me",
      description: "The bot summarizes, ranks, and flags risks."
    },
    {
      href: "/level/l3",
      level: "L3",
      title: "Recommend & draft",
      description: "The bot recommends options and drafts inquiry messages."
    },
    {
      href: "/level/l4",
      level: "L4",
      title: "Act for me",
      description: "The bot simulates contact, scheduling, and negotiation."
    }
  ];

  return (
    <main className="home-shell">
      <section className="home-hero">
        <div className="home-mark">
          <Bot size={26} aria-hidden="true" />
        </div>
        <p className="micro-label">Adjustable autonomy chat mockup</p>
        <h1>Used-Scooter Research Agent</h1>
        <p>
          Choose one autonomy level to open the chat prototype. Each page uses the
          same scenario and listings; only the bot's permission boundary changes.
        </p>
      </section>

      <nav className="level-nav-grid" aria-label="Autonomy level pages">
        {levels.map((item) => (
          <Link key={item.level} href={item.href} className="level-nav-card">
            <span className="level-nav-icon">
              <MessageSquareText size={20} aria-hidden="true" />
            </span>
            <span className="level-nav-copy">
              <strong>{item.level} · {item.title}</strong>
              <span>{item.description}</span>
            </span>
            <ArrowRight size={19} aria-hidden="true" />
          </Link>
        ))}
      </nav>
    </main>
  );
}

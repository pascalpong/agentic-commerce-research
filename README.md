# Adjustable Autonomy in Agentic Commerce

Single-prototype web app for a research-study UI: one used-scooter agent, one agency dial, four autonomy levels.

## Run

```bash
npm install
npm run dev -- --port 3001
```

Open `http://localhost:3001`.

Port `3000` was already occupied during development, so the verified local URL is `http://localhost:3001`.

## Agent Mode

The prototype runs in mock mode by default and does not require API billing.

To test live OpenAI output later, copy `.env.example` to `.env.local` and set:

```bash
AGENT_MODE=openai
OPENAI_API_KEY=your_key
OPENAI_MODEL=gpt-5-mini
```

The server route at `/api/agent` keeps the key server-side and falls back to mock output if the live call fails.

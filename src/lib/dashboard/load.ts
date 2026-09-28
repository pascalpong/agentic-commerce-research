import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

import { buildDataset, type Dataset, type RawSession } from "./analysis";

const RESPONSES_DIR = path.join(process.cwd(), "responses");

/**
 * Reads every submitted session off disk. Server-only: ./responses is
 * gitignored because it holds real participant data, and nothing in this
 * module is ever bundled to the client.
 *
 * A session that fails to parse is collected into `errors` rather than taking
 * the page down — a half-written file during a submit should not hide the
 * fifteen sessions that are fine.
 */
export async function loadDataset(): Promise<Dataset> {
  const errors: string[] = [];
  let files: string[] = [];

  try {
    files = (await readdir(RESPONSES_DIR)).filter((f) => f.endsWith(".json")).sort();
  } catch {
    return buildDataset([], ["No ./responses directory yet — no session has been submitted."]);
  }

  const sessions: RawSession[] = [];
  for (const file of files) {
    try {
      const raw = await readFile(path.join(RESPONSES_DIR, file), "utf8");
      const parsed = JSON.parse(raw) as RawSession;
      if (!parsed?.participantId || !Array.isArray(parsed.scenarios)) {
        errors.push(`${file}: not a session object (no participantId or scenarios).`);
        continue;
      }
      sessions.push({ ...parsed, sourceFile: file });
    } catch (error) {
      errors.push(`${file}: ${error instanceof Error ? error.message : "could not be read"}`);
    }
  }

  /* One participant is one id. A resubmit writes a second timestamped file, so
     keep the latest per id rather than counting the same person twice. */
  const latest = new Map<string, RawSession>();
  for (const s of sessions) {
    const prev = latest.get(s.participantId);
    if (!prev || (s.submittedAt ?? s.completedAt) > (prev.submittedAt ?? prev.completedAt)) {
      latest.set(s.participantId, s);
    }
  }
  const duplicates = sessions.length - latest.size;
  if (duplicates > 0) {
    errors.push(
      `${duplicates} file(s) were resubmissions of a participant already counted; the most recent submit per participant id is the one shown.`,
    );
  }

  return buildDataset([...latest.values()], errors);
}

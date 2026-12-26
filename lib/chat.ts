/** Request rules shared by the API route and the tests. */

export type ChatMessage = { role: "user" | "assistant"; content: string };

/** Newline-delimited JSON events sent from /api/ask to the browser. */
export type StreamEvent =
  | { type: "text"; text: string }
  | { type: "done"; source: "model" | "lookup"; model?: string; firstTokenMs?: number; inputTokens?: number; outputTokens?: number }
  | { type: "error"; message: string };

export const MAX_QUESTION = 8000; // long enough for a pasted job description
const MAX_TURNS = 12;
const MAX_HISTORY = 24000;

export function parseMessages(body: unknown): { messages: ChatMessage[] } | { error: string } {
  const raw = (body as { messages?: unknown } | null)?.messages;
  if (!Array.isArray(raw) || raw.length === 0) return { error: "Ask a question first." };

  const all: ChatMessage[] = [];
  for (const m of raw) {
    if (!m || (m.role !== "user" && m.role !== "assistant") || typeof m.content !== "string") {
      return { error: "That message could not be read." };
    }
    all.push({ role: m.role, content: m.content.trim() });
  }

  const last = all[all.length - 1];
  if (last.role !== "user" || !last.content) return { error: "Ask a question first." };
  if (last.content.length > MAX_QUESTION) {
    return { error: `That is over ${MAX_QUESTION.toLocaleString("en-US")} characters. Try pasting just the requirements.` };
  }

  // Keep the newest turns that fit the budget.
  const kept: ChatMessage[] = [];
  let size = 0;
  for (const m of all.reverse()) {
    if (kept.length >= MAX_TURNS || size + m.content.length > MAX_HISTORY) break;
    size += m.content.length;
    if (m.content) kept.unshift(m);
  }
  while (kept[0].role === "assistant") kept.shift();
  return { messages: kept };
}

type Window = { count: number; resets: number };

/** Fixed-window limiter held in memory, so limits apply per server instance. */
export function createLimiter(limit: number, windowMs: number, maxKeys = 5000) {
  const seen = new Map<string, Window>();
  return (key: string, now = Date.now()): boolean => {
    const w = seen.get(key);
    if (w && w.resets > now) return ++w.count <= limit;
    if (seen.size >= maxKeys) {
      for (const [k, v] of seen) if (v.resets <= now) seen.delete(k);
      if (seen.size >= maxKeys) seen.delete(seen.keys().next().value!);
    }
    seen.set(key, { count: 1, resets: now + windowMs });
    return true;
  };
}

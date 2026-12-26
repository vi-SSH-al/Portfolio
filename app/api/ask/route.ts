import { createLimiter, parseMessages, type StreamEvent } from "@/lib/chat";
import { streamGemini } from "@/lib/gemini";
import { fallbackAnswer, systemPrompt } from "@/lib/knowledge";

export const maxDuration = 60;

const PRIMARY = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
const BACKUP = process.env.GEMINI_FALLBACK_MODEL || "gemini-3.6-flash";
/** Overloads usually pass within seconds, so the primary model gets two more chances. On Gemini's free tier the backup allows few requests a day. */
const ATTEMPTS = [
  { model: PRIMARY, firstTokenMs: 12_000, waitMs: 0 },
  { model: BACKUP, firstTokenMs: 12_000, waitMs: 0 },
  { model: PRIMARY, firstTokenMs: 12_000, waitMs: 1_500 },
  { model: PRIMARY, firstTokenMs: 20_000, waitMs: 4_000 },
];
const MAX_BODY = 200_000;
const TOTAL_MS = 50_000;

const limited = process.env.NODE_ENV === "production"; // evals run in parallel against the dev server
const perMinute = createLimiter(8, 60_000);
const perDay = createLimiter(80, 86_400_000);

const refuse = (status: number, message: string) => Response.json({ error: message }, { status });

function sameOrigin(req: Request) {
  const origin = req.headers.get("origin");
  if (!origin) return true; // scripts such as evals/run.ts; still rate limited
  try {
    return new URL(origin).host === req.headers.get("host");
  } catch {
    return false;
  }
}

export async function POST(req: Request) {
  if (!sameOrigin(req)) return refuse(403, "This endpoint only serves the portfolio site.");

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
  if (limited && !perMinute(ip)) return refuse(429, "That’s a lot of questions at once. Give it a minute and try again.");
  if (limited && !perDay(ip)) return refuse(429, "You’ve reached today’s limit. Email is the best way to continue.");

  let body: unknown;
  try {
    const raw = await req.text();
    if (raw.length > MAX_BODY) return refuse(413, "That message is too long.");
    body = JSON.parse(raw);
  } catch {
    return refuse(400, "That message could not be read.");
  }
  const parsed = parseMessages(body);
  if ("error" in parsed) return refuse(400, parsed.error);
  const { messages } = parsed;

  const apiKey = process.env.GEMINI_API_KEY;
  const started = Date.now();
  const cancelled = new AbortController();
  const deadline = AbortSignal.any([req.signal, cancelled.signal, AbortSignal.timeout(TOTAL_MS)]);
  const today = new Date().toISOString().slice(0, 10);
  const encoder = new TextEncoder();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (e: StreamEvent) => {
        if (!cancelled.signal.aborted) controller.enqueue(encoder.encode(JSON.stringify(e) + "\n"));
      };

      let firstTokenMs: number | undefined;
      for (const { model, firstTokenMs: patience, waitMs } of apiKey ? ATTEMPTS : []) {
        if (waitMs) await new Promise((resolve) => setTimeout(resolve, waitMs));
        const slow = new AbortController();
        const timer = setTimeout(() => slow.abort(new Error(`${model} was too slow to start`)), patience);
        try {
          let usage = {};
          for await (const event of streamGemini({
            apiKey: apiKey!, model, messages,
            system: `${systemPrompt}\n\nToday's date is ${today}.`,
            signal: AbortSignal.any([deadline, slow.signal]),
          })) {
            if ("usage" in event) usage = event.usage;
            else if (event.text) {
              clearTimeout(timer);
              firstTokenMs ??= Date.now() - started;
              send({ type: "text", text: event.text });
            }
          }
          if (firstTokenMs === undefined) throw new Error(`${model} returned no text`);
          send({ type: "done", source: "model", model, firstTokenMs, ...usage });
          break;
        } catch (err) {
          if (req.signal.aborted || cancelled.signal.aborted) return;
          console.error("[ask]", err instanceof Error ? err.message : err);
          // Once text is on screen a second model would contradict it, so stop there.
          if (firstTokenMs !== undefined) {
            send({ type: "error", message: "The answer was cut off. Try asking again." });
            break;
          }
          if (deadline.aborted) break;
        } finally {
          clearTimeout(timer);
        }
      }

      if (firstTokenMs === undefined) {
        send({ type: "text", text: fallbackAnswer(messages[messages.length - 1].content) });
        send({ type: "done", source: "lookup" });
      }
      if (!cancelled.signal.aborted) controller.close();
    },
    cancel() {
      cancelled.abort();
    },
  });

  return new Response(stream, {
    headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store", "X-Accel-Buffering": "no" },
  });
}

import type { ChatMessage } from "./chat.ts";

const ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/interactions";

export type GeminiEvent = { text: string } | { usage: { inputTokens?: number; outputTokens?: number } };

/** Yields the data payload of each server-sent event. */
export async function* readEvents(body: ReadableStream<Uint8Array>): AsyncGenerator<string> {
  const decoder = new TextDecoder();
  const reader = body.getReader();
  let buffer = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      buffer += done ? decoder.decode() + "\n" : decoder.decode(value, { stream: true });
      const lines = buffer.split(/\r?\n/);
      buffer = lines.pop()!;
      for (const line of lines) if (line.startsWith("data:")) yield line.slice(5).trim();
      if (done) return;
    }
  } finally {
    await reader.cancel().catch(() => {});
  }
}

/** Streams one answer from the Gemini Interactions API. Throws on any failure. */
export async function* streamGemini(opts: {
  apiKey: string;
  model: string;
  system: string;
  messages: ChatMessage[];
  signal: AbortSignal;
}): AsyncGenerator<GeminiEvent> {
  const res = await fetch(ENDPOINT, {
    method: "POST",
    signal: opts.signal,
    headers: { "Content-Type": "application/json", "x-goog-api-key": opts.apiKey, "Api-Revision": "2026-05-20" },
    body: JSON.stringify({
      model: opts.model,
      stream: true,
      store: false, // don't keep visitors' conversations on Google's side as stored interactions
      system_instruction: opts.system,
      input: opts.messages.map((m) => ({
        type: m.role === "user" ? "user_input" : "model_output",
        content: [{ type: "text", text: m.content }],
      })),
      generation_config: { max_output_tokens: 2500, thinking_level: "low" },
    }),
  });
  if (!res.ok || !res.body) {
    throw new Error(`Gemini ${opts.model} returned ${res.status}: ${(await res.text()).slice(0, 300)}`);
  }

  for await (const data of readEvents(res.body)) {
    if (data === "[DONE]") return;
    const event = JSON.parse(data);
    if (event.event_type === "step.delta" && event.delta?.type === "text") {
      yield { text: event.delta.text };
    } else if (event.event_type === "interaction.completed") {
      const u = event.interaction?.usage;
      yield { usage: { inputTokens: u?.total_input_tokens, outputTokens: u?.total_output_tokens } };
    } else if (event.event_type === "error") {
      throw new Error(`Gemini ${opts.model} stream error: ${event.error?.message}`);
    }
  }
}

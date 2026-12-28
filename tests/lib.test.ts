import assert from "node:assert/strict";
import { test } from "node:test";
import { parseAnswer } from "../lib/answer.ts";
import { createLimiter, MAX_QUESTION, parseMessages } from "../lib/chat.ts";
import { MAX_MESSAGE, parseContact } from "../lib/contact.ts";
import { readEvents } from "../lib/gemini.ts";
import { fallbackAnswer, lookup, sections } from "../lib/knowledge.ts";

const known = (id: string) => sections.some((s) => s.id === id);
const user = (content: string) => ({ role: "user", content });

test("section ids are unique, since they are page anchors", () => {
  assert.equal(new Set(sections.map((s) => s.id)).size, sections.length);
});

test("rejects malformed, empty and oversized requests", () => {
  for (const body of [null, {}, { messages: [] }, { messages: "hi" }, { messages: [null] }, { messages: [{ role: "system", content: "x" }] },
    { messages: [user("   ")] }, { messages: [{ role: "assistant", content: "hi" }] }, { messages: [user("x".repeat(MAX_QUESTION + 1))] }]) {
    assert.ok("error" in parseMessages(body), JSON.stringify(body)?.slice(0, 60));
  }
});

test("keeps the newest history and always starts with the visitor", () => {
  const messages = Array.from({ length: 41 }, (_, i) => ({ role: i % 2 ? "assistant" : "user", content: `m${i}` }));
  const r = parseMessages({ messages });
  assert.ok("messages" in r);
  assert.equal(r.messages.at(-1)!.content, "m40");
  assert.equal(r.messages[0].role, "user");
  assert.ok(r.messages.length <= 12);
});

test("limiter blocks above the limit, then resets", () => {
  const allow = createLimiter(2, 1000);
  assert.deepEqual([allow("a", 0), allow("a", 1), allow("a", 2), allow("b", 2), allow("a", 1001)], [true, true, false, true, true]);
});

test("limiter stays bounded when flooded with new addresses", () => {
  const allow = createLimiter(1, 1000, 3);
  for (let i = 0; i < 50; i++) assert.ok(allow(`ip${i}`, 0));
});

test("answers: known citations become links, unknown ones disappear", () => {
  assert.deepEqual(parseAnswer("Cut by 90% [src:matching]. Also [src:made-up] this.", known), [{
    type: "p",
    content: [{ type: "text", text: "Cut by 90%" }, { type: "cite", id: "matching" }, { type: "text", text: ". Also" }, { type: "text", text: " this." }],
  }]);
});

test("answers: a citation tag never flashes on screen while streaming", () => {
  const full = "Fact [src:agents]";
  for (let i = 6; i < full.length; i++) assert.equal(JSON.stringify(parseAnswer(full.slice(0, i), known)).includes("["  + "s"), false);
});

test("answers: lists, bold and email; HTML and script links stay plain text", () => {
  const blocks = parseAnswer("- **One**: a@b.co\n- two\n\n<img src=x onerror=alert(1)> javascript:alert(1)", known);
  assert.equal(blocks[0].type, "ul");
  assert.deepEqual(blocks[1], { type: "p", content: [{ type: "text", text: "<img src=x onerror=alert(1)> javascript:alert(1)" }] });
  assert.ok(JSON.stringify(blocks[0]).includes('"href":"mailto:a@b.co"'));
});

test("lookup finds the right section for likely questions", () => {
  const cases: [string, string][] = [
    ["How does job referral matching work?", "matching"], ["Tell me about the semantic search engine", "search"], ["What is the notice period?", "contact"],
    ["what degree does he have? education", "education"], ["How do I contact Vishal by email", "contact"],
    ["What experience does Vishal have with agents?", "agents"], ["AWS infrastructure project", "autoinfra"],
  ];
  for (const [q, id] of cases) assert.ok(lookup(q).some((s) => s.id === id), `${q} -> ${lookup(q).map((s) => s.id)}`);
  assert.match(fallbackAnswer("zzz qqq"), /Nothing matched/);
  assert.match(fallbackAnswer("Python ".repeat(60)), /try again in a minute/);
});

test("event reader copes with chunks split anywhere, even inside a character", async () => {
  const bytes = new TextEncoder().encode('event: a\r\ndata: {"t":"é→"}\r\n\r\ndata: [DONE]');
  const body = new ReadableStream<Uint8Array>({ start(c) { for (const b of bytes) c.enqueue(Uint8Array.of(b)); c.close(); } });
  const got: string[] = [];
  for await (const d of readEvents(body)) got.push(d);
  assert.deepEqual(got, ['{"t":"é→"}', "[DONE]"]);
});

test("contact: good messages pass, bad ones say what to fix, bots are spotted", () => {
  const good = { name: "Asha\r\nBcc: x@y.co", email: " asha@example.com ", message: "Hello" };
  assert.deepEqual(parseContact(good), { contact: { name: "Asha Bcc: x@y.co", email: "asha@example.com", message: "Hello" } });
  assert.deepEqual(parseContact({ ...good, company_site: "spam" }), { bot: true });
  for (const [bad, about] of [[{ name: " " }, /name/], [{ email: "asha@example" }, /email/], [{ email: "a@b.co, c@d.co" }, /email/], [{ message: "" }, /message/], [{ message: "x".repeat(MAX_MESSAGE + 1) }, /under/]] as const) {
    const parsed = parseContact({ ...good, ...bad });
    assert.ok("error" in parsed && about.test(parsed.error), JSON.stringify(parsed).slice(0, 80));
  }
  for (const junk of [null, undefined, "x", 3, { name: 1 }]) assert.ok("error" in parseContact(junk));
});

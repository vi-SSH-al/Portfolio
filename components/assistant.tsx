"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent, type ReactNode } from "react";
import { parseAnswer, type Inline } from "@/lib/answer";
import { MAX_QUESTION, type ChatMessage, type StreamEvent } from "@/lib/chat";

const PHONE = "(max-width: 759px)";
const isPhone = () => window.matchMedia(PHONE).matches;
const watchPhone = (changed: () => void) => {
  const query = window.matchMedia(PHONE);
  query.addEventListener("change", changed);
  return () => query.removeEventListener("change", changed);
};

type Done = Extract<StreamEvent, { type: "done" }>;
type Exchange = { id: number; question: string; answer: string; status: "waiting" | "streaming" | "done" | "stopped" | "error"; error?: string; trace?: Done };

type Assistant = { show: (jobDescription?: boolean) => void; ask: (question: string) => void };
const AssistantContext = createContext<Assistant | null>(null);
function useAssistant() {
  const value = useContext(AssistantContext);
  if (!value) throw new Error("useAssistant needs AssistantProvider");
  return value;
}

const FIT_PREFIX = "How well does Vishal fit this role?\n\n";
const OFFLINE = "Couldn’t reach the assistant. Check your connection and try again.";

const starters = [
  "What is Vishal’s strongest work?",
  "Explain your work in simple words",
  "What experience does Vishal have with AI agents?",
];

export function AssistantProvider({ titles, email, children }: { titles: Record<string, string>; email: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [fitMode, setFitMode] = useState(false);
  const [exchanges, setExchanges] = useState<Exchange[]>([]);
  const history = useRef<Exchange[]>([]);
  const running = useRef<AbortController | null>(null);
  const nextId = useRef(0);
  const opener = useRef<HTMLElement | null>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  // On phones the panel covers the page, so the page behind it must not be reachable.
  const covers = useSyncExternalStore(watchPhone, isPhone, () => false);
  const [busy, setBusy] = useState(false);

  const update = useCallback((fn: (all: Exchange[]) => Exchange[]) => {
    history.current = fn(history.current);
    setExchanges(history.current);
  }, []);

  const show = useCallback((jobDescription = false) => {
    if (document.activeElement instanceof HTMLElement && !document.activeElement.closest(".panel")) {
      opener.current = document.activeElement;
    }
    setFitMode(jobDescription);
    setOpen(true);
  }, []);

  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    if (open) input.current?.focus({ preventScroll: true });
    else {
      // The opener may sit in the phone menu, which has closed since; its toggle is the next best place.
      const back = opener.current?.checkVisibility() ? opener.current : opener.current && document.querySelector<HTMLElement>(".nav-toggle");
      back?.focus({ preventScroll: true });
      opener.current = null;
    }
  }, [open, fitMode]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: globalThis.KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close]);

  const ask = useCallback(async (question: string) => {
    const content = question.trim();
    if (!content || running.current) return;
    show();

    const id = nextId.current++;
    const patch = (p: Partial<Exchange>) => update((all) => all.map((x) => (x.id === id ? { ...x, ...p } : x)));
    const messages: ChatMessage[] = history.current
      .filter((x) => x.trace?.source === "model")
      .flatMap((x): ChatMessage[] => [{ role: "user", content: x.question }, { role: "assistant", content: x.answer }]);
    messages.push({ role: "user", content });

    const controller = new AbortController();
    running.current = controller;
    setBusy(true);
    update((all) => [...all, { id, question: content, answer: "", status: "waiting" }]);

    let answer = "";
    let finished = false;
    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: messages.slice(-13) }),
        signal: controller.signal,
      });
      if (!res.ok || !res.body) {
        const body = await res.json().catch(() => null);
        patch({ status: "error", error: body?.error ?? "Something went wrong on the server. Try again in a moment." });
        return;
      }
      const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
      let buffer = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const lines = (buffer + value).split("\n");
        buffer = lines.pop()!;
        for (const line of lines) {
          const event = JSON.parse(line) as StreamEvent;
          if (event.type === "text") {
            answer += event.text;
            patch({ answer, status: "streaming" });
          } else {
            finished = true;
            patch(event.type === "done" ? { status: "done", trace: event } : { status: "error", error: event.message });
          }
        }
      }
      if (!finished) patch({ status: "error", error: "The answer was cut off. Try asking again." });
    } catch {
      patch(controller.signal.aborted ? { status: "stopped" } : { status: "error", error: OFFLINE });
    } finally {
      if (running.current === controller) {
        running.current = null;
        setBusy(false);
      }
    }
  }, [show, update]);

  const retry = (x: Exchange) => {
    update((all) => all.filter((y) => y.id !== x.id));
    ask(x.question);
  };
  const clear = () => {
    running.current?.abort();
    running.current = null;
    setBusy(false);
    update(() => []);
    input.current?.focus();
  };

  return (
    <AssistantContext.Provider value={{ show, ask }}>
      <div inert={open && covers}>{children}</div>
      <aside className="panel" role="dialog" aria-modal={covers} aria-labelledby="panel-title" data-open={open} inert={!open}>
        <header className="panel-head">
          <div>
            <h2 id="panel-title">Ask about Vishal</h2>
            <p>AI assistant</p>
          </div>
          {exchanges.length > 0 && <button type="button" className="text-button" onClick={clear}>Clear</button>}
          <button type="button" className="icon-button" onClick={close} aria-label="Close assistant">
            <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" /></svg>
          </button>
        </header>
        <Conversation exchanges={exchanges} titles={titles} email={email} busy={busy} retry={retry}
          onCite={() => {
            if (!covers) return;
            opener.current = null; // the visitor is going to the source, not back
            setOpen(false);
          }} />
        <Composer inputRef={input} busy={busy} fitMode={fitMode} setFitMode={setFitMode}
          onStop={() => running.current?.abort()} />
      </aside>
    </AssistantContext.Provider>
  );
}

function Conversation({ exchanges, titles, email, busy, retry, onCite }: {
  exchanges: Exchange[]; titles: Record<string, string>; email: string; busy: boolean; retry: (x: Exchange) => void; onCite: () => void;
}) {
  const { ask } = useAssistant();
  const box = useRef<HTMLDivElement>(null);
  const count = exchanges.length;

  // Put a new question at the top, so its answer is read from the beginning.
  useEffect(() => {
    const latest = box.current?.querySelector<HTMLElement>(".exchange:last-child");
    if (latest) box.current!.scrollTop = latest.offsetTop - 12;
  }, [count]);

  return (
    <div className="log" ref={box} role="log" aria-busy={busy} tabIndex={0} aria-label="Conversation">
      {count === 0 && (
        <div className="log-empty">
          <p>Ask about projects, skills or experience, or paste a job description to see an honest comparison.</p>
          {starters.map((q) => <button key={q} type="button" className="starter" onClick={() => ask(q)}>{q}</button>)}
        </div>
      )}
      {exchanges.map((x) => (
        <div key={x.id} className="exchange">
          <p className="question">{x.question}</p>
          {x.status === "waiting" && <p className="thinking">Reading the profile</p>}
          {x.answer && <Answer source={x.answer} titles={titles} onCite={onCite} />}
          {x.status === "stopped" && <p className="trace">Stopped.</p>}
          {x.status === "error" && (
            <div className="problem" role="alert">
              <p>{x.error}</p>
              <button type="button" className="text-button" disabled={busy} onClick={() => retry(x)}>Try again</button>
              <a href={`mailto:${email}`}>Email Vishal</a>
            </div>
          )}
          {x.trace && <Trace trace={x.trace} />}
        </div>
      ))}
    </div>
  );
}

function Trace({ trace: t }: { trace: Done }) {
  if (t.source === "lookup") return <p className="trace">Keyword lookup, no model used</p>;
  const parts = [t.model];
  if (t.firstTokenMs !== undefined) parts.push(`first words in ${(t.firstTokenMs / 1000).toFixed(1)} s`);
  if (t.inputTokens && t.outputTokens) parts.push(`${t.inputTokens.toLocaleString("en-US")} tokens in, ${t.outputTokens.toLocaleString("en-US")} out`);
  return <details className="trace"><summary>About this answer</summary>{parts.join(", ")}</details>;
}

function Answer({ source, titles, onCite }: { source: string; titles: Record<string, string>; onCite: () => void }) {
  const render = (content: Inline[]) =>
    content.map((n, i) => {
      if (n.type === "bold") return <strong key={i}>{n.text}</strong>;
      if (n.type === "link") return <a key={i} href={n.href}>{n.text}</a>;
      if (n.type === "cite") {
        return <a key={i} className="cite" href={`#${n.id}`} onClick={onCite}>{titles[n.id]}</a>;
      }
      return n.text;
    });
  return (
    <div className="answer">
      {parseAnswer(source, (id) => Object.hasOwn(titles, id)).map((b, i) =>
        b.type === "p" ? <p key={i}>{render(b.content)}</p> : <ul key={i}>{b.items.map((item, j) => <li key={j}>{render(item)}</li>)}</ul>,
      )}
    </div>
  );
}

function submitOnEnter(e: KeyboardEvent<HTMLTextAreaElement>) {
  if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
    e.preventDefault();
    e.currentTarget.form?.requestSubmit();
  }
}

function Composer({ inputRef, busy, fitMode, setFitMode, onStop }: {
  inputRef: React.RefObject<HTMLTextAreaElement | null>; busy: boolean; fitMode: boolean; setFitMode: (on: boolean) => void; onStop: () => void;
}) {
  const { ask } = useAssistant();
  const [draft, setDraft] = useState("");
  const limit = MAX_QUESTION - (fitMode ? FIT_PREFIX.length : 0);
  const over = draft.trim().length - limit;

  return (
    <form className="composer" onSubmit={(e) => {
      e.preventDefault();
      if (busy || over > 0 || !draft.trim()) return;
      ask((fitMode ? FIT_PREFIX : "") + draft.trim());
      setDraft("");
      setFitMode(false);
    }}>
      <label className="sr-only" htmlFor="panel-input">{fitMode ? "Job description" : "Your question"}</label>
      <textarea id="panel-input" ref={inputRef} rows={fitMode ? 7 : 2} value={draft} onChange={(e) => setDraft(e.target.value)}
        onKeyDown={submitOnEnter} placeholder={fitMode ? "Paste the job description here" : "Ask a question"} />
      {over > 0 && <p className="composer-error" role="alert">{over.toLocaleString("en-US")} characters too long. Try just the requirements.</p>}
      <div className="composer-row">
        <button type="button" className="text-button" aria-pressed={fitMode} onClick={() => setFitMode(!fitMode)}>
          {fitMode ? "Ask a question instead" : "Compare with a job description"}
        </button>
        {busy
          ? <button type="button" className="button button-quiet" onClick={onStop}>Stop</button>
          : <button type="submit" className="button" disabled={!draft.trim() || over > 0}>Ask</button>}
      </div>
      <p className="fine">Questions go to Google’s Gemini, so leave out anything private. Answers can be wrong.</p>
    </form>
  );
}

export function AskButton({ question, className = "button", children }: { question?: string; className?: string; children: ReactNode }) {
  const { ask, show } = useAssistant();
  return <button type="button" className={className} onClick={() => (question ? ask(question) : show())}>{children}</button>;
}

export function AskBar({ questions }: { questions: { who: string; label: string; ask?: string; compare?: boolean }[] }) {
  const { ask, show } = useAssistant();
  const [draft, setDraft] = useState("");
  return (
    <>
      <form className="ask-form" onSubmit={(e) => {
        e.preventDefault();
        if (!draft.trim()) return;
        ask(draft);
        setDraft("");
      }}>
        <label className="sr-only" htmlFor="ask-input">Your question</label>
        <input id="ask-input" value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={MAX_QUESTION} autoComplete="off" placeholder="Type a question" />
        <button type="submit" className="button">Ask</button>
      </form>
      <ul className="ask-ideas">
        {questions.map((q) => (
          <li key={q.who}><button type="button" onClick={() => (q.compare ? show(true) : ask(q.ask ?? q.label))}><span>{q.who}</span>{q.label}</button></li>
        ))}
      </ul>
    </>
  );
}

export function CopyEmail({ email }: { email: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  return (
    <button type="button" className="button button-light" onClick={async () => {
      try { await navigator.clipboard.writeText(email); setState("copied"); } catch { setState("failed"); }
      setTimeout(() => setState("idle"), 2500);
    }}>
      <span aria-live="polite">{state === "copied" ? "Copied" : state === "failed" ? "Couldn’t copy" : "Copy email"}</span>
    </button>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import { AskButton } from "@/components/assistant";
import { Steps } from "@/components/flow";
import { Result } from "@/components/result";
import { CloseRow } from "@/components/rows";
import type { WorkItem } from "@/content/profile";

/**
 * Closed, each row says what it is and what came of it. Everything technical waits inside.
 * On wide screens one panel stays beside the list and shows the result of the row someone is looking at.
 */
export function WorkList({ items }: { items: WorkItem[] }) {
  const [shown, setShown] = useState(items[0].id);
  const list = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const delay = useRef<ReturnType<typeof setTimeout>>(undefined);
  const pointed = useRef<string | null>(null);

  // The picture follows scrolling, unless someone is pointing at a row or has reached one with the keyboard.
  useEffect(() => {
    const onScroll = () => {
      if (pointed.current) return;
      // The line that picks a row moves down the picture as the list ends, so the last pictures are still in full view.
      const bar = 72;
      const { top: start, height } = list.current!.getBoundingClientRect();
      const picture = stage.current!.offsetHeight;
      const progress = Math.min(1, Math.max(0, (bar - start) / Math.max(1, height - picture)));
      // Kept inside the list, so a fast scroll past either end still lands on the first or last row.
      const line = Math.min(Math.max(bar + picture * (0.35 + 0.55 * progress), start), start + height - 1);
      const rows = [...list.current!.children] as HTMLElement[];
      const focused = rows.find((row) => {
        const summary = row.querySelector("summary:focus-visible")?.getBoundingClientRect();
        return summary && summary.bottom > 0 && summary.top < innerHeight;
      });
      const row = focused ?? rows.find((el) => {
        const { top, bottom } = el.getBoundingClientRect();
        return top <= line && bottom > line;
      });
      if (row) setShown(row.id);
    };
    addEventListener("scroll", onScroll, { passive: true });
    return () => {
      removeEventListener("scroll", onScroll);
      clearTimeout(delay.current);
    };
  }, []);

  return (
    <div className="work">
      <div ref={list}>
        {items.map((w) => (
          <details key={w.id} id={w.id} className="row work-row" data-shown={shown === w.id}
            onPointerEnter={(e) => {
              if (e.pointerType !== "mouse") return;
              pointed.current = w.id;
              clearTimeout(delay.current);
              delay.current = setTimeout(() => setShown(w.id), 80);
            }}
            onPointerLeave={() => {
              pointed.current = null;
              clearTimeout(delay.current);
            }}
            onFocus={() => setShown(w.id)}
            onToggle={(e) => e.currentTarget.open && setShown(w.id)}>
            <summary>
              <h4>{w.title}</h4>
              <span className="outcome">{w.headline}</span>
              <span className="about">{w.about}</span>
              <span className="chevron" />
            </summary>
            <div className="row-body">
              <div className="picture" aria-hidden="true"><Result item={w} /></div>
              <section><h5>Result</h5><p>{w.result}</p></section>
              <section><h5>The problem</h5><p>{w.problem}</p></section>
              <section><h5>What I built</h5><p>{w.built}</p></section>
              <section>
                <h5>What I owned</h5>
                <p>{w.owned}</p>
                {w.ownership && <dl className="pairs">{w.ownership.map((o) => <div key={o.title}><dt>{o.title}</dt><dd>{o.detail}</dd></div>)}</dl>}
              </section>
              <section><h5>How it works</h5><Steps flow={w.flow} label={`How it works: ${w.title}`} /></section>
              <section>
                <h5>{w.decisions.length > 1 ? "Decisions I made" : "A decision I made"}</h5>
                <dl className="pairs">{w.decisions.map((d) => <div key={d.title}><dt>{d.title}</dt><dd>{d.why}</dd></div>)}</dl>
              </section>
              {w.stack.length > 0 && <section><h5>Built with</h5><p>{w.stack.join(", ")}</p></section>}
              <p className="row-end">
                <AskButton className="text-button" question={w.question}>Ask the AI about this</AskButton>
                <CloseRow title={w.title} />
              </p>
            </div>
          </details>
        ))}
      </div>
      <div ref={stage} className="stage-picture" aria-hidden="true">
        {items.map((w) => <div key={w.id} data-on={shown === w.id}><Result item={w} /></div>)}
      </div>
    </div>
  );
}

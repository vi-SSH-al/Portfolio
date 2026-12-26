"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Art } from "@/components/art";
import { AskButton } from "@/components/assistant";
import { Flow, FlowKey, Steps } from "@/components/flow";
import type { WorkItem } from "@/content/profile";

const WIDE = "(min-width: 900px)";
const isWide = () => window.matchMedia(WIDE).matches;
const watchWide = (changed: () => void) => {
  const query = window.matchMedia(WIDE);
  query.addEventListener("change", changed);
  return () => query.removeEventListener("change", changed);
};

/**
 * All results stay visible in the list; one item is open at a time.
 * Wide screens show it beside the list, small screens directly under its row.
 */
export function WorkExplorer({ items }: { items: WorkItem[] }) {
  // Until someone chooses, wide screens show the first item and phones show just the list.
  const wide = useSyncExternalStore(watchWide, isWide, () => true);
  const [chosen, setOpen] = useState<string | null>();
  const open = chosen === undefined || (wide && chosen === null) ? (wide ? items[0].id : null) : chosen;
  const root = useRef<HTMLDivElement>(null);

  const reveal = useCallback((id: string) => {
    setOpen(id);
    // Wait for the item to open, so the page scrolls to where it ends up.
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const row = document.getElementById(id);
      row?.focus({ preventScroll: true });
      (isWide() ? root.current : row)?.scrollIntoView();
    }));
  }, []);

  // Links to an item (from Skills, the results or an answer) must open it as well as scroll to it.
  useEffect(() => {
    const has = (id: string) => items.some((w) => w.id === id);
    const fromAddress = () => { if (has(location.hash.slice(1))) reveal(location.hash.slice(1)); };
    const onClick = (e: MouseEvent) => {
      const id = (e.target as Element).closest('a[href^="#"]')?.getAttribute("href")?.slice(1);
      if (!id || !has(id) || e.metaKey || e.ctrlKey) return;
      e.preventDefault();
      history.pushState(null, "", `#${id}`);
      reveal(id);
    };
    fromAddress();
    document.addEventListener("click", onClick);
    addEventListener("popstate", fromAddress);
    return () => {
      document.removeEventListener("click", onClick);
      removeEventListener("popstate", fromAddress);
    };
  }, [items, reveal]);

  return (
    <div className="explorer" ref={root}>
      {items.map((w, i) => {
        const selected = open === w.id;
        return (
          <div key={w.id} className="explorer-item">
            <button type="button" id={w.id} className={`row tone-${w.id}`} style={{ gridRow: i + 1 }} aria-expanded={selected} aria-controls={`${w.id}-detail`}
              onClick={() => {
                history.replaceState(null, "", `#${w.id}`);
                if (wide) setOpen(w.id);
                else if (selected) setOpen(null);
                else reveal(w.id);
              }}>
              <b>{w.title}</b>
              <span>{w.headline}</span>
            </button>
            <article id={`${w.id}-detail`} className="detail" hidden={!selected} aria-label={w.title}>
              <Art id={w.id} />
              <div className="detail-text">
                <h4>{w.title}{w.status && <span className="status">{w.status}</span>}</h4>
                <p className="lead">{w.about}</p>
                <p className="outcome"><span>Result</span>{w.result}</p>
                <dl className="story story-two">
                  <div><dt>The problem</dt><dd>{w.problem}</dd></div>
                  <div><dt>What I owned</dt><dd>{w.owned}</dd></div>
                </dl>
                <h5>What I built</h5>
                <p>{w.built}</p>
                <Flow flow={w.flow} label={`Architecture: ${w.title}`} />
                <FlowKey flow={w.flow} />
                <div className="detail-more">
                  <details className="architecture">
                    <summary>Every step, and the decisions behind it</summary>
                    <div>
                      <Steps flow={w.flow} label={`Step by step: ${w.title}`} />
                      <dl className="decisions">
                        {w.decisions.map((d) => <div key={d.title}><dt>{d.title}</dt><dd>{d.why}</dd></div>)}
                      </dl>
                      {w.stack.length > 0 && <p className="built-with"><span>Built with</span> {w.stack.join(", ")}</p>}
                    </div>
                  </details>
                  <AskButton className="link-button" question={w.question}>Ask the AI about this</AskButton>
                </div>
              </div>
            </article>
          </div>
        );
      })}
    </div>
  );
}

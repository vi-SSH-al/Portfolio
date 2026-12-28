"use client";

import { useEffect } from "react";

/**
 * Work and projects are <details class="row"> elements, closed until someone wants more.
 * The browser opens and closes them. This adds what it doesn't do: a link to a row
 * (from the page, an answer or a shared address) opens it, and an open row can be shared.
 */
export function RowLinks() {
  useEffect(() => {
    const rowFor = (hash: string) => {
      const el = hash.length > 1 ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
      return el instanceof HTMLDetailsElement ? el : null;
    };
    const reveal = (row: HTMLDetailsElement) => {
      row.open = true;
      row.querySelector("summary")!.focus({ preventScroll: true });
      row.scrollIntoView();
    };
    const fromAddress = () => { const row = rowFor(location.hash); if (row) reveal(row); };
    const onClick = (e: MouseEvent) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      const hash = (e.target as Element).closest('a[href^="#"]')?.getAttribute("href");
      const row = hash && rowFor(hash);
      if (!row) return;
      e.preventDefault();
      if (location.hash !== hash) history.pushState(null, "", hash);
      reveal(row);
    };
    const onToggle = (e: Event) => {
      const row = e.target as HTMLDetailsElement;
      if (!row.matches("details.row")) return;
      if (row.open) history.replaceState(null, "", `#${row.id}`);
      else if (location.hash === `#${row.id}`) history.replaceState(null, "", location.pathname + location.search);
    };
    fromAddress();
    document.addEventListener("click", onClick);
    document.addEventListener("toggle", onToggle, true); // toggle doesn't bubble
    addEventListener("popstate", fromAddress);
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("toggle", onToggle, true);
      removeEventListener("popstate", fromAddress);
    };
  }, []);
  return null;
}

/** At the end of a long row, so nobody has to scroll back up to close it. */
export function CloseRow({ title }: { title: string }) {
  return (
    <button type="button" className="text-button" onClick={(e) => {
      const row = e.currentTarget.closest("details")!;
      row.open = false;
      row.querySelector("summary")!.focus({ preventScroll: true });
      row.scrollIntoView({ block: "nearest" });
    }}>
      Close<span className="sr-only"> {title}</span>
    </button>
  );
}

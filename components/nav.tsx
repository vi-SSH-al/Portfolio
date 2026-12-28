"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { AskButton } from "@/components/assistant";

const links = [
  ["about", "About"],
  ["experience", "Experience"],
  ["projects", "Projects"],
  ["skills", "Skills"],
  ["contact", "Contact"],
] as const;

export function Nav({ name, resume }: { name: string; resume: string }) {
  const [current, setCurrent] = useState("");
  // The bar takes the colour of what is behind it: each section says which in data-ground.
  const [ground, setGround] = useState("pine");
  // At the very top the bar is clear, so the globe fills the whole first screen.
  const [atTop, setAtTop] = useState(true);
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const read = () => {
      const bar = 73;
      setAtTop(scrollY < 8);
      const under = [...document.querySelectorAll<HTMLElement>("main > [data-ground]")].findLast((s) => s.getBoundingClientRect().top <= bar);
      setGround(under?.dataset.ground ?? "pine");
      const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
      const line = innerHeight * 0.35;
      const passed = links.filter(([id]) => document.querySelector(`#${id} h2`)!.getBoundingClientRect().top <= line);
      setCurrent(atEnd ? "contact" : passed.at(-1)?.[0] ?? "");
    };
    read();
    addEventListener("scroll", read, { passive: true });
    addEventListener("resize", read);
    return () => {
      removeEventListener("scroll", read);
      removeEventListener("resize", read);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="nav" data-ground={ground} data-top={atTop} data-open={open}>
      <div className="wrap nav-bar">
        <a className="nav-name" href="#top" onClick={() => setOpen(false)}>{name}</a>
        <nav id="menu" aria-label="Main">
          {links.map(([id, label]) => (
            <Fragment key={id}>
              {id === "contact" && <span className="nav-ask" onClick={() => setOpen(false)}><AskButton className="nav-button">Ask AI</AskButton></span>}
              <a href={`#${id}`} aria-current={current === id ? "true" : undefined} onClick={() => setOpen(false)}>{label}</a>
            </Fragment>
          ))}
        </nav>
        <a className="nav-resume" href={resume} target="_blank">Résumé</a>
        <button ref={toggle} type="button" className="nav-toggle" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>
          {open ? "Close" : "Menu"}
        </button>
      </div>
    </header>
  );
}

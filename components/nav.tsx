"use client";

import { useEffect, useRef, useState } from "react";
import { AskButton } from "@/components/assistant";

const links = [
  ["experience", "Experience"],
  ["skills", "Skills"],
  ["projects", "Projects"],
  ["education", "Education"],
  ["about", "About"],
  ["contact", "Contact"],
] as const;

export function Nav({ name, resume }: { name: string; resume: string }) {
  const [current, setCurrent] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const read = () => {
      setScrolled(scrollY > 40);
      const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
      const line = innerHeight * 0.35;
      const passed = links.filter(([id]) => document.getElementById(id)!.getBoundingClientRect().top <= line);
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
    <header className="nav" data-scrolled={scrolled || open} data-open={open}>
      <div className="wrap nav-bar">
        <a className="nav-name" href="#top" onClick={() => setOpen(false)}>{name}</a>
        <nav id="menu" aria-label="Main">
          {links.map(([id, label]) => (
            <a key={id} href={`#${id}`} aria-current={current === id ? "true" : undefined} onClick={() => setOpen(false)}>{label}</a>
          ))}
          <span className="nav-ask" onClick={() => setOpen(false)}><AskButton className="nav-button">Ask AI</AskButton></span>
        </nav>
        <a className="nav-resume" href={resume} target="_blank">Résumé</a>
        <button ref={toggle} type="button" className="nav-toggle" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>
          {open ? "Close" : "Menu"}
        </button>
      </div>
    </header>
  );
}

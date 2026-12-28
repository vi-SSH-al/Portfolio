import type { ReactNode } from "react";

/**
 * Simple pictures of what each personal project does, for people who would rather see it than read it.
 * They are illustrations with made-up text, never screenshots. The text beside them says the same,
 * so they are hidden from screen readers. Only spans, because some sit inside a <summary>.
 * White is what a person says or reads; the warm colour is what the AI produced.
 */
const Tick = () => <svg className="tick" viewBox="0 0 16 16"><path d="M3.5 8.5l3 3 6-7" /></svg>;
const Me = ({ children }: { children: ReactNode }) => <span className="say say-me">{children}</span>;
const Ai = ({ children }: { children: ReactNode }) => <span className="say say-ai">{children}</span>;
const pictures: Record<string, ReactNode> = {
  autoinfra: (
    <>
      <Me>Set up a private server</Me>
      <span className="paper ticks"><span><Tick />Server running</span><span><Tick />Storage ready</span></span>
    </>
  ),
  "second-brain": (
    <>
      <Me>What did I promise this week?</Me>
      <Ai>Three things. One is due tomorrow.</Ai>
    </>
  ),
  "arxiv-rag": (
    <span className="paper lines graded">
      <span><b>Paper on retrieval</b>Relevant</span>
      <span><b>Paper on ranking</b>Relevant</span>
      <span className="out"><b>Paper on robotics</b>Skipped</span>
    </span>
  ),
};

export function Art({ id }: { id: string }) {
  return <span className="art">{pictures[id]}</span>;
}

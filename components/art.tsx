import type { ReactNode } from "react";

/**
 * Simple pictures of what each product does, for people who would rather see it
 * than read it. They are illustrations with made-up text, never screenshots.
 */
const Tick = () => <svg className="tick" viewBox="0 0 16 16"><path d="M3.5 8.5l3 3 6-7" /></svg>;

const pictures: Record<string, ReactNode> = {
  agents: (
    <>
      <p className="bubble bubble-me">Find alumni working in design and prepare a report</p>
      <div className="paper steps">
        <p><Tick />Checked what you’re allowed to see</p>
        <p><Tick />Found the right people</p>
        <p><Tick />Report ready to open</p>
      </div>
    </>
  ),
  agreements: (
    <div className="days">
      <p>Before: 2 weeks</p>
      <div className="day-row">{Array.from({ length: 14 }, (_, i) => <i key={i} />)}</div>
      <p>Now: under 48 hours</p>
      <div className="day-row day-now">{Array.from({ length: 14 }, (_, i) => <i key={i} />)}</div>
    </div>
  ),
  search: (
    <>
      <p className="search-box"><svg viewBox="0 0 16 16"><circle cx="7" cy="7" r="4.5" /><path d="M10.5 10.5L14 14" /></svg>works in product design</p>
      <div className="paper results">
        <p><span><b>UX Designer, fintech</b>Same meaning</span></p>
        <p><span><b>Product Designer</b>Same words</span></p>
        <p><span><b>Interaction Design Lead</b>Same meaning</span></p>
      </div>
    </>
  ),
  matching: (
    <>
      <p className="bubble bubble-me">I’m looking for a data analyst job</p>
      <div className="funnel">
        <p style={{ width: "100%" }}>Everyone who might help</p>
        <p style={{ width: "74%" }}>Closest matches</p>
        <p style={{ width: "48%" }}>Ranked by AI</p>
      </div>
      <p className="bubble">Here are people who may be able to refer you</p>
    </>
  ),
  analytics: (
    <div className="paper insight">
      <div className="bars">{[38, 46, 41, 58, 72, 88].map((h, i) => <i key={i} style={{ height: `${h}%` }} />)}</div>
      <b>Mentoring is growing</b>
      <p>Recent graduates are the most active group.</p>
    </div>
  ),
  "second-brain": (
    <>
      <p className="bubble bubble-me">What did I agree to do this week?</p>
      <p className="sources"><span>Messages</span><span>Calendar</span><span>Tasks</span></p>
      <p className="bubble">Three things, and one is due tomorrow.</p>
    </>
  ),
  "arxiv-rag": (
    <div className="paper results">
      <p className="graded"><b>Paper on retrieval</b><em>Relevant</em></p>
      <p className="graded"><b>Paper on ranking</b><em>Relevant</em></p>
      <p className="graded graded-out"><b>Paper on robotics</b><em>Skipped</em></p>
    </div>
  ),
  autoinfra: (
    <>
      <p className="bubble bubble-me">Set up a server with private storage</p>
      <div className="paper steps">
        <p><Tick />Server running</p>
        <p><Tick />Storage ready</p>
      </div>
    </>
  ),
  website: (
    <>
      <p className="bubble bubble-me">Has Vishal used React?</p>
      <p className="bubble">Yes, at Almashines. <span className="cite">Skills</span></p>
    </>
  ),
  conversations: (
    <>
      <p className="bubble">Customer: Can we start next month?</p>
      <p className="bubble bubble-me">Sales: Yes, I’ll send you the plan</p>
      <div className="paper note">
        <b>Summary</b>
        <p>Customer wants to start next month.</p>
        <b>Next step</b>
        <p>Sales to send the plan.</p>
      </div>
    </>
  ),
};

export function Art({ id }: { id: string }) {
  return (
    <figure className={`art art-${id}`}>
      <div className="art-inner" aria-hidden="true">{pictures[id]}</div>
      <figcaption>Illustration</figcaption>
    </figure>
  );
}

import { Art } from "@/components/art";
import { AskButton } from "@/components/assistant";
import { Walkthrough } from "@/components/walkthrough";
import type { WorkItem } from "@/content/profile";

/** The main piece of work: the achievement first, then the ownership, then how it was built. */
export function Flagship({ item: w }: { item: WorkItem }) {
  return (
    <article id={w.id} className="flagship" aria-labelledby={`${w.id}-title`}>
      <div className="flagship-top">
        <div>
          <p className="flagship-status"><span>{w.status}</span>My main work</p>
          <h4 id={`${w.id}-title`}>{w.title}</h4>
          <p className="flagship-lead">{w.about}</p>
          <p className="flagship-result"><strong>20</strong><span>colleges piloted it before it went live across clients</span></p>
        </div>
        <Art id={w.id} />
      </div>
      <div className="flagship-body">
        <dl className="story story-two">
          <div><dt>The problem</dt><dd>{w.problem}</dd></div>
          <div><dt>What I built</dt><dd>{w.built}</dd></div>
        </dl>
        <Walkthrough flow={w.flow} title={w.title} />
        <section className="ownership" aria-labelledby="ownership-title">
          <h5 id="ownership-title">What I owned</h5>
          <p>{w.owned}</p>
          <ol>
            {w.ownership?.map((o) => <li key={o.title}><strong>{o.title}</strong><p>{o.detail}</p></li>)}
          </ol>
        </section>
        <details className="architecture">
          <summary>Engineering decisions and stack</summary>
          <div>
            <dl className="decisions">
              {w.decisions.map((d) => <div key={d.title}><dt>{d.title}</dt><dd>{d.why}</dd></div>)}
            </dl>
            <p className="built-with"><span>Built with</span> {w.stack.join(", ")}</p>
          </div>
        </details>
        <AskButton className="link-button" question={w.question}>Ask the AI about this</AskButton>
      </div>
    </article>
  );
}

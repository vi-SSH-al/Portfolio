"use client";

import { useState } from "react";
import { FlowKey, spoken, Steps } from "@/components/flow";
import type { Flow, FlowNode } from "@/content/profile";
import { stageNodes } from "@/lib/flow";

/**
 * The flagship's architecture. Wide screens: a diagram you step through.
 * Narrow screens: the same steps as a list that opens on demand (CSS shows one of the two).
 */
export function Walkthrough({ flow, title }: { flow: Flow; title: string }) {
  const nodes = flow.flatMap(stageNodes);
  const [at, setAt] = useState(0);
  const node = (n: FlowNode) => (
    <button key={n.label} type="button" className={`node node-${n.kind}`} aria-pressed={nodes[at] === n} onClick={() => setAt(nodes.indexOf(n))}>
      <span>{n.label}</span>{n.note && <small>{n.note}</small>}{spoken(n.kind)}
    </button>
  );
  return (
    <div className="walk">
      <div className="walk-wide">
        <h5>How one request travels through the system</h5>
        <ol className="flow" aria-label={`Architecture: ${title}`}>
          {flow.map((stage, i) => {
            const bounded = !Array.isArray(stage) && "boundary" in stage;
            return (
              <li key={i} className={bounded ? "stage stage-bounded" : "stage"} data-reached={nodes.indexOf(stageNodes(stage)[0]) <= at}>
                {bounded ? (
                  <div className="boundary">
                    {node(stage.boundary)}
                    {stage.lanes.map((lane) => <div key={lane[0].label} className="lane">{lane.map(node)}</div>)}
                  </div>
                ) : stageNodes(stage).map(node)}
              </li>
            );
          })}
        </ol>
        <div className="walk-detail">
          <p role="status"><strong>{nodes[at].label}</strong>{nodes[at].detail}</p>
          <button type="button" className="button button-quiet" onClick={() => setAt((at + 1) % nodes.length)}>
            {at === nodes.length - 1 ? "Start again" : "Next step"}
          </button>
        </div>
        <FlowKey flow={flow} />
      </div>
      <details className="walk-narrow architecture">
        <summary>How one request travels through it</summary>
        <div>
          <Steps flow={flow} label={`Architecture: ${title}`} />
          <FlowKey flow={flow} />
        </div>
      </details>
    </div>
  );
}

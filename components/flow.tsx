import type { Flow as FlowData, FlowNode, NodeKind } from "@/content/profile";
import { stageNodes } from "@/lib/flow";

/** Every step says in words what runs there, so no colour key is needed. */
const kinds: Record<NodeKind, string | null> = {
  model: "AI", data: "Data", guard: "Security check", platform: "Already in the platform", step: "Regular code", end: null,
};

const Node = ({ node: n }: { node: FlowNode }) => (
  <div className={`node node-${n.kind}`}>
    <span>{n.label}</span>
    {n.note && <small>{n.note}</small>}
    {kinds[n.kind] && <small className="kind">{kinds[n.kind]}</small>}
  </div>
);

/** A pipeline drawn left to right on wide screens and downwards on narrow ones. */
export function Flow({ flow, label }: { flow: FlowData; label: string }) {
  return (
    <ol className="flow" aria-label={label}>
      {flow.map((stage, i) => (
        <li key={i} className="stage">
          {!Array.isArray(stage) && "oneOf" in stage && <p className="one-of">One of these</p>}
          {stageNodes(stage).map((n) => <Node key={n.label} node={n} />)}
        </li>
      ))}
    </ol>
  );
}

const Row = ({ node }: { node: FlowNode }) => <div className="step-row"><Node node={node} /><p>{node.detail}</p></div>;

/** A pipeline read downwards, with a sentence about every step. */
export function Steps({ flow, label }: { flow: FlowData; label: string }) {
  return (
    <ol className="steps" aria-label={label}>
      {flow.map((stage, i) => (
        <li key={i}>
          {!Array.isArray(stage) && "boundary" in stage ? (
            <div className="boundary">
              <div className="boundary-head"><strong>{stage.boundary.label}</strong><span>{stage.boundary.note}</span><p>{stage.boundary.detail}</p></div>
              {stage.lanes.map((lane) => <div key={lane[0].label} className="lane">{lane.map((n) => <Row key={n.label} node={n} />)}</div>)}
            </div>
          ) : stageNodes(stage).map((n) => <Row key={n.label} node={n} />)}
        </li>
      ))}
    </ol>
  );
}

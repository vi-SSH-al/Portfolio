import type { Flow as FlowData, FlowNode, NodeKind } from "@/content/profile";
import { stageNodes } from "@/lib/flow";

/** Colour carries one meaning: what kind of thing runs there. */
const kinds: Record<Exclude<NodeKind, "end">, string> = {
  model: "AI", data: "Data", guard: "Permission or trust check", platform: "Existing platform", step: "Regular code",
};
export const spoken = (kind: NodeKind) => (kind === "end" ? null : <span className="sr-only"> ({kinds[kind]})</span>);

/** A pipeline drawn as stages. */
export function Flow({ flow, label }: { flow: FlowData; label: string }) {
  return (
    <ol className="flow" aria-label={label}>
      {flow.map((stage, i) => (
        <li key={i} className="stage">
          {!Array.isArray(stage) && "oneOf" in stage && <p className="one-of">One of these</p>}
          {stageNodes(stage).map((n) => (
            <div key={n.label} className={`node node-${n.kind}`}>
              <span>{n.label}</span>
              {n.note && <small>{n.note}</small>}
              {spoken(n.kind)}
            </div>
          ))}
        </li>
      ))}
    </ol>
  );
}

const Row = ({ node: n }: { node: FlowNode }) => (
  <div className="step-row">
    <div className={`node node-${n.kind}`}><span>{n.label}</span>{n.note && <small>{n.note}</small>}{spoken(n.kind)}</div>
    <p>{n.detail}</p>
  </div>
);

/** The same pipeline read downwards, with a sentence about every step. */
export function Steps({ flow, label }: { flow: FlowData; label: string }) {
  return (
    <ol className="steps-list" aria-label={label}>
      {flow.map((stage, i) => (
        <li key={i}>
          {!Array.isArray(stage) && "boundary" in stage ? (
            <div className="boundary">
              <div className="boundary-head"><strong>{stage.boundary.label}</strong><p>{stage.boundary.detail}</p></div>
              {stage.lanes.map((lane) => <div key={lane[0].label} className="boundary-lane">{lane.map((n) => <Row key={n.label} node={n} />)}</div>)}
            </div>
          ) : stageNodes(stage).map((n) => <Row key={n.label} node={n} />)}
        </li>
      ))}
    </ol>
  );
}

/** Explains only the colours this diagram uses. */
export function FlowKey({ flow }: { flow: FlowData }) {
  const present = new Set(flow.flatMap(stageNodes).map((n) => n.kind));
  return (
    <ul className="flow-key" aria-label="Diagram colours">
      {(Object.keys(kinds) as (keyof typeof kinds)[]).filter((k) => present.has(k)).map((k) => <li key={k} className={`is-${k}`}>{kinds[k]}</li>)}
    </ul>
  );
}

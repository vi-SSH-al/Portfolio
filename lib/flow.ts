import type { FlowNode, Stage } from "../content/profile.ts";

/** Every node of a stage in reading order; a boundary comes before what it governs. */
export function stageNodes(stage: Stage): FlowNode[] {
  if (Array.isArray(stage)) return stage;
  return "oneOf" in stage ? stage.oneOf : [stage.boundary, ...stage.lanes.flat()];
}

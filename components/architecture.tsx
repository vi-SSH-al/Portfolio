import { Flow, FlowKey } from "@/components/flow";
import type { Flow as FlowData } from "@/content/profile";

export function Architecture({ flow, title }: { flow: FlowData; title: string }) {
  return (
    <details className="architecture">
      <summary>See the architecture</summary>
      <div>
        <Flow flow={flow} label={`Architecture: ${title}`} />
        <FlowKey flow={flow} />
      </div>
    </details>
  );
}

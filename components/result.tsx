import type { ReactNode } from "react";
import type { WorkItem } from "@/content/profile";

/**
 * The panel beside the work list: what came of it, how it works in one drawing, and what I owned.
 * The row says the same in words, so panels are hidden from screen readers.
 */
const Drawing = ({ steps, children }: { steps: string[]; children: ReactNode }) => (
  <div className="drawing">
    <svg viewBox="0 0 400 96">{children}</svg>
    <ol>{steps.map((s) => <li key={s}>{s}</li>)}</ol>
  </div>
);
const Scale = ({ bars }: { bars: { label: string; width: number; best?: boolean }[] }) => (
  <div className="scale">
    {bars.map((b) => <div key={b.label} className={b.best ? "best" : undefined}>{b.label}<i style={{ width: `${b.width}%` }} /></div>)}
  </div>
);
const Dots = ({ x, columns, rows, gap, r = 2.2, hot }: { x: number; columns: number; rows: number; gap: number; r?: number; hot?: boolean }) => (
  <>{Array.from({ length: columns * rows }, (_, i) => (
    <circle key={i} className={hot ? "hot" : "solid"} r={r} cx={x + ((i % columns) - (columns - 1) / 2) * gap} cy={48 + (Math.floor(i / columns) - (rows - 1) / 2) * gap} />
  ))}</>
);
const lanes = [16, 48, 80];

const drawings: Record<string, ReactNode> = {
  agents: (
    <Drawing steps={["One request", "Agents plan it", "Access checked", "Work is done"]}>
      {lanes.map((y) => <path key={y} d={`M58 48C95 48 105 ${y} 142 ${y}M158 ${y}C200 ${y} 205 48 242 48M258 48C295 48 305 ${y} 340 ${y}`} />)}
      <circle className="solid" cx="50" cy="48" r="8" />
      {lanes.map((y) => <g key={y}><circle className="hot" cx="150" cy={y} r="8" /><rect className="solid" x="341" y={y - 8} width="16" height="16" rx="3" /></g>)}
      <path className="hot-line" d="M250 4V92" /><circle className="ground hot-line" cx="250" cy="48" r="9" />
    </Drawing>
  ),
  // Drawn to scale: 100 is 60% more than 62.5.
  search: <Scale bars={[{ label: "Before", width: 62.5 }, { label: "With search that understands meaning", width: 100, best: true }]} />,
  matching: (
    <Drawing steps={["Whole community", "Shortlist", "Ranked by AI", "Referral"]}>
      <path d="M96 48H122M178 48H222M278 48H322" />
      <Dots x={50} columns={7} rows={8} gap={11} /><Dots x={150} columns={4} rows={5} gap={11} /><Dots x={250} columns={1} rows={3} gap={20} r={5} hot />
      <circle className="hot" cx="350" cy="48" r="10" /><circle className="hot-line" cx="350" cy="48" r="17" />
    </Drawing>
  ),
  conversations: (
    <Drawing steps={["Google Meet", "Who said what", "Summary", "CRM"]}>
      <path d="M88 48H112M188 48H212M288 48H312" />
      {[10, 22, 36, 52, 30, 44, 20, 12].map((h, i) => <path key={i} className="hot-line" d={`M${22 + i * 8} ${48 - h / 2}V${48 + h / 2}`} />)}
      <path d="M122 28H164M122 56H156" /><path className="hot-line" d="M136 42H178M144 70H178" />
      <rect x="224" y="16" width="52" height="64" rx="5" /><path className="hot-line" d="M234 32H258M234 45H266M234 58H252" />
      <rect x="322" y="20" width="56" height="56" rx="5" /><path d="M322 38H378M342 38V76" /><path className="hot-line" d="M350 50H370M350 63H364" />
    </Drawing>
  ),
  // Drawn to scale: 48 hours out of 14 days.
  agreements: <Scale bars={[{ label: "Before: about 2 weeks", width: 100 }, { label: "Now: under 48 hours", width: 14.3, best: true }]} />,
  analytics: (
    <Drawing steps={["Community data", "AI insight", "Dashboard"]}>
      {lanes.map((y) => <g key={y}><path d={`M75 ${y}C125 ${y} 140 48 184 48`} /><circle className="solid" cx="67" cy={y} r="8" /></g>)}
      <path d="M216 48H292" /><circle className="hot" cx="200" cy="48" r="14" />
      <rect x="294" y="12" width="78" height="72" rx="6" /><path d="M294 28H372M306 70H358" /><path className="hot-line" d="M306 42H350M306 53H340" />
    </Drawing>
  ),
};

export function Result({ item }: { item: WorkItem }) {
  const { big, means, owned } = item.impact;
  return (
    <div className="result">
      <div>
        <p className={big.length < 5 ? "result-big figure" : "result-big"}>{big}</p>
        <p className="result-means">{means}</p>
      </div>
      {drawings[item.id]}
      <p className="result-owned"><b>What I owned</b>{owned}</p>
    </div>
  );
}

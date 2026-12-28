import type { Skill } from "@/content/profile";

/** One row per area. What Vishal is only familiar with has its own row at the end. */
export function SkillList({ groups }: { groups: { group: string; items: Skill[] }[] }) {
  const familiar = groups.flatMap((g) => g.items.filter((s) => s.used === "also"));
  const rows = [...groups.map((g) => ({ ...g, items: g.items.filter((s) => s.used !== "also") })), { group: "Familiar with", items: familiar }];
  return (
    <dl className="skills">
      {rows.map(({ group, items }) => (
        <div key={group}><dt>{group}</dt><dd>{items.map((s) => s.name).join(", ")}</dd></div>
      ))}
    </dl>
  );
}

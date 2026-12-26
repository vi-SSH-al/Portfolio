"use client";

import { useState } from "react";
import type { Skill } from "@/content/profile";

const meaning = { work: "Used at work", project: "Used in projects", also: "Also familiar with" } as const;

export function SkillList({ groups }: { groups: { group: string; items: Skill[] }[] }) {
  const [picked, setPicked] = useState<Skill | null>(null);
  return (
    <div className="skills">
      <div className="skills-key">
        <ul aria-label="What the styles mean">
          {(["work", "project", "also"] as const).map((k) => <li key={k} className={`key key-${k}`}>{meaning[k]}</li>)}
        </ul>
        <p>Select a skill to see where I used it.</p>
      </div>
      <dl>
        {groups.map((g) => (
          <div key={g.group} className="skill-group">
            <dt>{g.group}</dt>
            <dd>
              {g.items.filter((s) => s.where).map((s) => (
                <button key={s.name} type="button" className={`skill skill-${s.used}`} aria-pressed={picked?.name === s.name}
                  onClick={() => setPicked(picked?.name === s.name ? null : s)}>
                  {s.name}<span className="sr-only">, {meaning[s.used].toLowerCase()}</span>
                </button>
              ))}
              <span className="skill-also"><span className="sr-only">Also familiar with: </span>{g.items.filter((s) => !s.where).map((s) => s.name).join(", ")}</span>
              <p className="skill-where" role="status">{picked && g.items.includes(picked) && <><strong>{picked.name}:</strong> {picked.where}</>}</p>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

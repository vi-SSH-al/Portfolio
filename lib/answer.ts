/** Parses the small markdown subset the assistant may use. Never produces HTML. */

export type Inline =
  | { type: "text"; text: string }
  | { type: "bold"; text: string }
  | { type: "link"; text: string; href: string }
  | { type: "cite"; id: string };
export type Block = { type: "p"; content: Inline[] } | { type: "ul"; items: Inline[][] };

const INLINE =
  /\*\*(.+?)\*\*|\[src:\s*([a-z0-9-]+(?:\s*,\s*(?:src:)?\s*[a-z0-9-]+)*)\s*\]|(https:\/\/[^\s)\]]*[^\s)\].,;:])|([\w.+-]+@[\w-]+\.[\w.-]*\w)/g;

function inline(s: string, known: (id: string) => boolean): Inline[] {
  const out: Inline[] = [];
  let at = 0;
  const text = (t: string) => t && out.push({ type: "text", text: t });
  for (const m of s.matchAll(INLINE)) {
    const before = s.slice(at, m.index);
    text(m[2] ? before.trimEnd() : before);
    if (m[1]) out.push({ type: "bold", text: m[1] });
    else if (m[2]) {
      for (const id of m[2].split(",").map((x) => x.replace("src:", "").trim())) if (known(id)) out.push({ type: "cite", id });
    } else if (m[3]) out.push({ type: "link", text: m[3], href: m[3] });
    else out.push({ type: "link", text: m[4], href: `mailto:${m[4]}` });
    at = m.index + m[0].length;
  }
  text(s.slice(at));
  return out;
}

export function parseAnswer(source: string, known: (id: string) => boolean): Block[] {
  // While streaming, hide a citation tag that has only partly arrived.
  const s = source.replace(/\[(?:s(?:r(?:c(?::[^\]\n]*)?)?)?)?$/, "");
  const blocks: Block[] = [];
  let list: Inline[][] | null = null;
  for (const line of s.split("\n").map((l) => l.trim())) {
    const bullet = line.match(/^(?:[-*•]|\d+[.)])\s+(.*)$/);
    if (bullet) {
      if (!list) blocks.push({ type: "ul", items: (list = []) });
      list.push(inline(bullet[1], known));
    } else {
      list = null;
      if (line) blocks.push({ type: "p", content: inline(line.replace(/^#+\s*/, ""), known) });
    }
  }
  return blocks;
}

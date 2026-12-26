import { ImageResponse } from "next/og";
import { person } from "@/content/profile";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = `${person.name}. ${person.title}`;

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#12382f", color: "#f6f4ee", padding: 72 }}>
        <div style={{ fontSize: 34 }}>Portfolio</div>
        <div style={{ fontSize: 88, lineHeight: 1.05, letterSpacing: -3, maxWidth: 980 }}>{person.name}</div>
        <div style={{ fontSize: 40 }}>{person.headline}</div>
      </div>
    ),
    size,
  );
}

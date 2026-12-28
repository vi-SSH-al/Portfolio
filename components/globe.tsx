"use client";

import { useEffect, useRef } from "react";

const COUNT = 3000;
const GOLDEN = Math.PI * (3 - Math.sqrt(5));

/** A slowly turning globe of dots behind the whole first screen. Decorative only. */
export function Globe() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = canvas.current!;
    const ctx = el.getContext("2d")!;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0, height = 0, ratio = 1, frame = 0, last = performance.now(), onScreen = true;

    const px = new Float32Array(COUNT), py = new Float32Array(COUNT), pace = new Float32Array(COUNT);
    const resize = () => {
      width = el.clientWidth;
      height = el.clientHeight;
      ratio = Math.min(devicePixelRatio || 1, 2);
      el.width = width * ratio;
      el.height = height * ratio;
    };
    resize();
    for (let i = 0; i < COUNT; i++) {
      px[i] = Math.random() * width;
      py[i] = Math.random() * height;
      pace[i] = 2.5 + Math.random() * 3;
    }

    const mouse = { x: -999, y: -999 };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = el.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
    };

    const draw = (now: number) => {
      frame = requestAnimationFrame(draw);
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (!onScreen) return;
      const calm = still.matches;
      const spin = calm ? 0 : now / 9000;
      // Larger than the screen, so its curve frames the words. On phones it sits top right, beside the photo.
      const phone = width < 760;
      const radius = phone ? width * 0.85 : Math.max(width * 0.47, height * 0.8);
      const midX = width * (phone ? 0.75 : 0.52), midY = phone ? width * 0.62 : height * 0.66;
      const dot = phone ? 1.2 : 1.55;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < COUNT; i++) {
        const y0 = 1 - (2 * (i + 0.5)) / COUNT;
        const r0 = Math.sqrt(1 - y0 * y0);
        const a = i * GOLDEN + spin;
        const z0 = Math.sin(a) * r0;
        const z = y0 * 0.34 + z0 * 0.94;
        let x = midX + Math.cos(a) * r0 * radius;
        let y = midY + (y0 * 0.94 - z0 * 0.34) * radius;
        const dx = px[i] - mouse.x, dy = py[i] - mouse.y;
        const d = Math.hypot(dx, dy) || 1;
        if (d < 110 && !calm) {
          x += (dx / d) * (110 - d) * 0.8;
          y += (dy / d) * (110 - d) * 0.8;
        }
        const k = calm ? 1 : 1 - Math.exp(-pace[i] * dt);
        px[i] += (x - px[i]) * k;
        py[i] += (y - py[i]) * k;
        ctx.globalAlpha = z > 0 ? 0.35 + z * 0.65 : 0.14;
        ctx.fillStyle = z > 0.45 ? "#ffe2b8" : "#ffffff";
        ctx.beginPath();
        ctx.arc(px[i], py[i], dot + z * 0.65, 0, Math.PI * 2);
        ctx.fill();
      }
    };
    frame = requestAnimationFrame(draw);

    const seen = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; });
    seen.observe(el);
    addEventListener("resize", resize);
    addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      seen.disconnect();
      removeEventListener("resize", resize);
      removeEventListener("pointermove", onMove);
    };
  }, []);

  return <canvas ref={canvas} className="globe" aria-hidden="true" />;
}

import { useMemo } from "react";
import "./Snow.css";

// Three depth layers of flakes (far, mid, near) drifting down with a gentle sway, plus snow banks at the bottom.
// Pure CSS animation: no JS per frame, so it stays smooth on old phones and the projector laptop.
export default function Snow({ flakes = 60, drifts = true }: { flakes?: number; drifts?: boolean }) {
  const list = useMemo(
    () =>
      Array.from({ length: flakes }, (_, i) => {
        const layer = i % 3;
        return {
          left: `${(i * 37.7) % 100}%`,
          size: [3, 5, 8][layer],
          opacity: [0.45, 0.75, 0.95][layer],
          duration: [16, 11, 7][layer] + (i % 5),
          sway: (i % 2 ? 1 : -1) * (10 + (i % 4) * 8),
          delay: -((i * 1.37) % 18),
        };
      }),
    [flakes],
  );

  return (
    <div className="snow" aria-hidden="true">
      {list.map((f, i) => (
        <span
          key={i}
          className="snow-flake"
          style={
            {
              left: f.left,
              width: f.size,
              height: f.size,
              opacity: `calc(${f.opacity} + var(--flake-boost, 0))`,
              animationDuration: `${f.duration}s`,
              animationDelay: `${f.delay}s`,
              "--sway": `${f.sway}px`,
            } as React.CSSProperties
          }
        />
      ))}
      {drifts && (
        <svg className="snow-drifts" viewBox="0 0 1440 120" preserveAspectRatio="none">
          <path
            d="M0 70Q120 30 260 58Q400 82 520 46Q660 18 800 54Q940 84 1080 42Q1220 14 1340 50Q1400 64 1440 52L1440 120L0 120Z"
            fill="var(--drift-back)"
          />
          <path d="M0 92Q160 62 330 86Q500 106 680 78Q860 54 1040 84Q1220 108 1440 80L1440 120L0 120Z" fill="var(--drift-front)" />
        </svg>
      )}
    </div>
  );
}

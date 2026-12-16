import { useId } from "react";
import { endpoints } from "../../config/endpoints";
import type { Icon, Ornament as OrnamentData, Shape } from "../../config/ornament";
import "./Ornament.css";

// Shapes are drawn in a 100×112 box; the gold cap sits on top (y 0–16).
const BODY: Record<Shape, string> = {
  ball: "M50 16a44 44 0 1 0 0.01 0Z",
  drop: "M50 16C76 16 94 40 94 64c0 26-20 46-44 46S6 90 6 64C6 40 24 16 50 16Z",
  gift: "M14 22h72a8 8 0 0 1 8 8v72a8 8 0 0 1-8 8H14a8 8 0 0 1-8-8V30a8 8 0 0 1 8-8Z",
  star: "M50 14l11 30h31l-25 19 9 31-26-18-26 18 9-31L8 44h31Z",
};
const CENTER: Record<Shape, number> = { ball: 60, drop: 64, gift: 66, star: 58 };

const STICKER: Record<Exclude<Icon, "none">, string> = {
  star: "M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.4 9.3l6-.7z",
  heart: "M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z",
  snow: "M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9M9.5 4.5L12 7l2.5-2.5M9.5 19.5L12 17l2.5 2.5",
  bell: "M6 17h12l-1.5-2.5V10a4.5 4.5 0 00-9 0v4.5zM10.5 19.5a1.6 1.6 0 003 0",
};

// Light ornament colours get navy stickers/ribbons so they stay visible.
const PALE = new Set(["#FBB61B", "#FFE120", "#8CE7FF", "#F2F7FC"]);

type Props = Pick<OrnamentData, "shape" | "color" | "icon"> & {
  /** When set, the ornament shows this hand drawing (or a local preview URL) inside a ball. */
  drawingSrc?: string | null;
  size?: number | string;
  title?: string;
};

export const drawingSrcOf = (o: Pick<OrnamentData, "id" | "hasDrawing">) => (o.hasDrawing ? endpoints.drawing(o.id) : null);

// Pure presentation: an SVG ornament. No state, no API.
export default function Ornament({ shape, color, icon, drawingSrc, size = 64, title }: Props) {
  const id = useId().replace(/:/g, "");
  const ink = PALE.has(color.toUpperCase()) ? "#202946" : "#FFFFFF";
  const s = drawingSrc ? "ball" : shape;
  const sticker = !drawingSrc && icon !== "none" ? STICKER[icon] : null;
  const c = CENTER[s];

  return (
    <svg className="ornament" viewBox="0 0 100 112" width={size} height={size} role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      <defs>
        <radialGradient id={`shine-${id}`} cx="0.32" cy="0.3" r="0.55">
          <stop offset="0" stopColor="#fff" stopOpacity="0.55" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <clipPath id={`clip-${id}`}>
          <path d={BODY[s]} />
        </clipPath>
      </defs>
      <rect x="41" y="4" width="18" height="13" rx="2.5" fill="#C9973A" />
      <rect x="41" y="4" width="9" height="13" rx="2.5" fill="#E2B04A" />
      <path d={BODY[s]} fill={color} />
      {drawingSrc && <image href={drawingSrc} x="6" y="16" width="88" height="88" clipPath={`url(#clip-${id})`} preserveAspectRatio="xMidYMid slice" />}
      {s === "gift" && (
        <g fill={ink} opacity="0.45">
          <rect x="44" y="22" width="12" height="88" />
          <rect x="6" y="60" width="88" height="12" />
        </g>
      )}
      <g clipPath={`url(#clip-${id})`}>
        <path d={BODY[s]} fill="#000" opacity="0.14" transform="translate(7 9)" style={{ mixBlendMode: "multiply" }} />
      </g>
      <path d={BODY[s]} fill={`url(#shine-${id})`} />
      {sticker && (
        <path
          d={sticker}
          transform={`translate(${50 - (s === "star" ? 12 : 21)} ${c - (s === "star" ? 12 : 21)}) scale(${s === "star" ? 1 : 1.75})`}
          fill="none"
          stroke={ink}
          strokeWidth={s === "star" ? 2.4 : 2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
}

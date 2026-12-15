import { ICONS, type Ornament as OrnamentData } from "../../config/ornament";

const PATHS: Record<string, string> = {
  ball: "M50 22 a34 34 0 1 0 0.01 0 Z",
  star: "M50 14 L60 42 L90 42 L66 60 L75 90 L50 72 L25 90 L34 60 L10 42 L40 42 Z",
  heart: "M50 88 C20 66 8 48 18 32 C28 18 44 22 50 34 C56 22 72 18 82 32 C92 48 80 66 50 88 Z",
  bell: "M50 16 C30 16 26 36 26 52 C26 66 18 72 14 80 L86 80 L74 52 C74 36 70 16 50 16 Z M42 82 a8 8 0 0 0 16 0 Z",
};

type Props = Pick<OrnamentData, "shape" | "color" | "icon"> & { size?: number | string };

// Pure presentation: an SVG ornament. No state, no API.
export default function Ornament({ shape, color, icon, size = 64 }: Props) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden="true">
      <rect x="44" y="4" width="12" height="10" rx="2" fill="#b7950b" />
      <path d={PATHS[shape] ?? PATHS.ball} fill={color} stroke="rgba(0,0,0,.25)" strokeWidth="2" />
      <ellipse cx="38" cy="40" rx="8" ry="5" fill="rgba(255,255,255,.45)" transform="rotate(-30 38 40)" />
      {ICONS[icon] && (
        <text x="50" y="66" fontSize="30" textAnchor="middle">
          {ICONS[icon]}
        </text>
      )}
    </svg>
  );
}

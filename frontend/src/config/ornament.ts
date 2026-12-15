// Mirrors backend ornaments.model.ts. The backend validates; this only drives the picker UI.
export const SHAPES = ["ball", "star", "heart", "bell"] as const;
export const COLORS = ["#c0392b", "#1e8449", "#d4ac0d", "#2471a3", "#8e44ad", "#ecf0f1"] as const;
export const ICONS: Record<string, string> = {
  none: "",
  star: "⭐",
  gift: "🎁",
  snowflake: "❄️",
  reindeer: "🦌",
  cookie: "🍪",
  candy: "🍬",
};
export const LIMITS = { NAME: 40, DEPARTMENT: 40, MESSAGE: 200 } as const;

export interface Ornament {
  id: string;
  name: string;
  department: string | null;
  message: string;
  shape: (typeof SHAPES)[number];
  color: string;
  icon: string;
  createdAt: string;
}

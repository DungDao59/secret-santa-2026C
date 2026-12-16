// Mirrors backend ornaments.model.ts. The backend validates; this only drives the picker UI.
export const SHAPES = ["ball", "drop", "gift", "star"] as const;
export const COLORS = [
  { hex: "#4896AC", label: "NCT blue" },
  { hex: "#FBB61B", label: "NCT gold" },
  { hex: "#202946", label: "Navy" },
  { hex: "#8CE7FF", label: "Ice" },
  { hex: "#C8323C", label: "Red" },
  { hex: "#E86A9E", label: "Pink" },
  { hex: "#F2F7FC", label: "Snow" },
  { hex: "#7A5CC7", label: "Purple" },
] as const;
export const ICONS = ["none", "star", "heart", "snow", "bell"] as const;
export const DEPARTMENTS = ["Technology", "HR", "Marcom"] as const;
export const LIMITS = { NAME: 40, MESSAGE: 180 } as const;

export type Shape = (typeof SHAPES)[number];
export type Icon = (typeof ICONS)[number];

export interface Ornament {
  id: string;
  name: string;
  department: string | null;
  message: string;
  kind: "template" | "drawing";
  shape: Shape;
  color: string;
  icon: Icon;
  slot: number;
  hasDrawing: boolean;
  createdAt: string;
}

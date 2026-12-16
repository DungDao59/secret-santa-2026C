// "Lights on" = light palette, "lights off" = dark palette. Remembered per browser.
export type Theme = "light" | "dark";

const KEY = "nct-tree-2026:theme";
const listeners = new Set<() => void>();

function read(): Theme | null {
  try {
    const v = localStorage.getItem(KEY);
    return v === "light" || v === "dark" ? v : null;
  } catch {
    return null;
  }
}

let theme: Theme = read() ?? "light";

const apply = () => document.documentElement.setAttribute("data-theme", theme);

export const themeStore = {
  // Pages pick their own default (the projector starts with the lights off) unless the viewer chose already.
  init(fallback: Theme) {
    theme = read() ?? fallback;
    apply();
  },
  get: () => theme,
  set(next: Theme) {
    theme = next;
    try {
      localStorage.setItem(KEY, next);
    } catch {
      // private mode: keep it for this visit only
    }
    apply();
    listeners.forEach((fn) => fn());
  },
  subscribe(fn: () => void) {
    listeners.add(fn);
    return () => void listeners.delete(fn);
  },
};

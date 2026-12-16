import { useSyncExternalStore } from "react";
import { themeStore } from "../stores/theme.store";

export function useTheme() {
  const theme = useSyncExternalStore(themeStore.subscribe, themeStore.get);
  return { theme, lightsOn: theme === "light", toggle: () => themeStore.set(theme === "light" ? "dark" : "light") };
}

import { useSyncExternalStore } from "react";
import { mineStore } from "../stores/mine.store";

export const useMine = () => useSyncExternalStore(mineStore.subscribe, mineStore.get);

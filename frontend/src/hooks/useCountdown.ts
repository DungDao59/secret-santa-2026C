import { useEffect, useState } from "react";
import { EVENT } from "../config/event";

export interface Countdown {
  label: string;
  parts: { value: string; unit: string }[];
}

const pad = (n: number) => String(n).padStart(2, "0");

// Counts to check-in (16:00), then to the gift exchange (18:15), then celebrates.
export function countdownAt(now: number): Countdown {
  const target = now < EVENT.checkIn ? EVENT.checkIn : now < EVENT.giftExchange ? EVENT.giftExchange : null;
  if (target === null) return { label: "Merry Christmas, NCT!", parts: [] };
  let s = Math.max(0, Math.floor((target - now) / 1000));
  const d = Math.floor(s / 86400);
  s -= d * 86400;
  const h = Math.floor(s / 3600);
  s -= h * 3600;
  const m = Math.floor(s / 60);
  s -= m * 60;
  return {
    label: now < EVENT.checkIn ? "Secret Santa starts in" : "Gift exchange in",
    parts: [
      { value: pad(d), unit: "days" },
      { value: pad(h), unit: "hours" },
      { value: pad(m), unit: "mins" },
      { value: pad(s), unit: "secs" },
    ],
  };
}

export function useCountdown() {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  return countdownAt(now);
}

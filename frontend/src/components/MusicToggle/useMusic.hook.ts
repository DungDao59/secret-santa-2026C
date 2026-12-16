import { useCallback, useEffect, useRef, useState } from "react";
import { MUSIC } from "../../config/music";

const KEY = "nct-tree-2026:music";
type Status = "waiting" | "playing" | "off";

const readEnabled = () => {
  try {
    return localStorage.getItem(KEY) !== "off";
  } catch {
    return true;
  }
};
const saveEnabled = (on: boolean) => {
  try {
    localStorage.setItem(KEY, on ? "on" : "off");
  } catch {
    // private mode: remember for this visit only
  }
};

// Background music through Web Audio, so the loop point is sample-exact (an <audio loop> leaves a gap).
// Browsers only allow sound after a user gesture, so it starts on the first click or key press anywhere.
export function useMusic() {
  const [status, setStatus] = useState<Status>(readEnabled() ? "waiting" : "off");
  const ctx = useRef<AudioContext | null>(null);
  const gain = useRef<GainNode | null>(null);
  const started = useRef(false);

  const fadeTo = (value: number, seconds: number) => {
    const g = gain.current!.gain;
    const now = ctx.current!.currentTime;
    g.cancelScheduledValues(now);
    g.setValueAtTime(g.value, now);
    g.linearRampToValueAtTime(value, now + seconds);
  };

  const start = useCallback(async () => {
    if (started.current) return;
    started.current = true;
    try {
      const ac = new AudioContext();
      ctx.current = ac;
      gain.current = ac.createGain();
      gain.current.gain.value = 0;
      gain.current.connect(ac.destination);
      const data = await (await fetch(MUSIC.src)).arrayBuffer();
      const buffer = await ac.decodeAudioData(data);
      const source = ac.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      source.loopEnd = Math.min(buffer.duration, MUSIC.loopSeconds);
      source.connect(gain.current);
      source.start();
      fadeTo(MUSIC.volume, 3);
      setStatus("playing");
    } catch {
      // No audio device or blocked: stay silent, the page works the same.
      started.current = false;
      setStatus("off");
    }
  }, []);

  // First interaction anywhere (except on the music button itself, which handles its own click).
  useEffect(() => {
    if (status !== "waiting") return;
    const onGesture = (e: Event) => {
      if ((e.target as Element | null)?.closest?.("[data-music-toggle]")) return;
      void start();
    };
    window.addEventListener("pointerdown", onGesture);
    window.addEventListener("keydown", onGesture);
    return () => {
      window.removeEventListener("pointerdown", onGesture);
      window.removeEventListener("keydown", onGesture);
    };
  }, [status, start]);

  const toggle = useCallback(() => {
    if (status === "playing") {
      fadeTo(0, 0.8);
      setTimeout(() => void ctx.current?.suspend(), 850);
      saveEnabled(false);
      setStatus("off");
      return;
    }
    saveEnabled(true);
    if (!started.current) return void start();
    void ctx.current!.resume().then(() => fadeTo(MUSIC.volume, 1.5));
    setStatus("playing");
  }, [status, start]);

  useEffect(() => () => void ctx.current?.close(), []);

  return { status, toggle };
}

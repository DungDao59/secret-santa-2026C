import { useMusic } from "./useMusic.hook";
import "./MusicToggle.css";

const LABEL = { waiting: "Click anywhere for music", playing: "Music on", off: "Music off" } as const;

// Speaker button for the projector's background music.
export default function MusicToggle() {
  const { status, toggle } = useMusic();
  const on = status === "playing";
  return (
    <button type="button" className={`music-toggle is-${status}`} data-music-toggle onClick={toggle} aria-pressed={on}>
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 9v6h4l5 4V5L8 9z" />
        {on ? <path d="M16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12" /> : <path d="M17 9l5 6M22 9l-5 6" />}
      </svg>
      {LABEL[status]}
    </button>
  );
}

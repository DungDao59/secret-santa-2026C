import { useTheme } from "../../hooks/useTheme";
import "./ThemeToggle.css";

// Lights on = light palette, lights off = dark palette. `iconOnly` is the round phone button.
export default function ThemeToggle({ iconOnly = false }: { iconOnly?: boolean }) {
  const { lightsOn, toggle } = useTheme();
  const label = lightsOn ? "Turn the lights off" : "Turn the lights on";
  return (
    <button type="button" className={`theme-toggle${iconOnly ? " is-icon" : ""}`} onClick={toggle} aria-pressed={!lightsOn} aria-label={label} title={label}>
      {iconOnly ? (
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <path d="M9 18h6M10 21h4M12 3a6 6 0 00-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0012 3z" />
        </svg>
      ) : (
        <>
          <span className="theme-toggle-switch" aria-hidden="true">
            <span className="theme-toggle-knob" />
          </span>
          {lightsOn ? "Lights on" : "Lights off"}
        </>
      )}
    </button>
  );
}

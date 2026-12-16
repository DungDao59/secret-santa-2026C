import { useCountdown } from "../../hooks/useCountdown";
import "./Countdown.css";

// Live countdown to check-in, then to the gift exchange. `compact` is the phone strip.
export default function Countdown({ compact = false }: { compact?: boolean }) {
  const { label, parts } = useCountdown();
  return (
    <section className={`countdown${compact ? " is-compact" : ""}`} aria-label={label}>
      <p className="countdown-label">{label}</p>
      {parts.length > 0 && (
        <div className="countdown-parts" role="timer">
          {parts.map((p) => (
            <div className="countdown-part" key={p.unit}>
              <span className="countdown-value">{p.value}</span>
              <span className="countdown-unit">{p.unit}</span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

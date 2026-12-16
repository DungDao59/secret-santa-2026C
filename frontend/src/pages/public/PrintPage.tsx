import QrCode, { treeUrl } from "../../components/QrCode";
import { EVENT } from "../../config/event";
import "./PrintPage.css";

const STEPS = ["Scan the code with your phone camera", "Decorate or draw your ornament", "Write a 2026 memory or 2027 wish and hang it"];

// A4 poster for the check-in desk. Open /print and press Print (or Ctrl/Cmd+P).
export default function PrintPage() {
  return (
    <div className="print-shell">
      <button type="button" className="btn-cta print-button" onClick={() => window.print()}>
        Print this poster
      </button>
      <article className="poster">
        <img className="poster-logo" src="/nct-logo-light.png" alt="NCT" />
        <p className="poster-kicker">Secret Santa 2026</p>
        <h1>
          Hang your wish on the
          <br />
          NCT Christmas Tree
        </h1>
        <div className="poster-qr">
          <QrCode size="100%" />
        </div>
        <p className="poster-url">{treeUrl().replace(/^https?:\/\//, "").replace(/\/$/, "")}</p>
        <ol className="poster-steps">
          {STEPS.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
        <p className="poster-footer">
          {EVENT.date} · {EVENT.room} · Watch it appear on the big screen
        </p>
      </article>
    </div>
  );
}

import type { Ornament as OrnamentData } from "../../config/ornament";
import Ornament, { drawingSrcOf } from "../Ornament";
import "./OrnamentCard.css";

// The "inside" of an ornament: what someone sees after tapping it.
export default function OrnamentCard({ ornament, onClose, size = 104 }: { ornament: OrnamentData; onClose?: () => void; size?: number }) {
  return (
    <article className="card">
      <Ornament shape={ornament.shape} color={ornament.color} icon={ornament.icon} drawingSrc={drawingSrcOf(ornament)} size={size} />
      <blockquote className="card-message">“{ornament.message}”</blockquote>
      <p className="card-from">
        <strong>{ornament.name}</strong>
        {ornament.department && <span> · {ornament.department}</span>}
      </p>
      {onClose && (
        <button type="button" className="btn-secondary card-back" onClick={onClose}>
          Back to the tree
        </button>
      )}
    </article>
  );
}

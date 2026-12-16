import type { Ornament as OrnamentData } from "../../config/ornament";
import { LIGHTS, SLOTS, pct } from "../../config/tree";
import Ornament, { drawingSrcOf } from "../Ornament";
import "./Tree.css";

type Props = {
  ornaments: OrnamentData[];
  onSelect?: (o: OrnamentData) => void;
  /** Ornament to ring with a glow (the projector's "now reading"). */
  highlightId?: string | null;
  /** Ornaments that just arrived fly onto the tree. */
  newIds?: ReadonlySet<string>;
};

const LIGHT_COLORS = ["#FFE120", "#FFF6D0", "#8CE7FF"];

// The shared NCT tree: drawn art + fairy lights + one ornament per fixed slot. Scales with its container's width.
export default function Tree({ ornaments, onSelect, highlightId, newIds }: Props) {
  return (
    <section className="tree" aria-label={`NCT Christmas tree with ${ornaments.length} ornaments`}>
      <div className="tree-glow" aria-hidden="true" />
      <div className="tree-art" aria-hidden="true" />
      <div aria-hidden="true">
        {LIGHTS.map((p, i) => (
          <span
            key={i}
            className="tree-light"
            style={{ ...pct(p), background: LIGHT_COLORS[i % 3], color: LIGHT_COLORS[i % 3], animationDelay: `${(i % 6) * 0.3}s` }}
          />
        ))}
      </div>
      <span className="tree-star logo" role="img" aria-label="NCT" />

      <ul className="tree-ornaments">
        {ornaments.map((o, i) => (
          <li
            key={o.id}
            className={`tree-ornament${o.id === highlightId ? " is-highlight" : ""}${newIds?.has(o.id) ? " is-new" : ""}`}
            style={{ ...pct(SLOTS[o.slot % SLOTS.length]), animationDelay: `${(i % 5) * 0.6}s` }}
          >
            <button type="button" onClick={() => onSelect?.(o)} disabled={!onSelect} aria-label={`Read ${o.name}'s ornament`}>
              <Ornament shape={o.shape} color={o.color} icon={o.icon} drawingSrc={drawingSrcOf(o)} size="100%" />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

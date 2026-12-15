import type { Ornament as OrnamentData } from "../../config/ornament";
import Ornament from "../Ornament";
import { placement, useTree } from "./useTree.hook";
import "./Tree.css";

type Props = { added?: OrnamentData | null; onSelect: (o: OrnamentData) => void };

export default function Tree({ added, onSelect }: Props) {
  const { ornaments, error, live } = useTree(added);

  return (
    <section className="tree" aria-label="NCT Christmas tree">
      <svg className="tree-art" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <polygon points="50,6 18,44 82,44" fill="#1e6b3a" />
        <polygon points="50,22 12,68 88,68" fill="#1a5e33" />
        <polygon points="50,40 4,92 96,92" fill="#165229" />
        <rect x="45" y="92" width="10" height="8" fill="#6e4b2a" />
      </svg>
      <div className="tree-star" aria-hidden="true">
        ★<span>NCT</span>
      </div>

      {ornaments.map((o) => (
        <button
          key={o.id}
          className={`tree-ornament${added?.id === o.id ? " is-new" : ""}`}
          style={placement(o.id)}
          onClick={() => onSelect(o)}
          aria-label={`Read ${o.name}'s ornament`}
        >
          <Ornament shape={o.shape} color={o.color} icon={o.icon} size="100%" />
        </button>
      ))}

      <p className="tree-status" role="status">
        {error ?? `${ornaments.length} ornament${ornaments.length === 1 ? "" : "s"}${live ? "" : " · reconnecting…"}`}
      </p>
    </section>
  );
}

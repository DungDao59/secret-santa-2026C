import type { Ornament as OrnamentData } from "../../config/ornament";
import Ornament from "../Ornament";
import "./OrnamentCard.css";

export default function OrnamentCard({ ornament }: { ornament: OrnamentData }) {
  return (
    <article className="card">
      <Ornament shape={ornament.shape} color={ornament.color} icon={ornament.icon} size={120} />
      <blockquote>{ornament.message}</blockquote>
      <p className="card-from">
        — {ornament.name}
        {ornament.department && <span>, {ornament.department}</span>}
      </p>
    </article>
  );
}

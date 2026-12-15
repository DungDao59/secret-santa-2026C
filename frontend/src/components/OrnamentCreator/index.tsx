import { COLORS, ICONS, LIMITS, SHAPES, type Ornament as OrnamentData } from "../../config/ornament";
import Ornament from "../Ornament";
import { useOrnamentCreator } from "./useOrnamentCreator.hook";
import "./OrnamentCreator.css";

export default function OrnamentCreator({ onCreated }: { onCreated: (o: OrnamentData) => void }) {
  const { draft, set, errors, submitting, submit } = useOrnamentCreator(onCreated);

  return (
    <form className="creator" onSubmit={submit} noValidate>
      <h2>Make your ornament</h2>
      <div className="creator-preview">
        <Ornament shape={draft.shape} color={draft.color} icon={draft.icon} size={110} />
      </div>

      <fieldset>
        <legend>Shape</legend>
        {SHAPES.map((s) => (
          <button type="button" key={s} className="chip" aria-pressed={draft.shape === s} onClick={() => set("shape", s)} aria-label={s}>
            <Ornament shape={s} color={draft.color} icon="none" size={32} />
          </button>
        ))}
      </fieldset>

      <fieldset>
        <legend>Colour</legend>
        {COLORS.map((c) => (
          <button type="button" key={c} className="chip swatch" style={{ background: c }} aria-pressed={draft.color === c} onClick={() => set("color", c)} aria-label={`Colour ${c}`} />
        ))}
      </fieldset>

      <fieldset>
        <legend>Sticker</legend>
        {Object.entries(ICONS).map(([key, emoji]) => (
          <button type="button" key={key} className="chip" aria-pressed={draft.icon === key} onClick={() => set("icon", key)} aria-label={key}>
            {emoji || "—"}
          </button>
        ))}
      </fieldset>

      <label>
        Name
        <input value={draft.name} maxLength={LIMITS.NAME} onChange={(e) => set("name", e.target.value)} required autoComplete="name" />
        {errors.name && <small className="error">{errors.name}</small>}
      </label>

      <label>
        Department <span className="muted">(optional)</span>
        <input value={draft.department} maxLength={LIMITS.DEPARTMENT} onChange={(e) => set("department", e.target.value)} />
        {errors.department && <small className="error">{errors.department}</small>}
      </label>

      <label>
        Your 2026 memory or 2027 wish
        <textarea value={draft.message} maxLength={LIMITS.MESSAGE} rows={3} onChange={(e) => set("message", e.target.value)} required />
        <small className="muted">
          {draft.message.length}/{LIMITS.MESSAGE}
        </small>
        {errors.message && <small className="error">{errors.message}</small>}
      </label>

      {(errors.form || errors.shape || errors.color || errors.icon) && (
        <p className="error" role="alert">
          {errors.form ?? errors.shape ?? errors.color ?? errors.icon}
        </p>
      )}

      <button className="btn-primary" disabled={submitting}>
        {submitting ? "Hanging…" : "Hang it on the tree 🎄"}
      </button>
    </form>
  );
}

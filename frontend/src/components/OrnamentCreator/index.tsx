import { COLORS, DEPARTMENTS, ICONS, LIMITS, SHAPES, type Ornament as OrnamentData } from "../../config/ornament";
import Ornament from "../Ornament";
import { DrawingSurface, DrawingTools } from "./DrawingPad";
import { useOrnamentCreator } from "./useOrnamentCreator.hook";
import "./OrnamentCreator.css";

const LABEL: Record<string, string> = { ball: "Ball", drop: "Drop", gift: "Gift", star: "Star", none: "None", heart: "Heart", snow: "Snow", bell: "Bell" };

export default function OrnamentCreator({ onCreated }: { onCreated: (o: OrnamentData) => void }) {
  const { mode, setMode, draft, set, errors, submitting, submit, drawing } = useOrnamentCreator(onCreated);
  const isDraw = mode === "drawing";

  return (
    <form className="creator" onSubmit={submit} noValidate>
      <h2 className="creator-title">Make your ornament</h2>

      <div className="creator-preview">
        <span className="creator-hanger" aria-hidden="true" />
        {isDraw ? (
          <DrawingSurface drawing={drawing} background={draft.color} />
        ) : (
          <Ornament shape={draft.shape} color={draft.color} icon={draft.icon} size={150} title="Your ornament" />
        )}
      </div>
      {errors.drawing && <p className="error">{errors.drawing}</p>}

      <div className="creator-tabs" role="radiogroup" aria-label="How to make it">
        <button type="button" role="radio" aria-checked={!isDraw} onClick={() => setMode("template")}>
          Decorate
        </button>
        <button type="button" role="radio" aria-checked={isDraw} onClick={() => setMode("drawing")}>
          Draw it
        </button>
      </div>

      {isDraw ? (
        <DrawingTools drawing={drawing} />
      ) : (
        <>
          <fieldset className="creator-field">
            <legend>Shape</legend>
            <div className="creator-grid creator-grid-4">
              {SHAPES.map((s) => (
                <button type="button" key={s} className="chip-tile" aria-pressed={draft.shape === s} onClick={() => set("shape", s)}>
                  <Ornament shape={s} color={draft.color} icon="none" size={34} />
                  {LABEL[s]}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset className="creator-field">
            <legend>Sticker</legend>
            <div className="creator-grid creator-grid-5">
              {ICONS.map((i) => (
                <button type="button" key={i} className="chip-pill" aria-pressed={draft.icon === i} onClick={() => set("icon", i)}>
                  {LABEL[i]}
                </button>
              ))}
            </div>
          </fieldset>
        </>
      )}

      <fieldset className="creator-field">
        <legend>{isDraw ? "Ornament colour" : "Colour"}</legend>
        <div className="creator-swatches">
          {COLORS.map((c) => (
            <button
              type="button"
              key={c.hex}
              className="swatch"
              style={{ background: c.hex }}
              aria-pressed={draft.color === c.hex}
              aria-label={c.label}
              onClick={() => set("color", c.hex)}
            />
          ))}
        </div>
      </fieldset>

      <hr className="creator-rule" />

      <label className="creator-field">
        <span>Your name</span>
        <input
          value={draft.name}
          maxLength={LIMITS.NAME}
          onChange={(e) => set("name", e.target.value)}
          placeholder="e.g. Minh Anh"
          autoComplete="name"
          aria-invalid={!!errors.name}
          required
        />
        {errors.name && <small className="error">{errors.name}</small>}
      </label>

      <label className="creator-field">
        <span>
          Department <span className="muted">(optional)</span>
        </span>
        <select value={draft.department} onChange={(e) => set("department", e.target.value)}>
          <option value="">Choose your department</option>
          {DEPARTMENTS.map((d) => (
            <option key={d}>{d}</option>
          ))}
        </select>
        {errors.department && <small className="error">{errors.department}</small>}
      </label>

      <label className="creator-field">
        <span>A 2026 memory or a 2027 wish</span>
        <textarea
          value={draft.message}
          maxLength={LIMITS.MESSAGE}
          rows={4}
          onChange={(e) => set("message", e.target.value)}
          placeholder="Write something short and kind…"
          aria-invalid={!!errors.message}
          required
        />
        <small className="creator-count">
          {draft.message.length}/{LIMITS.MESSAGE}
        </small>
        {errors.message && <small className="error">{errors.message}</small>}
      </label>

      <p className="creator-note">One ornament per person. Everyone will see it, including on the big screen in Audi 2.1.4.</p>

      {errors.form && (
        <p className="error" role="alert">
          {errors.form}
        </p>
      )}

      <button className="btn-cta creator-submit" disabled={submitting}>
        {submitting ? "Hanging…" : "Hang it on the tree"}
      </button>
    </form>
  );
}

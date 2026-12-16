import type { DrawingCanvas } from "./useDrawingCanvas.hook";

const INKS = ["#FFFFFF", "#202946", "#FBB61B", "#4896AC", "#8CE7FF", "#C8323C", "#E86A9E", "#2F7A4A"];

// The circular canvas (drawn straight onto the ornament) is rendered by the preview; these are its tools.
export function DrawingTools({ drawing }: { drawing: DrawingCanvas }) {
  const { brush, setBrush } = drawing;
  return (
    <div className="creator-tools">
      <div className="creator-toolbar">
        <button type="button" className="chip-pill" aria-pressed={!brush.erase} onClick={() => setBrush({ ...brush, erase: false })}>
          Brush
        </button>
        <button type="button" className="chip-pill" aria-pressed={brush.erase} onClick={() => setBrush({ ...brush, erase: true })}>
          Eraser
        </button>
        <button type="button" className="chip-pill" onClick={drawing.undo} disabled={!drawing.canUndo}>
          Undo
        </button>
        <button type="button" className="chip-pill" onClick={drawing.redoLast} disabled={!drawing.canRedo}>
          Redo
        </button>
        <button type="button" className="chip-pill" onClick={drawing.clear} disabled={!drawing.canUndo}>
          Clear
        </button>
      </div>
      <fieldset className="creator-field">
        <legend>Ink</legend>
        <div className="creator-swatches">
          {INKS.map((c) => (
            <button
              type="button"
              key={c}
              className="swatch"
              style={{ background: c }}
              aria-pressed={!brush.erase && brush.color === c}
              aria-label={`Ink ${c}`}
              onClick={() => setBrush({ ...brush, color: c, erase: false })}
            />
          ))}
        </div>
      </fieldset>
      <label className="creator-field creator-range">
        <span>
          Brush size <span className="muted">{brush.size}px</span>
        </span>
        <input type="range" min={4} max={40} value={brush.size} onChange={(e) => setBrush({ ...brush, size: Number(e.target.value) })} />
      </label>
    </div>
  );
}

export function DrawingSurface({ drawing, background }: { drawing: DrawingCanvas; background: string }) {
  return (
    <div className="creator-canvas-wrap" style={{ background }}>
      <canvas
        ref={drawing.canvasRef}
        width={drawing.resolution}
        height={drawing.resolution}
        className="creator-canvas"
        aria-label="Drawing area: draw your ornament with your finger or mouse"
        {...drawing.handlers}
      />
      {drawing.isEmpty && <span className="creator-canvas-hint">Draw here</span>}
    </div>
  );
}

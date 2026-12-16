import { useCallback, useEffect, useRef, useState } from "react";

export interface Stroke {
  color: string;
  size: number;
  erase: boolean;
  points: [number, number][];
}

const RES = 512; // drawing resolution (square)
const EXPORT = 256; // stored PNG size

function paint(ctx: CanvasRenderingContext2D, strokes: Stroke[], scale = 1) {
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  for (const s of strokes) {
    ctx.globalCompositeOperation = s.erase ? "destination-out" : "source-over";
    ctx.strokeStyle = s.color;
    ctx.fillStyle = s.color;
    ctx.lineWidth = s.size * scale;
    const pts = s.points.map(([x, y]) => [x * scale, y * scale] as const);
    if (pts.length === 1) {
      ctx.beginPath();
      ctx.arc(pts[0][0], pts[0][1], (s.size * scale) / 2, 0, Math.PI * 2);
      ctx.fill();
      continue;
    }
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    // Smooth the line through the midpoints between samples.
    for (let i = 1; i < pts.length - 1; i++) {
      const [x, y] = pts[i];
      const [nx, ny] = pts[i + 1];
      ctx.quadraticCurveTo(x, y, (x + nx) / 2, (y + ny) / 2);
    }
    const last = pts[pts.length - 1];
    ctx.lineTo(last[0], last[1]);
    ctx.stroke();
  }
  ctx.globalCompositeOperation = "source-over";
}

// Vector strokes (so undo is cheap) painted onto a square canvas; exported as a small transparent PNG.
export function useDrawingCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [redo, setRedo] = useState<Stroke[]>([]);
  const [brush, setBrush] = useState({ color: "#FFFFFF", size: 14, erase: false });
  const current = useRef<Stroke | null>(null);

  const redraw = useCallback((list: Stroke[]) => {
    const ctx = canvasRef.current?.getContext("2d");
    if (ctx) paint(ctx, list);
  }, []);

  useEffect(() => redraw(strokes), [strokes, redraw]);

  const toCanvas = (e: React.PointerEvent<HTMLCanvasElement>): [number, number] => {
    const r = e.currentTarget.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * RES, ((e.clientY - r.top) / r.height) * RES];
  };

  const handlers = {
    onPointerDown(e: React.PointerEvent<HTMLCanvasElement>) {
      e.currentTarget.setPointerCapture(e.pointerId);
      current.current = { ...brush, points: [toCanvas(e)] };
      redraw([...strokes, current.current]);
    },
    onPointerMove(e: React.PointerEvent<HTMLCanvasElement>) {
      if (!current.current) return;
      current.current.points.push(toCanvas(e));
      redraw([...strokes, current.current]);
    },
    onPointerUp() {
      if (!current.current) return;
      const done = current.current;
      current.current = null;
      setStrokes((s) => [...s, done]);
      setRedo([]);
    },
  };
  const onPointerCancel = handlers.onPointerUp;

  return {
    canvasRef,
    resolution: RES,
    handlers: { ...handlers, onPointerCancel },
    brush,
    setBrush,
    isEmpty: !strokes.some((s) => !s.erase),
    canUndo: strokes.length > 0,
    canRedo: redo.length > 0,
    undo: () => {
      if (!strokes.length) return;
      setRedo((r) => [...r, strokes[strokes.length - 1]]);
      setStrokes((s) => s.slice(0, -1));
    },
    redoLast: () => {
      if (!redo.length) return;
      setStrokes((s) => [...s, redo[redo.length - 1]]);
      setRedo((r) => r.slice(0, -1));
    },
    clear: () => {
      setStrokes([]);
      setRedo([]);
    },
    toDataUrl: () => {
      const c = document.createElement("canvas");
      c.width = c.height = EXPORT;
      paint(c.getContext("2d")!, strokes, EXPORT / RES);
      return c.toDataURL("image/png");
    },
  };
}

export type DrawingCanvas = ReturnType<typeof useDrawingCanvas>;

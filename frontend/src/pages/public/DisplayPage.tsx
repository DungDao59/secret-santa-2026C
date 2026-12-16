import { useCallback, useEffect, useState } from "react";
import Countdown from "../../components/Countdown";
import Ornament, { drawingSrcOf } from "../../components/Ornament";
import QrCode from "../../components/QrCode";
import Snow from "../../components/Snow";
import ThemeToggle from "../../components/ThemeToggle";
import Toast from "../../components/Toast";
import Tree from "../../components/Tree";
import { EVENT } from "../../config/event";
import type { Ornament as OrnamentData } from "../../config/ornament";
import { useNewIds } from "../../hooks/useNewIds";
import { useOrnaments } from "../../hooks/useOrnaments";
import { useToast } from "../../hooks/useToast";
import "./DisplayPage.css";

const SPOTLIGHT_MS = 8000;

// The projector in Audi 2.1.4: nobody touches it, so it reads one wish at a time and celebrates new arrivals.
export default function DisplayPage() {
  const newIds = useNewIds();
  const toast = useToast(6000);
  const [spot, setSpot] = useState<string | null>(null);

  const onArrive = useCallback(
    (o: OrnamentData) => {
      newIds.mark(o.id);
      toast.show(`${o.name} just hung an ornament!`);
      setSpot(o.id);
    },
    [newIds.mark, toast.show],
  );
  const { ornaments } = useOrnaments(onArrive);

  // Step to the next ornament every few seconds (restarting the timer whenever the spotlight jumps).
  useEffect(() => {
    if (!ornaments.length) return;
    const t = setTimeout(() => {
      const i = ornaments.findIndex((o) => o.id === spot);
      setSpot(ornaments[(i + 1) % ornaments.length].id);
    }, SPOTLIGHT_MS);
    return () => clearTimeout(t);
  }, [spot, ornaments]);

  const current = ornaments.find((o) => o.id === spot) ?? ornaments[0] ?? null;
  const recent = ornaments.slice(-4).reverse();

  return (
    <div className="display">
      <Snow flakes={170} />
      <Toast message={toast.message} />

      <header className="display-header">
        <div className="display-brand">
          <span className="logo display-logo" role="img" aria-label="NCT" />
          <div>
            <h1>NCT Christmas Tree</h1>
            <p>
              Secret Santa 2026 · {EVENT.date} · {EVENT.room}
            </p>
          </div>
        </div>
        <ThemeToggle />
      </header>

      <aside className="display-feed">
        <p className="label-caps">Just hung · {ornaments.length}</p>
        {recent.length === 0 && (
          <p className="display-empty">
            Scan the code to hang the first ornament!
          </p>
        )}
        <ul>
          {recent.map((o) => (
            <li key={o.id}>
              <button type="button" className="display-feed-item" onClick={() => setSpot(o.id)} aria-label={`Read ${o.name}'s ornament`}>
                <Ornament shape={o.shape} color={o.color} icon={o.icon} drawingSrc={drawingSrcOf(o)} size={36} />
                <span className="display-feed-text">
                  <span className="display-feed-name">
                    {o.name}
                    {o.department && <span> · {o.department}</span>}
                  </span>
                  <span className="display-feed-msg">{o.message}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </aside>

      <main className="display-stage">
        <div className="display-tree">
          {/* Someone at the laptop can click an ornament to put it in "Now reading" (the 8 s timer restarts). */}
          <Tree
            ornaments={ornaments}
            onSelect={(o) => setSpot(o.id)}
            highlightId={current?.id}
            newIds={newIds.ids}
          />
        </div>
      </main>

      <div className="display-side">
        <Countdown />
        {current && (
          <section className="display-spot" aria-live="polite" key={current.id}>
            <p className="label-caps">Now reading</p>
            <div className="display-spot-who">
              <Ornament
                shape={current.shape}
                color={current.color}
                icon={current.icon}
                drawingSrc={drawingSrcOf(current)}
                size={60}
              />
              <p>
                <strong>{current.name}</strong>
                {current.department && <span>{current.department}</span>}
              </p>
            </div>
            <blockquote>“{current.message}”</blockquote>
            <div
              className="display-spot-bar"
              style={{ animationDuration: `${SPOTLIGHT_MS}ms` }}
            />
          </section>
        )}
        <div className="display-qr">
          <QrCode size="clamp(96px, 8.5vw, 150px)" />
          <div>
            <p className="display-qr-title">Scan to hang yours</p>
            <p>One ornament each. No sign-up.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

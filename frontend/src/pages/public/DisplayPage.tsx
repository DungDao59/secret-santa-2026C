import { useCallback, useEffect, useState } from "react";
import Countdown from "../../components/Countdown";
import Modal from "../../components/Modal";
import MusicToggle from "../../components/MusicToggle";
import Ornament, { drawingSrcOf } from "../../components/Ornament";
import OrnamentCard from "../../components/OrnamentCard";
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
// A wish opened by click closes itself, so the projector never gets stuck on one card.
const DETAIL_MS = 20000;

// The projector in Audi 2.1.4: nobody touches it, so it reads one wish at a time and celebrates new arrivals.
export default function DisplayPage() {
  const newIds = useNewIds();
  const toast = useToast(6000);
  const [spot, setSpot] = useState<string | null>(null);
  const [detailId, setDetailId] = useState<string | null>(null);

  const onArrive = useCallback(
    (o: OrnamentData) => {
      newIds.mark(o.id);
      toast.show(`${o.name} just hung an ornament!`);
      setSpot(o.id);
    },
    [newIds.mark, toast.show],
  );
  const { ornaments } = useOrnaments(onArrive);

  const detail = ornaments.find((o) => o.id === detailId) ?? null;
  const openDetail = (o: OrnamentData) => {
    setSpot(o.id);
    setDetailId(o.id);
  };
  const closeDetail = () => setDetailId(null);

  useEffect(() => {
    if (!detail) return;
    const t = setTimeout(() => setDetailId(null), DETAIL_MS);
    return () => clearTimeout(t);
  }, [detail]);

  // Step to the next ornament every few seconds (restarting the timer whenever the spotlight jumps).
  // Paused while a clicked wish is open.
  useEffect(() => {
    if (!ornaments.length || detail) return;
    const t = setTimeout(() => {
      const i = ornaments.findIndex((o) => o.id === spot);
      setSpot(ornaments[(i + 1) % ornaments.length].id);
    }, SPOTLIGHT_MS);
    return () => clearTimeout(t);
  }, [spot, ornaments, detail]);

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
        <div className="display-controls">
          <MusicToggle />
          <ThemeToggle />
        </div>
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
              <button type="button" className="display-feed-item" onClick={() => openDetail(o)} aria-label={`Read ${o.name}'s ornament`}>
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
        {recent.length > 0 && <p className="display-hint">Click any ornament to read it up close.</p>}
      </aside>

      <main className="display-stage">
        <div className="display-tree">
          {/* Someone at the laptop can click an ornament to read it up close. */}
          <Tree
            ornaments={ornaments}
            onSelect={openDetail}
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

      <Modal open={!!detail} onClose={closeDetail} label="Ornament message">
        {detail && (
          <div className="display-detail">
            <OrnamentCard ornament={detail} onClose={closeDetail} size={180} />
          </div>
        )}
      </Modal>
    </div>
  );
}

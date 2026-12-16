import { useCallback, useState } from "react";
import Countdown from "../../components/Countdown";
import Modal from "../../components/Modal";
import OrnamentCard from "../../components/OrnamentCard";
import OrnamentCreator from "../../components/OrnamentCreator";
import Snow from "../../components/Snow";
import ThemeToggle from "../../components/ThemeToggle";
import Toast from "../../components/Toast";
import Tree from "../../components/Tree";
import type { Ornament } from "../../config/ornament";
import { useMine } from "../../hooks/useMine";
import { useNewIds } from "../../hooks/useNewIds";
import { useOrnaments } from "../../hooks/useOrnaments";
import { useToast } from "../../hooks/useToast";
import "./TreePage.css";

// Members' phones: see the tree, tap to read, hang one ornament.
export default function TreePage() {
  const [creating, setCreating] = useState(false);
  const [selected, setSelected] = useState<Ornament | null>(null);
  const newIds = useNewIds();
  const toast = useToast();
  const mineId = useMine();

  const onArrive = useCallback((o: Ornament) => newIds.mark(o.id), [newIds.mark]);
  const { ornaments, add, loaded, error, live } = useOrnaments(onArrive);
  const mine = ornaments.find((o) => o.id === mineId) ?? null;

  function onCreated(o: Ornament) {
    setCreating(false);
    add(o);
    toast.show("Your ornament is on the tree!");
  }

  return (
    <div className="tree-page">
      <Snow flakes={90} drifts={false} />
      <Toast message={toast.message} />

      <header className="tree-page-header">
        <span className="logo tree-page-logo" role="img" aria-label="NCT" />
        <h1>NCT Christmas Tree</h1>
        <ThemeToggle iconOnly />
      </header>

      <div className="tree-page-countdown">
        <Countdown compact />
      </div>

      <main className="tree-page-stage">
        <div className="tree-page-tree">
          <Tree ornaments={ornaments} onSelect={setSelected} newIds={newIds.ids} highlightId={null} />
        </div>
        <div className="tree-page-bank" aria-hidden="true">
          <svg viewBox="0 0 1440 120" preserveAspectRatio="none">
            <path d="M0 70Q120 30 260 58Q400 82 520 46Q660 18 800 54Q940 84 1080 42Q1220 14 1340 50Q1400 64 1440 52L1440 120L0 120Z" fill="var(--drift-back)" />
            <path d="M0 92Q160 62 330 86Q500 106 680 78Q860 54 1040 84Q1220 108 1440 80L1440 120L0 120Z" fill="var(--drift-front)" />
          </svg>
        </div>
      </main>

      <footer className="tree-page-footer">
        <p className="tree-page-status" role="status">
          {error
            ? "Can't reach the tree right now. Retrying…"
            : !loaded
              ? "Loading the tree…"
              : ornaments.length === 0
                ? "The tree is waiting. Be the first to hang an ornament!"
                : `Tap an ornament to read it · ${ornaments.length} hung${live ? "" : " · reconnecting…"}`}
        </p>
        {mine ? (
          <button type="button" className="btn-cta tree-page-cta" onClick={() => setSelected(mine)}>
            See my ornament
          </button>
        ) : (
          <button type="button" className="btn-cta tree-page-cta" onClick={() => setCreating(true)}>
            <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
              <path d="M12 5v14M5 12h14" />
            </svg>
            Add your ornament
          </button>
        )}
      </footer>

      <Modal open={creating} onClose={() => setCreating(false)} label="Make your ornament" full>
        <OrnamentCreator onCreated={onCreated} />
      </Modal>
      <Modal open={!!selected} onClose={() => setSelected(null)} label="Ornament message">
        {selected && <OrnamentCard ornament={selected} onClose={() => setSelected(null)} />}
      </Modal>
    </div>
  );
}

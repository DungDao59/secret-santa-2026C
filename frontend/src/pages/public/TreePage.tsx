import { useState } from "react";
import Modal from "../../components/Modal";
import OrnamentCard from "../../components/OrnamentCard";
import OrnamentCreator from "../../components/OrnamentCreator";
import Tree from "../../components/Tree";
import type { Ornament } from "../../config/ornament";

export default function TreePage() {
  const [creating, setCreating] = useState(false);
  const [selected, setSelected] = useState<Ornament | null>(null);
  const [added, setAdded] = useState<Ornament | null>(null);

  return (
    <main className="page">
      <header className="page-header">
        <h1>
          NCT Christmas Tree <span>2026</span>
        </h1>
        <button className="btn-primary" onClick={() => setCreating(true)}>
          Add Your Ornament
        </button>
      </header>

      <Tree added={added} onSelect={setSelected} />

      <Modal open={creating} onClose={() => setCreating(false)} label="Create an ornament">
        <OrnamentCreator
          onCreated={(o) => {
            setCreating(false);
            setAdded(o);
          }}
        />
      </Modal>
      <Modal open={!!selected} onClose={() => setSelected(null)} label="Ornament message">
        {selected && <OrnamentCard ornament={selected} />}
      </Modal>
    </main>
  );
}

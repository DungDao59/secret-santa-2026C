import { useEffect, useRef, type ReactNode } from "react";
import "./Modal.css";

// Native <dialog>: focus trap, Esc-to-close and backdrop come from the platform.
export default function Modal({ open, onClose, label, children }: { open: boolean; onClose: () => void; label: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog ref={ref} className="modal" aria-label={label} onClose={onClose} onClick={(e) => e.target === ref.current && onClose()}>
      <button className="modal-close" onClick={onClose} aria-label="Close">
        ×
      </button>
      {open && children}
    </dialog>
  );
}

import { useEffect, useRef, type ReactNode } from "react";
import Icon from "./Icon";

export default function Modal({ title, titleId, onClose, children, closeDisabled = false }: {
  title: string; titleId: string; onClose: () => void; children: ReactNode; closeDisabled?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    const previous = document.activeElement;
    dialog?.showModal();
    dialog?.querySelector<HTMLElement>("[data-modal-initial-focus]")?.focus();
    return () => {
      dialog?.close();
      if (previous instanceof HTMLElement) previous.focus();
    };
  }, []);

  return (
    <dialog ref={ref} className="modal" aria-labelledby={titleId} onCancel={(event) => {
      event.preventDefault();
      if (!closeDisabled) onClose();
    }}>
      <div className="modal-content">
        <header className="modal-header">
          <h2 id={titleId}>{title}</h2>
          <button type="button" className="icon-button" aria-label="Đóng" onClick={onClose} disabled={closeDisabled}>
            <Icon name="close" />
          </button>
        </header>
        {children}
      </div>
    </dialog>
  );
}

import type { ReactNode } from "react";
import { messageFor } from "../../lib/api";
import Icon from "./Icon";

export function LoadError({ error, retry }: { error: unknown; retry?: () => void }) {
  return (
    <div className="feedback error" role="alert">
      <p>{messageFor(error)}</p>
      {retry && <button className="button secondary" type="button" onClick={retry}>Thử lại</button>}
    </div>
  );
}

export function Loading() {
  return (
    <div className="loading" role="status">
      <span className="spinner" aria-hidden="true" /> Đang tải…
    </div>
  );
}

export function EmptyState({ title, description, icon, children }: {
  title: string; description: string; icon: "bank" | "folder" | "users"; children?: ReactNode;
}) {
  return (
    <div className="empty-state">
      <span className="feature-icon"><Icon name={icon} size={26} /></span>
      <h2>{title}</h2>
      <p>{description}</p>
      {children}
    </div>
  );
}

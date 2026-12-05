"use client";

import { type ReactNode, useEffect } from "react";

export type OverlayProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  portalTarget?: HTMLElement | null;
};

export function Modal(props: OverlayProps) {
  const { open, onClose, title, description, children, footer } = props;

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="ap-overlay ap-modal-overlay">
      <section
        role="dialog"
        aria-modal="true"
        aria-label={title}
        aria-describedby={description ? "ap-modal-description" : undefined}
        className="ap-modal"
      >
        <header className="ap-modal__header">
          <h2 className="ap-modal__title">{title}</h2>
          <button
            type="button"
            className="ap-overlay__close"
            aria-label="Close dialog"
            onClick={onClose}
          >
            ×
          </button>
        </header>
        {description ? (
          <p id="ap-modal-description" className="ap-modal__description">
            {description}
          </p>
        ) : null}
        <div className="ap-modal__body">{children}</div>
        {footer ? <footer className="ap-modal__footer">{footer}</footer> : null}
      </section>
    </div>
  );
}

export function Drawer(props: OverlayProps) {
  const { open, onClose, title, description, children, footer } = props;

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="ap-overlay ap-drawer-overlay">
      <section
        role="dialog"
        aria-modal="true"
        aria-label={title}
        aria-describedby={description ? "ap-drawer-description" : undefined}
        className="ap-drawer"
      >
        <header className="ap-drawer__header">
          <h2 className="ap-drawer__title">{title}</h2>
          <button
            type="button"
            className="ap-overlay__close"
            aria-label="Close panel"
            onClick={onClose}
          >
            ×
          </button>
        </header>
        {description ? (
          <p id="ap-drawer-description" className="ap-drawer__description">
            {description}
          </p>
        ) : null}
        <div className="ap-drawer__body">{children}</div>
        {footer ? (
          <footer className="ap-drawer__footer">{footer}</footer>
        ) : null}
      </section>
    </div>
  );
}

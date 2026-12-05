"use client";

import { type ReactNode, useEffect, useRef } from "react";
import { createPortal } from "react-dom";

export type OverlayProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  portalTarget?: HTMLElement | null;
};

// Global stack of active overlay close handlers to ensure only the topmost overlay handles Escape
const activeOverlayStack: (() => void)[] = [];

function useOverlayEscape(open: boolean, onClose: () => void) {
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return;

    const handler = () => {
      onCloseRef.current();
    };

    activeOverlayStack.push(handler);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        const topHandler = activeOverlayStack[activeOverlayStack.length - 1];
        if (topHandler === handler) {
          event.stopPropagation();
          handler();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      const index = activeOverlayStack.lastIndexOf(handler);
      if (index !== -1) {
        activeOverlayStack.splice(index, 1);
      }
    };
  }, [open]);
}

export function Modal(props: OverlayProps) {
  const { open, onClose, title, description, children, footer, portalTarget } =
    props;

  useOverlayEscape(open, onClose);

  if (!open) return null;

  const content = (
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

  if (portalTarget) {
    return createPortal(content, portalTarget);
  }

  return content;
}

export function Drawer(props: OverlayProps) {
  const { open, onClose, title, description, children, footer, portalTarget } =
    props;

  useOverlayEscape(open, onClose);

  if (!open) return null;

  const content = (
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

  if (portalTarget) {
    return createPortal(content, portalTarget);
  }

  return content;
}

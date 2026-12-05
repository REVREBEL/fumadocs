"use client";

import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useRef,
} from "react";
import { createPortal } from "react-dom";

export type PlaygroundOverlayContextValue = {
  portalTarget?: HTMLElement | null;
  onClose?: () => void;
};

export const PlaygroundOverlayContext =
  createContext<PlaygroundOverlayContextValue>({});

export type OverlayProps = {
  open: boolean;
  onClose?: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  portalTarget?: HTMLElement | null;
};

// Global stack of active overlay close handlers to ensure only the topmost overlay handles Escape (LIFO)
const activeOverlayStack: { id: string; close: () => void }[] = [];

function useOverlayEscape(open: boolean, onClose: () => void) {
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const overlayIdRef = useRef<string>("");
  if (!overlayIdRef.current) {
    overlayIdRef.current = `overlay-${Math.random().toString(36).slice(2, 9)}`;
  }

  useEffect(() => {
    if (!open) return;

    const overlayId = overlayIdRef.current;
    const entry = {
      id: overlayId,
      close: () => onCloseRef.current(),
    };

    activeOverlayStack.push(entry);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        const top = activeOverlayStack[activeOverlayStack.length - 1];
        if (top && top.id === overlayId) {
          event.stopPropagation();
          event.preventDefault();
          top.close();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      const index = activeOverlayStack.findIndex(
        (item) => item.id === overlayId,
      );
      if (index !== -1) {
        activeOverlayStack.splice(index, 1);
      }
    };
  }, [open]);
}

function useOverlayFocusTrap(
  open: boolean,
  containerRef: React.RefObject<HTMLDivElement | null>,
) {
  const previousActiveElementRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;

    if (
      typeof document !== "undefined" &&
      document.activeElement instanceof HTMLElement
    ) {
      previousActiveElementRef.current = document.activeElement;
    }

    const container = containerRef.current;
    if (!container) return;

    const focusableSelector =
      'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"]):not([disabled])';

    const getFocusables = () =>
      Array.from(
        container.querySelectorAll<HTMLElement>(focusableSelector),
      ).filter(
        (el) =>
          el.offsetParent !== null ||
          el === document.activeElement ||
          el.tabIndex >= 0,
      );

    const focusables = getFocusables();
    if (focusables.length > 0) {
      focusables[0].focus();
    } else {
      container.focus();
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Tab") return;

      const elements = getFocusables();
      if (elements.length === 0) {
        event.preventDefault();
        return;
      }

      const first = elements[0];
      const last = elements[elements.length - 1];

      if (event.shiftKey) {
        if (
          document.activeElement === first ||
          document.activeElement === container
        ) {
          event.preventDefault();
          last.focus();
        }
      } else {
        if (document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    container.addEventListener("keydown", handleKeyDown);
    return () => {
      container.removeEventListener("keydown", handleKeyDown);
      if (
        previousActiveElementRef.current &&
        typeof previousActiveElementRef.current.focus === "function" &&
        document.contains(previousActiveElementRef.current)
      ) {
        previousActiveElementRef.current.focus();
      }
    };
  }, [open, containerRef]);
}

export function Modal(props: OverlayProps) {
  const context = useContext(PlaygroundOverlayContext);
  const { open, title, description, children, footer } = props;
  const onClose = props.onClose ?? context.onClose ?? (() => undefined);
  const portalTarget = props.portalTarget ?? context.portalTarget;
  const containerRef = useRef<HTMLDivElement>(null);

  useOverlayEscape(open, onClose);
  useOverlayFocusTrap(open, containerRef);

  if (!open) return null;

  const content = (
    <div
      className="ap-overlay ap-modal-overlay"
      ref={containerRef}
      tabIndex={-1}
    >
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
  const context = useContext(PlaygroundOverlayContext);
  const { open, title, description, children, footer } = props;
  const onClose = props.onClose ?? context.onClose ?? (() => undefined);
  const portalTarget = props.portalTarget ?? context.portalTarget;
  const containerRef = useRef<HTMLDivElement>(null);

  useOverlayEscape(open, onClose);
  useOverlayFocusTrap(open, containerRef);

  if (!open) return null;

  const content = (
    <div
      className="ap-overlay ap-drawer-overlay"
      ref={containerRef}
      tabIndex={-1}
    >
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

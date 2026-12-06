"use client";

import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useId,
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
  open?: boolean;
  isOpen?: boolean;
  onClose: () => void;
  onCancel?: () => void;
  onConfirm?: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  portalTarget?: HTMLElement | null;
  className?: string;
};

export type DrawerProps = OverlayProps & {
  side?: "left" | "right" | "top" | "bottom" | "mobile";
};

type ActiveOverlay = {
  id: string;
  getContainer: () => HTMLElement | null;
  close: () => void;
};

// Coordinated active overlay registry
const activeOverlays: ActiveOverlay[] = [];

if (typeof window !== "undefined") {
  // Single global Escape listener that coordinates frame and stack ownership
  window.addEventListener(
    "keydown",
    (event: KeyboardEvent) => {
      if (event.key !== "Escape" || activeOverlays.length === 0) return;

      const activeEl = document.activeElement;

      // 1. If focus is inside a specific open overlay, close that overlay
      for (let i = activeOverlays.length - 1; i >= 0; i--) {
        const overlay = activeOverlays[i];
        const container = overlay.getContainer();
        if (container && activeEl && container.contains(activeEl)) {
          event.stopPropagation();
          event.preventDefault();
          overlay.close();
          return;
        }
      }

      // 2. If focus is inside a specific demo frame, close topmost overlay in that frame
      if (activeEl) {
        const activeFrame = activeEl.closest("[data-fd-demo]");
        if (activeFrame) {
          for (let i = activeOverlays.length - 1; i >= 0; i--) {
            const overlay = activeOverlays[i];
            const container = overlay.getContainer();
            if (container && activeFrame.contains(container)) {
              event.stopPropagation();
              event.preventDefault();
              overlay.close();
              return;
            }
          }
        }
      }

      // 3. Otherwise close the topmost active overlay
      const top = activeOverlays[activeOverlays.length - 1];
      if (top) {
        event.stopPropagation();
        event.preventDefault();
        top.close();
      }
    },
    true, // capture phase to preempt competing handlers
  );
}

function useOverlayEscape(
  open: boolean,
  onClose: () => void,
  getContainer: () => HTMLElement | null,
) {
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const overlayIdRef = useRef<string>("");
  if (!overlayIdRef.current) {
    overlayIdRef.current = `overlay-${Math.random().toString(36).slice(2, 9)}`;
  }

  useEffect(() => {
    if (!open) return;

    const overlayId = overlayIdRef.current;
    const entry: ActiveOverlay = {
      id: overlayId,
      getContainer,
      close: () => onCloseRef.current(),
    };

    activeOverlays.push(entry);

    return () => {
      const index = activeOverlays.findIndex((item) => item.id === overlayId);
      if (index !== -1) {
        activeOverlays.splice(index, 1);
      }
    };
  }, [open, getContainer]);
}

function useOverlayFocusTrap(
  open: boolean,
  containerRef: React.RefObject<HTMLElement | null>,
) {
  const previousActiveElementRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const containerEl = containerRef.current;
    if (!containerEl) return;

    // Capture triggering element on initial open
    if (
      typeof document !== "undefined" &&
      document.activeElement instanceof HTMLElement &&
      !containerEl.contains(document.activeElement)
    ) {
      previousActiveElementRef.current = document.activeElement;
    }

    const focusableSelector =
      'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"]):not([disabled])';

    const getFocusables = () =>
      Array.from(
        containerEl.querySelectorAll<HTMLElement>(focusableSelector),
      ).filter((el) => {
        // Exclude elements inside nested open overlays
        const nestedOverlay = el.closest(".ap-overlay");
        return (
          nestedOverlay === containerEl &&
          (el.offsetParent !== null ||
            el === document.activeElement ||
            el.tabIndex >= 0)
        );
      });

    // Initial focus
    const focusables = getFocusables();
    if (focusables.length > 0) {
      focusables[0].focus();
    } else {
      containerEl.focus();
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Tab") return;

      // If activeElement is inside a nested overlay inside this container, let nested trap handle it
      const activeEl = document.activeElement;
      if (activeEl) {
        const closestOverlay = activeEl.closest(".ap-overlay");
        if (closestOverlay && closestOverlay !== containerEl) {
          return;
        }
      }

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
          document.activeElement === containerEl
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

    containerEl.addEventListener("keydown", handleKeyDown);
    return () => {
      containerEl.removeEventListener("keydown", handleKeyDown);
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
  const open = props.open ?? props.isOpen ?? false;
  const { title, description, children, footer, className = "" } = props;
  const onClose = context.onClose ?? props.onClose;
  const portalTarget = props.portalTarget ?? context.portalTarget;
  const containerRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const descId = useId();

  useOverlayEscape(open, onClose, () => containerRef.current);
  useOverlayFocusTrap(open, containerRef);

  if (!open) return null;

  const content = (
    <div
      className={`ap-overlay ap-modal-overlay ${className}`.trim()}
      ref={containerRef}
      tabIndex={-1}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        aria-label={typeof title === "string" ? title : undefined}
        aria-describedby={description ? descId : undefined}
        className="ap-modal"
      >
        <header className="ap-modal__header">
          <h2 id={titleId} className="ap-modal__title">
            {title}
          </h2>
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
          <p id={descId} className="ap-modal__description">
            {description}
          </p>
        ) : null}
        <div className="ap-modal__body">{children}</div>
        {footer ? (
          <footer className="ap-modal__footer">{footer}</footer>
        ) : (
          (props.onConfirm || props.onCancel) && (
            <footer className="ap-modal__footer flex justify-end gap-fd-2">
              {props.onCancel ? (
                <button
                  type="button"
                  className="ap-btn ap-btn--ghost ap-btn--sm"
                  onClick={props.onCancel}
                >
                  Cancel
                </button>
              ) : null}
              {props.onConfirm ? (
                <button
                  type="button"
                  className="ap-btn ap-btn--primary ap-btn--sm"
                  onClick={props.onConfirm}
                >
                  Confirm
                </button>
              ) : null}
            </footer>
          )
        )}
      </section>
    </div>
  );

  if (portalTarget) {
    return createPortal(content, portalTarget);
  }

  return content;
}

export function Drawer(props: DrawerProps) {
  const context = useContext(PlaygroundOverlayContext);
  const open = props.open ?? props.isOpen ?? false;
  const {
    title,
    description,
    children,
    footer,
    side = "right",
    className = "",
  } = props;
  const onClose = context.onClose ?? props.onClose;
  const portalTarget = props.portalTarget ?? context.portalTarget;
  const containerRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const descId = useId();

  useOverlayEscape(open, onClose, () => containerRef.current);
  useOverlayFocusTrap(open, containerRef);

  if (!open) return null;

  const content = (
    <div
      className={`ap-overlay ap-drawer-overlay ap-drawer-overlay--${side} ${className}`.trim()}
      ref={containerRef}
      tabIndex={-1}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        aria-label={typeof title === "string" ? title : undefined}
        aria-describedby={description ? descId : undefined}
        className={`ap-drawer ap-drawer--${side}`}
      >
        <header className="ap-drawer__header">
          <h2 id={titleId} className="ap-drawer__title">
            {title}
          </h2>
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
          <p id={descId} className="ap-drawer__description">
            {description}
          </p>
        ) : null}
        <div className="ap-drawer__body">{children}</div>
        {footer ? (
          <footer className="ap-drawer__footer">{footer}</footer>
        ) : (
          (props.onConfirm || props.onCancel) && (
            <footer className="ap-drawer__footer flex justify-end gap-fd-2">
              {props.onCancel ? (
                <button
                  type="button"
                  className="ap-btn ap-btn--ghost ap-btn--sm"
                  onClick={props.onCancel}
                >
                  Cancel
                </button>
              ) : null}
              {props.onConfirm ? (
                <button
                  type="button"
                  className="ap-btn ap-btn--primary ap-btn--sm"
                  onClick={props.onConfirm}
                >
                  Confirm
                </button>
              ) : null}
            </footer>
          )
        )}
      </section>
    </div>
  );

  if (portalTarget) {
    return createPortal(content, portalTarget);
  }

  return content;
}

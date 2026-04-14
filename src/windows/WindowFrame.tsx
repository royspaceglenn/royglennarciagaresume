import type { ReactNode } from "react";

type Props = {
  title: string;
  icon?: ReactNode;
  children: ReactNode;
  zIndex: number;
  maximized: boolean;
  defaultOffset: { x: number; y: number };
  onClose: () => void;
  onMinimize: () => void;
  onMaximize: () => void;
  onFocus: () => void;
};

export function WindowFrame({
  title,
  icon,
  children,
  zIndex,
  maximized,
  defaultOffset,
  onClose,
  onMinimize,
  onMaximize,
  onFocus,
}: Props) {
  return (
    <div
      className={`win-frame ${maximized ? "maximized" : ""}`}
      style={{
        zIndex,
        ...(maximized
          ? {}
          : {
              left: `min(calc(100vw - 40px - 320px), ${24 + defaultOffset.x}px)`,
              top: `min(calc(100vh - 120px - 400px), ${24 + defaultOffset.y}px)`,
            }),
      }}
      role="dialog"
      aria-label={title}
      onMouseDown={onFocus}
    >
      <header className="win-titlebar" onMouseDown={onFocus}>
        <div className="win-title-left">
          <span className="win-title-icon" aria-hidden>
            {icon}
          </span>
          <span className="win-title-text">{title}</span>
        </div>
        <div className="win-controls">
          <button type="button" className="win-btn win-min" aria-label="Minimize" onClick={onMinimize}>
            <span className="win-glyph">−</span>
          </button>
          <button type="button" className="win-btn win-max" aria-label="Maximize" onClick={onMaximize}>
            <span className="win-glyph">□</span>
          </button>
          <button type="button" className="win-btn win-close" aria-label="Close" onClick={onClose}>
            <span className="win-glyph">×</span>
          </button>
        </div>
      </header>
      <div className="win-body">{children}</div>
    </div>
  );
}

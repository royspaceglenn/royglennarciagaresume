import { useLayoutEffect, useRef } from "react";

export type CtxEntry =
  | { type: "label"; text: string }
  | { type: "item"; label: string; shortcut?: string; disabled?: boolean; danger?: boolean; onClick: () => void }
  | { type: "divider" };

type Props = {
  x: number;
  y: number;
  items: CtxEntry[];
  onClose: () => void;
};

export function ContextMenu({ x, y, items, onClose }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const pad = 8;
    const rect = el.getBoundingClientRect();
    let left = x;
    let top = y;
    if (left + rect.width > window.innerWidth - pad) left = window.innerWidth - rect.width - pad;
    if (top + rect.height > window.innerHeight - pad) top = window.innerHeight - rect.height - pad;
    if (left < pad) left = pad;
    if (top < pad) top = pad;
    el.style.left = `${left}px`;
    el.style.top = `${top}px`;
  }, [x, y, items]);

  return (
    <div
      ref={ref}
      className="ctx-menu"
      role="menu"
      onContextMenu={(e) => e.preventDefault()}
      style={{ position: "fixed", left: x, top: y, zIndex: 100000 }}
    >
      {items.map((it, i) => {
        if (it.type === "divider") {
          return <div key={`d-${i}`} className="ctx-divider" role="separator" />;
        }
        if (it.type === "label") {
          return (
            <div key={`l-${i}`} className="ctx-label" role="presentation">
              {it.text}
            </div>
          );
        }
        return (
          <button
            key={`i-${i}`}
            type="button"
            role="menuitem"
            className={`ctx-item ${it.danger ? "danger" : ""}`}
            disabled={it.disabled}
            onClick={() => {
              if (it.disabled) return;
              it.onClick();
              onClose();
            }}
          >
            <span className="ctx-item-label">{it.label}</span>
            {it.shortcut && <span className="ctx-item-shortcut">{it.shortcut}</span>}
          </button>
        );
      })}
    </div>
  );
}

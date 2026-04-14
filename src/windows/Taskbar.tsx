import type { MouseEvent } from "react";
import { IconEdge, IconFolder, IconNotepad, IconStart, IconThisPC } from "./winIcons";

export type TaskbarWindow = {
  id: string;
  title: string;
  minimized: boolean;
};

type Props = {
  startOpen: boolean;
  onToggleStart: () => void;
  windows: TaskbarWindow[];
  activeWindowId: string | null;
  onTaskClick: (id: string) => void;
  onPinExplorer: () => void;
  onPinEdge: () => void;
  onPinNotepad: () => void;
  onPinThisPc: () => void;
  clock: string;
  onContextMenu?: (e: MouseEvent) => void;
};

export function Taskbar({
  startOpen,
  onToggleStart,
  windows,
  activeWindowId,
  onTaskClick,
  onPinExplorer,
  onPinEdge,
  onPinNotepad,
  onPinThisPc,
  clock,
  onContextMenu,
}: Props) {
  return (
    <footer className="taskbar" onContextMenu={onContextMenu}>
      <div className="taskbar-left">
        <button
          type="button"
          className={`taskbar-start ${startOpen ? "active" : ""}`}
          aria-pressed={startOpen}
          aria-label="Start"
          onClick={onToggleStart}
        >
          <IconStart />
        </button>
        <button type="button" className="taskbar-search" aria-label="Search" disabled>
          <span className="taskbar-search-ico" />
          Search
        </button>
      </div>
      <div className="taskbar-pins">
        <button type="button" className="taskbar-pin" aria-label="File Explorer" onClick={onPinExplorer}>
          <IconFolder size={22} />
        </button>
        <button type="button" className="taskbar-pin" aria-label="Edge" onClick={onPinEdge}>
          <IconEdge size={22} />
        </button>
        <button type="button" className="taskbar-pin" aria-label="Notepad" onClick={onPinNotepad}>
          <IconNotepad size={22} />
        </button>
        <button type="button" className="taskbar-pin" aria-label="This PC" onClick={onPinThisPc}>
          <IconThisPC size={22} />
        </button>
      </div>
      <div className="taskbar-tasks">
        {windows.map((w) => (
          <button
            key={w.id}
            type="button"
            className={`taskbar-task ${activeWindowId === w.id && !w.minimized ? "active" : ""} ${w.minimized ? "minimized" : ""}`}
            title={w.title}
            onClick={() => onTaskClick(w.id)}
          >
            <span className="taskbar-task-dot" />
            <span className="taskbar-task-title">{w.title}</span>
          </button>
        ))}
      </div>
      <div className="taskbar-tray">
        <span className="tray-ico" title="Network" aria-hidden>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M5 12.55a11 11 0 0 1 14.08 0M8.53 16.11a6 6 0 0 1 6.95 0M12 20h.01" />
          </svg>
        </span>
        <span className="tray-ico" title="Volume" aria-hidden>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M11 5L6 9H2v6h4l5 4V5zm8.5 3.5a4.5 4.5 0 0 1 0 7M17 9a3 3 0 0 1 0 6" opacity="0.9" />
          </svg>
        </span>
        <time className="taskbar-clock">{clock}</time>
      </div>
    </footer>
  );
}

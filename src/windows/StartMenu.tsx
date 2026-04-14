import { IconEdge, IconFile, IconFolder, IconNotepad, IconThisPC } from "./winIcons";

type Props = {
  open: boolean;
  onClose: () => void;
  onOpenExplorer: () => void;
  onOpenResume: () => void;
  onOpenThisPc: () => void;
  onOpenNotepad: () => void;
  onOpenEdge: () => void;
  onSignOut: () => void;
  isAdmin: boolean;
};

export function StartMenu({
  open,
  onClose,
  onOpenExplorer,
  onOpenResume,
  onOpenThisPc,
  onOpenNotepad,
  onOpenEdge,
  onSignOut,
  isAdmin,
}: Props) {
  if (!open) return null;

  return (
    <>
      <button type="button" className="start-scrim" aria-label="Close Start" onClick={onClose} />
      <div className="start-panel" role="dialog" aria-label="Start">
        <div className="start-search">
          <input type="search" placeholder="Search your resume files (demo)" readOnly className="start-search-input" />
        </div>
        <div className="start-pinned-label">Pinned</div>
        <div className="start-tiles">
          <button type="button" className="start-tile" onClick={() => { onOpenExplorer(); onClose(); }}>
            <span className="start-tile-ico">
              <IconFolder size={36} />
            </span>
            <span>Files &amp; projects</span>
          </button>
          <button type="button" className="start-tile" onClick={() => { onOpenResume(); onClose(); }}>
            <span className="start-tile-ico">
              <IconFile size={36} />
            </span>
            <span>My Resume.pdf</span>
          </button>
          <button type="button" className="start-tile" onClick={() => { onOpenThisPc(); onClose(); }}>
            <span className="start-tile-ico">
              <IconThisPC size={36} />
            </span>
            <span>Behance (This PC)</span>
          </button>
          <button type="button" className="start-tile" onClick={() => { onOpenNotepad(); onClose(); }}>
            <span className="start-tile-ico">
              <IconNotepad size={36} />
            </span>
            <span>Notepad</span>
          </button>
          <button type="button" className="start-tile" onClick={() => { onOpenEdge(); onClose(); }}>
            <span className="start-tile-ico">
              <IconEdge size={36} />
            </span>
            <span>Edge</span>
          </button>
        </div>
        <div className="start-footer">
          <div className="start-session muted small">
            {isAdmin ? "Resume edit mode" : "Resume preview"}
          </div>
          <button
            type="button"
            className="start-signout"
            onClick={() => {
              onSignOut();
              onClose();
            }}
          >
            Sign out
          </button>
        </div>
      </div>
    </>
  );
}

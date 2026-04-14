import { useCallback, useEffect, useRef, useState } from "react";
import { loadDocument, saveDocument } from "../lib/uploadsDb";

type Props = {
  docId: string;
  fileName: string;
  defaultContent: string;
  readOnly: boolean;
  onClose: () => void;
};

export function NotepadEditor({ docId, fileName, defaultContent, readOnly, onClose }: Props) {
  const [text, setText] = useState(defaultContent);
  const [savedSnapshot, setSavedSnapshot] = useState(defaultContent);
  const [status, setStatus] = useState("Ready");
  const taRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    let cancelled = false;
    void loadDocument(docId).then((stored) => {
      if (cancelled) return;
      const initial = stored ?? defaultContent;
      setText(initial);
      setSavedSnapshot(initial);
    });
    return () => {
      cancelled = true;
    };
  }, [docId, defaultContent]);

  const dirty = text !== savedSnapshot;

  const save = useCallback(async () => {
    if (readOnly) return;
    try {
      await saveDocument(docId, text);
      setSavedSnapshot(text);
      setStatus("Saved");
      setTimeout(() => setStatus("Ready"), 1500);
    } catch {
      setStatus("Save failed");
    }
  }, [docId, text, readOnly]);

  useEffect(() => {
    if (readOnly) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "s") {
        e.preventDefault();
        void save();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [readOnly, save]);

  return (
    <div className="notepad-app">
      <div className="notepad-menubar" role="menubar">
        <div className="notepad-menu">
          <button type="button" className="notepad-menu-top">
            File
          </button>
          <div className="notepad-menu-drop">
            <button
              type="button"
              className="notepad-menu-item"
              disabled={readOnly}
              onClick={() => void save()}
            >
              Save <span className="notepad-sc">Ctrl+S</span>
            </button>
            <button type="button" className="notepad-menu-item" onClick={onClose}>
              Exit
            </button>
          </div>
        </div>
        <div className="notepad-menu">
          <button type="button" className="notepad-menu-top">
            Edit
          </button>
          <div className="notepad-menu-drop">
            <button
              type="button"
              className="notepad-menu-item"
              onClick={() => {
                taRef.current?.focus();
                taRef.current?.select();
              }}
            >
              Select all <span className="notepad-sc">Ctrl+A</span>
            </button>
          </div>
        </div>
        <div className="notepad-menu">
          <button type="button" className="notepad-menu-top" disabled>
            View
          </button>
        </div>
        <div className="notepad-menu">
          <button type="button" className="notepad-menu-top" disabled>
            Help
          </button>
        </div>
      </div>
      <div className="notepad-toolbar">
        <button type="button" className="notepad-tb-btn" disabled={readOnly || !dirty} onClick={() => void save()}>
          Save
        </button>
        <span className={`notepad-status ${dirty ? "dirty" : ""}`}>
          {readOnly ? "Read-only" : dirty ? "Modified" : status}
        </span>
        <span className="notepad-fname">{fileName}</span>
      </div>
      <textarea
        ref={taRef}
        className="notepad-textarea"
        value={text}
        onChange={(e) => setText(e.target.value)}
        readOnly={readOnly}
        spellCheck={false}
        aria-label={`${fileName} content`}
      />
    </div>
  );
}

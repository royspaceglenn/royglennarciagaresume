import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type DragEvent,
  type MutableRefObject,
  type MouseEvent,
} from "react";
import type { ExplorerFolder, FeedPost } from "../data";
import {
  listDiskChildren,
  manifestEntryToPost,
  type PortfolioManifest,
} from "../lib/portfolioFiles";
import type { CtxEntry } from "./ContextMenu";
import { IconFile, IconFolder } from "./winIcons";

type BreadcrumbPart =
  | { t: "root" }
  | { t: "disk"; prefix: string; label: string }
  | { t: "idb"; id: string; label: string };

export type ExplorerHostApi = {
  startNewFolder: () => void;
  refresh: () => Promise<void>;
};

function sameFolder(parentId: string | null | undefined, currentId: string | null): boolean {
  return (parentId ?? null) === (currentId ?? null);
}

type Props = {
  uploadPosts: FeedPost[];
  folders: ExplorerFolder[];
  isAdmin: boolean;
  onOpenProject: (post: FeedPost) => void;
  onUploadFiles: (files: FileList, parentId: string | null) => void;
  onDeleteUpload: (id: string) => void;
  onCreateFolder: (name: string, parentId: string | null) => void;
  onDeleteFolder: (folderId: string) => void;
  onRenameFolder: (folderId: string, newName: string) => Promise<void>;
  onRefreshExplorer: () => Promise<void>;
  explorerApiRef: MutableRefObject<ExplorerHostApi | null>;
  openContextMenu: (e: MouseEvent, items: CtxEntry[]) => void;
};

export function ExplorerContent({
  uploadPosts,
  folders,
  isAdmin,
  onOpenProject,
  onUploadFiles,
  onDeleteUpload,
  onCreateFolder,
  onDeleteFolder,
  onRenameFolder,
  onRefreshExplorer,
  explorerApiRef,
  openContextMenu,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [currentFolderId, setCurrentFolderId] = useState<string | null>(null);
  const [diskPrefix, setDiskPrefix] = useState("");
  const [manifest, setManifest] = useState<PortfolioManifest | null>(null);
  const [namingFolder, setNamingFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState("");

  const loadManifest = useCallback(async () => {
    try {
      const r = await fetch(`/portfolio-files/manifest.json?${Date.now()}`);
      if (!r.ok) throw new Error(String(r.status));
      const j = (await r.json()) as PortfolioManifest;
      setManifest({ items: Array.isArray(j.items) ? j.items : [] });
    } catch {
      setManifest({ items: [] });
    }
  }, []);

  useEffect(() => {
    void loadManifest();
  }, [loadManifest]);

  useEffect(() => {
    explorerApiRef.current = {
      startNewFolder: () => setNamingFolder(true),
      refresh: async () => {
        await loadManifest();
        await onRefreshExplorer();
      },
    };
    return () => {
      explorerApiRef.current = null;
    };
  }, [explorerApiRef, onRefreshExplorer, loadManifest]);

  const childFolders = useMemo(
    () => folders.filter((f) => sameFolder(f.parentId, currentFolderId)).sort((a, b) => a.name.localeCompare(b.name)),
    [folders, currentFolderId]
  );

  const diskChildren = useMemo(
    () => listDiskChildren(manifest, diskPrefix),
    [manifest, diskPrefix]
  );

  const childFiles = useMemo(() => {
    const uploadsHere = uploadPosts.filter((p) => sameFolder(p.parentId, currentFolderId));
    if (currentFolderId !== null) {
      return uploadsHere;
    }
    const diskPosts = diskChildren.files.map(manifestEntryToPost);
    return [...diskPosts, ...uploadsHere];
  }, [uploadPosts, currentFolderId, diskChildren.files]);

  const breadcrumb = useMemo((): BreadcrumbPart[] => {
    const parts: BreadcrumbPart[] = [{ t: "root" }];
    if (currentFolderId === null && diskPrefix) {
      let acc = "";
      for (const seg of diskPrefix.split("/").filter(Boolean)) {
        acc = acc ? `${acc}/${seg}` : seg;
        parts.push({ t: "disk", prefix: acc, label: seg });
      }
    }
    if (currentFolderId !== null) {
      const chain: ExplorerFolder[] = [];
      let id: string | null = currentFolderId;
      while (id) {
        const f = folders.find((x) => x.id === id);
        if (!f) break;
        chain.unshift(f);
        id = f.parentId;
      }
      for (const f of chain) {
        parts.push({ t: "idb", id: f.id, label: f.name });
      }
    }
    return parts;
  }, [currentFolderId, folders, diskPrefix]);

  const navigateBreadcrumb = useCallback((part: BreadcrumbPart) => {
    if (part.t === "root") {
      setCurrentFolderId(null);
      setDiskPrefix("");
    } else if (part.t === "disk") {
      setCurrentFolderId(null);
      setDiskPrefix(part.prefix);
    } else {
      setDiskPrefix("");
      setCurrentFolderId(part.id);
    }
  }, []);

  const onPick = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const list = e.target.files;
      if (list?.length) onUploadFiles(list, currentFolderId);
      e.target.value = "";
    },
    [onUploadFiles, currentFolderId]
  );

  const onDrop = useCallback(
    (e: DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (!isAdmin) return;
      if (e.dataTransfer.files?.length) onUploadFiles(e.dataTransfer.files, currentFolderId);
    },
    [isAdmin, onUploadFiles, currentFolderId]
  );

  const onDragOver = useCallback(
    (e: DragEvent) => {
      if (!isAdmin) return;
      e.preventDefault();
      e.stopPropagation();
    },
    [isAdmin]
  );

  const submitNewFolder = useCallback(() => {
    const name = newFolderName.trim();
    if (!name) return;
    const bad = /[\\/:*?"<>|]/.test(name);
    if (bad) {
      window.alert('A folder name cannot contain: \\ / : * ? " < > |');
      return;
    }
    onCreateFolder(name, currentFolderId);
    setNewFolderName("");
    setNamingFolder(false);
  }, [newFolderName, onCreateFolder, currentFolderId]);

  const itemCount =
    (currentFolderId === null ? diskChildren.subfolders.length : 0) + childFolders.length + childFiles.length;

  useEffect(() => {
    if (currentFolderId === null) return;
    const exists = folders.some((f) => f.id === currentFolderId);
    if (!exists) setCurrentFolderId(null);
  }, [folders, currentFolderId]);

  const mainContext = useCallback(
    (e: MouseEvent) => {
      if (!isAdmin) return;
      const t = e.target as HTMLElement;
      if (t.closest(".explorer-tile-wrap") || t.closest(".explorer-toolbar") || t.closest(".explorer-nav")) return;
      e.preventDefault();
      openContextMenu(e, [
        { type: "label", text: "New" },
        {
          type: "item",
          label: "Folder",
          onClick: () => setNamingFolder(true),
        },
        {
          type: "item",
          label: "Shortcut",
          disabled: true,
          onClick: () => {},
        },
        { type: "divider" },
        { type: "label", text: "View" },
        { type: "item", label: "Large icons", disabled: true, onClick: () => {} },
        { type: "item", label: "Details", disabled: true, onClick: () => {} },
        { type: "divider" },
        {
          type: "item",
          label: "Refresh",
          onClick: () => {
            void loadManifest();
            void onRefreshExplorer();
          },
        },
        {
          type: "item",
          label: "Properties",
          disabled: true,
          onClick: () => {},
        },
      ]);
    },
    [isAdmin, openContextMenu, onRefreshExplorer, loadManifest]
  );

  const folderContext = useCallback(
    (e: MouseEvent, folder: ExplorerFolder) => {
      if (!isAdmin) return;
      e.preventDefault();
      e.stopPropagation();
      openContextMenu(e, [
        { type: "item", label: "Open", onClick: () => setCurrentFolderId(folder.id) },
        { type: "divider" },
        { type: "item", label: "Cut", disabled: true, onClick: () => {} },
        { type: "item", label: "Copy", disabled: true, onClick: () => {} },
        { type: "divider" },
        {
          type: "item",
          label: "Rename",
          onClick: () => {
            const n = window.prompt("Folder name", folder.name);
            if (n && n.trim() && n !== folder.name) void onRenameFolder(folder.id, n);
          },
        },
        {
          type: "item",
          label: "Delete",
          danger: true,
          onClick: () => {
            if (window.confirm(`Delete folder "${folder.name}" and everything inside it?`)) {
              void onDeleteFolder(folder.id);
            }
          },
        },
        { type: "divider" },
        {
          type: "item",
          label: "Properties",
          onClick: () =>
            window.alert(
              `Folder: ${folder.name}\nCreated: ${new Date(folder.createdAt).toLocaleString()}\nLocation: Files`
            ),
        },
      ]);
    },
    [isAdmin, openContextMenu, onRenameFolder, onDeleteFolder]
  );

  const fileContext = useCallback(
    (e: MouseEvent, post: FeedPost) => {
      e.preventDefault();
      e.stopPropagation();
      const canEdit = isAdmin && post.uploaded;
      openContextMenu(e, [
        { type: "item", label: "Open", onClick: () => onOpenProject(post) },
        { type: "divider" },
        { type: "item", label: "Cut", disabled: true, onClick: () => {} },
        { type: "item", label: "Copy", disabled: true, onClick: () => {} },
        { type: "item", label: "Create shortcut", disabled: true, onClick: () => {} },
        { type: "divider" },
        {
          type: "item",
          label: "Delete",
          danger: true,
          disabled: !canEdit,
          onClick: () => {
            if (canEdit && window.confirm(`Delete "${post.alt}"?`)) void onDeleteUpload(post.id);
          },
        },
        {
          type: "item",
          label: "Rename",
          disabled: !canEdit,
          onClick: () => {
            if (!canEdit) return;
            const n = window.prompt("File name", post.alt);
            if (n && n.trim()) window.alert("Rename for uploads is not implemented yet — delete and re-upload.");
          },
        },
        { type: "divider" },
        {
          type: "item",
          label: "Properties",
          onClick: () =>
            window.alert(
              `Name: ${post.alt}\nType: ${
                post.uploaded
                  ? "Uploaded file (this browser)"
                  : post.id.startsWith("disk-")
                    ? "Library file (raw uploads/Files → public/portfolio-files)"
                    : "Portfolio item"
              }\n${post.mime ? `Kind: ${post.mime}` : ""}`
            ),
        },
      ]);
    },
    [isAdmin, openContextMenu, onOpenProject, onDeleteUpload]
  );

  return (
    <div
      className={`explorer-root ${isAdmin ? "explorer-admin" : ""}`}
      onDrop={onDrop}
      onDragOver={onDragOver}
    >
      <aside className="explorer-nav">
        <div className="explorer-nav-h">Quick access</div>
        <button type="button" className="explorer-nav-item active">
          <IconFolder size={18} /> Files &amp; projects
        </button>
        <div className="explorer-nav-h muted">This PC</div>
        <button type="button" className="explorer-nav-item" disabled>
          Documents
        </button>
        <button type="button" className="explorer-nav-item" disabled>
          Pictures
        </button>
      </aside>
      <div className="explorer-main" onContextMenu={mainContext}>
        <div className="explorer-toolbar">
          <nav className="explorer-breadcrumb" aria-label="Path">
            {breadcrumb.map((seg, i) => {
              const key =
                seg.t === "root" ? "root" : seg.t === "disk" ? `d-${seg.prefix}` : `idb-${seg.id}`;
              return (
                <span key={key} className="explorer-bc-seg">
                  {i > 0 && <span className="explorer-bc-sep" aria-hidden>{">"}</span>}
                  <button
                    type="button"
                    className={`explorer-bc-btn ${i === breadcrumb.length - 1 ? "current" : ""}`}
                    onClick={() => navigateBreadcrumb(seg)}
                  >
                    {seg.t === "root" ? "Files" : seg.label}
                  </button>
                </span>
              );
            })}
          </nav>
          <div className="explorer-toolbar-right">
            <span className="explorer-count">{itemCount} items</span>
            {(currentFolderId !== null || diskPrefix !== "") && (
              <button
                type="button"
                className="explorer-up-btn"
                onClick={() => {
                  if (currentFolderId !== null) {
                    const cur = folders.find((f) => f.id === currentFolderId);
                    setCurrentFolderId(cur?.parentId ?? null);
                  } else if (diskPrefix) {
                    const segs = diskPrefix.split("/").filter(Boolean);
                    segs.pop();
                    setDiskPrefix(segs.join("/"));
                  }
                }}
              >
                ↑ Up
              </button>
            )}
            {isAdmin && (
              <>
                {namingFolder ? (
                  <span className="explorer-newfolder-row">
                    <input
                      className="explorer-newfolder-input"
                      placeholder="Folder name"
                      value={newFolderName}
                      onChange={(e) => setNewFolderName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") submitNewFolder();
                        if (e.key === "Escape") {
                          setNamingFolder(false);
                          setNewFolderName("");
                        }
                      }}
                      autoFocus
                    />
                    <button type="button" className="explorer-newfolder-ok" onClick={submitNewFolder}>
                      Create
                    </button>
                    <button
                      type="button"
                      className="explorer-newfolder-cancel"
                      onClick={() => {
                        setNamingFolder(false);
                        setNewFolderName("");
                      }}
                    >
                      Cancel
                    </button>
                  </span>
                ) : (
                  <button type="button" className="explorer-mkdir-btn" onClick={() => setNamingFolder(true)}>
                    New folder
                  </button>
                )}
                <input
                  ref={inputRef}
                  type="file"
                  className="visually-hidden"
                  multiple
                  accept="image/*,.pdf,.txt,.zip,.doc,.docx,.json"
                  onChange={onPick}
                />
                <button type="button" className="explorer-upload-btn" onClick={() => inputRef.current?.click()}>
                  Upload
                </button>
              </>
            )}
          </div>
        </div>
        {isAdmin && (
          <p className="explorer-drop-hint">
            Build your resume here: PDFs, screenshots, folders (Experience, Certs…). Stored in this browser until you deploy.
          </p>
        )}
        <div className="explorer-grid">
          {currentFolderId === null &&
            diskChildren.subfolders.map((name) => (
              <div key={`disk-${diskPrefix}/${name}`} className="explorer-tile-wrap">
                <button
                  type="button"
                  className="explorer-tile explorer-tile-folder"
                  onClick={() => {
                    setCurrentFolderId(null);
                    setDiskPrefix(diskPrefix ? `${diskPrefix}/${name}` : name);
                  }}
                  title={`Open ${name}`}
                >
                  <span className="explorer-thumb-wrap explorer-folder-thumb">
                    <IconFolder size={72} />
                  </span>
                  <span className="explorer-tile-name">{name}</span>
                </button>
              </div>
            ))}
          {childFolders.map((folder) => (
            <div
              key={folder.id}
              className="explorer-tile-wrap"
              onContextMenu={(e) => folderContext(e, folder)}
            >
              <button
                type="button"
                className="explorer-tile explorer-tile-folder"
                onClick={() => {
                  setDiskPrefix("");
                  setCurrentFolderId(folder.id);
                }}
                title={`Open ${folder.name}`}
              >
                <span className="explorer-thumb-wrap explorer-folder-thumb">
                  <IconFolder size={72} />
                </span>
                <span className="explorer-tile-name">{folder.name}</span>
              </button>
              {isAdmin && (
                <button
                  type="button"
                  className="explorer-tile-remove"
                  aria-label={`Delete folder ${folder.name}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (window.confirm(`Delete folder "${folder.name}" and everything inside it?`)) {
                      onDeleteFolder(folder.id);
                    }
                  }}
                >
                  ×
                </button>
              )}
            </div>
          ))}
          {childFiles.map((post) => (
            <div key={post.id} className="explorer-tile-wrap" onContextMenu={(e) => fileContext(e, post)}>
              <button
                type="button"
                className="explorer-tile"
                onClick={() => onOpenProject(post)}
                title={post.alt}
              >
                <span className="explorer-thumb-wrap">
                  {post.image ? (
                    <img src={post.image} alt="" width={96} height={96} loading="lazy" />
                  ) : (
                    <span className="explorer-file-thumb">
                      <IconFile size={56} />
                    </span>
                  )}
                </span>
                <span className="explorer-tile-name">{post.alt}</span>
              </button>
              {isAdmin && post.uploaded && (
                <button
                  type="button"
                  className="explorer-tile-remove"
                  aria-label={`Delete ${post.alt}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteUpload(post.id);
                  }}
                >
                  ×
                </button>
              )}
            </div>
          ))}
        </div>
        {itemCount === 0 && <p className="explorer-empty">This folder is empty.</p>}
        <p className="explorer-hint">
          {isAdmin
            ? "Library files live in raw uploads/Files (synced to public/portfolio-files on dev/build). Right-click for menus."
            : "Files here come from the site owner’s library folder · preview mode (read-only)."}
        </p>
      </div>
    </div>
  );
}

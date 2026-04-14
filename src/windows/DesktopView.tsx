import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
} from "react";
import { profile, readmeText, resumeHeroPost, THIS_PC_URL } from "../data";
import type { ExplorerFolder, FeedPost } from "../data";
import {
  deleteFolderCascade,
  deleteUploadedPost,
  loadFolders,
  loadUploadedPosts,
  saveFolder,
  saveUploadedPost,
  updateFolderName,
} from "../lib/uploadsDb";
import { fileToFeedPost } from "../lib/fileToFeedPost";
import type { CtxEntry } from "./ContextMenu";
import { ContextMenu } from "./ContextMenu";
import { BrowserWindowContent } from "./BrowserWindowContent";
import { ExplorerContent, type ExplorerHostApi } from "./ExplorerContent";
import { NotepadEditor } from "./NotepadEditor";
import { ProjectWindowContent } from "./ProjectWindowContent";
import { PropertiesModal } from "./PropertiesModal";
import { RecycleContent } from "./RecycleContent";
import { StartMenu } from "./StartMenu";
import { Taskbar } from "./Taskbar";
import { IconEdge, IconFile, IconFolder, IconNotepad, IconRecycle, IconThisPC } from "./winIcons";
import { WindowFrame } from "./WindowFrame";

type WinType = "explorer" | "project" | "notepad" | "recycle" | "browser";

type Win = {
  id: string;
  title: string;
  type: WinType;
  minimized: boolean;
  maximized: boolean;
  z: number;
  offset: { x: number; y: number };
  post?: FeedPost;
  notepadDocId?: string;
  notepadFileName?: string;
  notepadDefault?: string;
  /** In-app browser (This PC / Edge). */
  browserUrl?: string;
};

let zSeed = 100;

function newWindow(partial: Omit<Win, "minimized" | "maximized" | "z"> & Partial<Pick<Win, "minimized" | "maximized" | "z">>): Win {
  zSeed += 1;
  return {
    minimized: false,
    maximized: false,
    z: zSeed,
    ...partial,
  };
}

function formatClock(d: Date) {
  return d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
}

function formatTrayDate(d: Date) {
  return d.toLocaleDateString(undefined, { weekday: "short", month: "numeric", day: "numeric" });
}

const MAX_UPLOAD_BYTES = 18 * 1024 * 1024;

type Props = { isAdmin: boolean; onSignOut: () => void };

export function DesktopView({ isAdmin, onSignOut }: Props) {
  const [wins, setWins] = useState<Win[]>([]);
  const [startOpen, setStartOpen] = useState(false);
  const [uploadPosts, setUploadPosts] = useState<FeedPost[]>([]);
  const [folders, setFolders] = useState<ExplorerFolder[]>([]);
  const [clock, setClock] = useState(() => `${formatClock(new Date())}\n${formatTrayDate(new Date())}`);
  const [menu, setMenu] = useState<{ x: number; y: number; items: CtxEntry[] } | null>(null);
  const [propsModal, setPropsModal] = useState<{ title: string; rows: { k: string; v: string }[] } | null>(null);
  const explorerApiRef = useRef<ExplorerHostApi | null>(null);

  const refreshFs = useCallback(async () => {
    if (!isAdmin) return;
    const [p, f] = await Promise.all([loadUploadedPosts(), loadFolders()]);
    setUploadPosts(p);
    setFolders(f);
  }, [isAdmin]);

  useEffect(() => {
    if (!isAdmin) {
      setUploadPosts([]);
      setFolders([]);
      return;
    }
    void refreshFs();
  }, [isAdmin, refreshFs]);

  useEffect(() => {
    const t = setInterval(() => {
      const n = new Date();
      setClock(`${formatClock(n)}\n${formatTrayDate(n)}`);
    }, 30_000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (!menu) return;
    let down: (() => void) | null = null;
    const id = requestAnimationFrame(() => {
      down = () => setMenu(null);
      window.addEventListener("mousedown", down, true);
    });
    const esc = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") setMenu(null);
    };
    window.addEventListener("keydown", esc);
    return () => {
      cancelAnimationFrame(id);
      if (down) window.removeEventListener("mousedown", down, true);
      window.removeEventListener("keydown", esc);
    };
  }, [menu]);

  const openMenu = useCallback((e: MouseEvent, items: CtxEntry[]) => {
    e.preventDefault();
    e.stopPropagation();
    setMenu({ x: e.clientX, y: e.clientY, items });
  }, []);

  const handleUploadFiles = useCallback(
    async (files: FileList, parentId: string | null) => {
      if (!isAdmin) return;
      for (const file of Array.from(files)) {
        if (file.size > MAX_UPLOAD_BYTES) {
          window.alert(`${file.name} is too large (max about 18 MB for browser storage).`);
          continue;
        }
        try {
          const post = await fileToFeedPost(file, parentId);
          await saveUploadedPost(post);
          setUploadPosts((prev) => [...prev, post]);
        } catch {
          window.alert(`Could not add ${file.name}.`);
        }
      }
    },
    [isAdmin]
  );

  const handleCreateFolder = useCallback(
    async (name: string, parentId: string | null) => {
      if (!isAdmin) return;
      const folder: ExplorerFolder = {
        id: `fld-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
        name,
        parentId,
        createdAt: Date.now(),
      };
      await saveFolder(folder);
      setFolders((prev) => [...prev, folder]);
    },
    [isAdmin]
  );

  const handleDeleteFolder = useCallback(async (folderId: string) => {
    await deleteFolderCascade(folderId);
    await refreshFs();
  }, [refreshFs]);

  const handleRenameFolder = useCallback(
    async (folderId: string, newName: string) => {
      await updateFolderName(folderId, newName);
      await refreshFs();
    },
    [refreshFs]
  );

  const handleDeleteUpload = useCallback(async (id: string) => {
    await deleteUploadedPost(id);
    setUploadPosts((prev) => prev.filter((p) => p.id !== id));
    setWins((prev) => prev.filter((w) => w.id !== `project-${id}`));
  }, []);

  const focus = useCallback((id: string) => {
    zSeed += 1;
    setWins((prev) =>
      prev.map((w) => (w.id === id ? { ...w, z: zSeed, minimized: false } : w))
    );
  }, []);

  const openExplorer = useCallback(() => {
    setWins((prev) => {
      const ex = prev.find((w) => w.type === "explorer");
      if (ex) {
        zSeed += 1;
        return prev.map((w) => (w.id === ex.id ? { ...w, minimized: false, z: zSeed } : w));
      }
      const n = prev.filter((w) => !w.minimized).length;
      return [
        ...prev,
        newWindow({
          id: "explorer",
          title: "Files & projects",
          type: "explorer",
          offset: { x: n * 28, y: n * 28 },
        }),
      ];
    });
  }, []);

  const BROWSER_SHELL_ID = "browser-shell";

  const openBrowserWindow = useCallback((url: string, title: string) => {
    setWins((prev) => {
      const ex = prev.find((w) => w.id === BROWSER_SHELL_ID);
      if (ex) {
        zSeed += 1;
        return prev.map((w) =>
          w.id === BROWSER_SHELL_ID
            ? { ...w, minimized: false, z: zSeed, browserUrl: url, title }
            : w
        );
      }
      const n = prev.filter((w) => !w.minimized).length;
      return [
        ...prev,
        newWindow({
          id: BROWSER_SHELL_ID,
          title,
          type: "browser",
          browserUrl: url,
          offset: { x: n * 28, y: n * 28 },
        }),
      ];
    });
  }, []);

  const openThisPc = useCallback(() => {
    openBrowserWindow(THIS_PC_URL, "Behance — This PC");
  }, [openBrowserWindow]);

  const openNotepadDoc = useCallback((docId: string, fileName: string, defaultContent = "") => {
    const winId = `notepad:${docId}`;
    setWins((prev) => {
      const ex = prev.find((w) => w.id === winId);
      if (ex) {
        zSeed += 1;
        return prev.map((w) => (w.id === winId ? { ...w, minimized: false, z: zSeed } : w));
      }
      const n = prev.filter((w) => !w.minimized).length;
      return [
        ...prev,
        newWindow({
          id: winId,
          title: `${fileName} — Notepad`,
          type: "notepad",
          notepadDocId: docId,
          notepadFileName: fileName,
          notepadDefault: defaultContent,
          offset: { x: n * 28, y: n * 28 },
        }),
      ];
    });
  }, []);

  const openNotepad = useCallback(() => {
    openNotepadDoc("readme", "README.txt", readmeText);
  }, [openNotepadDoc]);

  const openRecycle = useCallback(() => {
    setWins((prev) => {
      const ex = prev.find((w) => w.type === "recycle");
      if (ex) {
        zSeed += 1;
        return prev.map((w) => (w.id === ex.id ? { ...w, minimized: false, z: zSeed } : w));
      }
      const n = prev.filter((w) => !w.minimized).length;
      return [
        ...prev,
        newWindow({
          id: "recycle",
          title: "Recycle Bin",
          type: "recycle",
          offset: { x: n * 28, y: n * 28 },
        }),
      ];
    });
  }, []);

  const openProject = useCallback((post: FeedPost) => {
    const id = `project-${post.id}`;
    setWins((prev) => {
      const ex = prev.find((w) => w.id === id);
      if (ex) {
        zSeed += 1;
        return prev.map((w) => (w.id === id ? { ...w, minimized: false, z: zSeed } : w));
      }
      const n = prev.filter((w) => !w.minimized).length;
      return [
        ...prev,
        newWindow({
          id,
          title: post.alt,
          type: "project",
          post,
          offset: { x: n * 28, y: n * 28 },
        }),
      ];
    });
  }, []);

  const close = useCallback((id: string) => {
    setWins((prev) => prev.filter((w) => w.id !== id));
  }, []);

  const minimize = useCallback((id: string) => {
    setWins((prev) => prev.map((w) => (w.id === id ? { ...w, minimized: true } : w)));
  }, []);

  const toggleMax = useCallback((id: string) => {
    setWins((prev) => prev.map((w) => (w.id === id ? { ...w, maximized: !w.maximized } : w)));
  }, []);

  const onTaskClick = useCallback(
    (id: string) => {
      const w = wins.find((x) => x.id === id);
      if (!w) return;
      if (w.minimized) focus(id);
      else focus(id);
    },
    [wins, focus]
  );

  const activeWindowId = useMemo(() => {
    const visible = wins.filter((w) => !w.minimized);
    if (visible.length === 0) return null;
    return visible.reduce((a, b) => (a.z >= b.z ? a : b)).id;
  }, [wins]);

  const taskbarWindows = wins.map((w) => ({ id: w.id, title: w.title, minimized: w.minimized }));

  const openEdge = useCallback(() => {
    openBrowserWindow(profile.website, "Edge");
    setStartOpen(false);
  }, [openBrowserWindow]);

  const deskContext = useCallback(
    (e: MouseEvent) => {
      if (isAdmin) {
        openMenu(e, [
          { type: "label", text: "View" },
          { type: "item", label: "Large icons", disabled: true, onClick: () => {} },
          { type: "item", label: "Auto arrange icons", disabled: true, onClick: () => {} },
          { type: "divider" },
          { type: "label", text: "Sort by" },
          { type: "item", label: "Name", disabled: true, onClick: () => {} },
          { type: "divider" },
          {
            type: "item",
            label: "Refresh",
            shortcut: "F5",
            onClick: () => {
              void refreshFs();
            },
          },
          { type: "divider" },
          { type: "label", text: "New" },
          {
            type: "item",
            label: "Folder",
            onClick: () => {
              openExplorer();
              window.setTimeout(() => explorerApiRef.current?.startNewFolder(), 100);
            },
          },
          {
            type: "item",
            label: "Text document",
            onClick: () => {
              const nid = `note-${Date.now()}`;
              openNotepadDoc(nid, "New Text Document.txt", "");
            },
          },
          { type: "divider" },
          {
            type: "item",
            label: "Display settings",
            onClick: () => window.alert("Display settings (demo — not connected to the OS)."),
          },
          {
            type: "item",
            label: "Personalize",
            onClick: () => window.alert("Personalize (demo — wallpaper is fixed in CSS)."),
          },
        ]);
      } else {
        openMenu(e, [
          { type: "item", label: "Refresh", onClick: () => window.location.reload() },
          {
            type: "item",
            label: "Display settings",
            onClick: () => window.alert("Display settings (demo)."),
          },
        ]);
      }
    },
    [isAdmin, openMenu, openExplorer, openNotepadDoc, refreshFs]
  );

  const iconMenu = useCallback(
    (
      e: MouseEvent,
      label: string,
      onOpen: () => void,
      extra: CtxEntry[] = [],
      propsRows?: { k: string; v: string }[]
    ) => {
      e.preventDefault();
      e.stopPropagation();
      const rows = propsRows ?? [
        { k: "Type", v: "Shortcut" },
        { k: "Location", v: "Desktop" },
      ];
      openMenu(e, [
        { type: "item", label: "Open", onClick: onOpen },
        {
          type: "item",
          label: "Open file location",
          disabled: label !== "Files" && label !== "My Resume.pdf",
          onClick: () => openExplorer(),
        },
        { type: "divider" },
        ...extra,
        {
          type: "item",
          label: "Properties",
          onClick: () => setPropsModal({ title: `${label} Properties`, rows }),
        },
      ]);
    },
    [openMenu, openExplorer]
  );

  return (
    <div className="desktop-root">
      <div className="wallpaper">
        <div className="wallpaper-bloom" aria-hidden />
        <button type="button" className="wallpaper-desk" aria-hidden="true" tabIndex={-1} onContextMenu={deskContext} />

        <nav className="desktop-icons" aria-label="Desktop shortcuts">
          <button
            type="button"
            className="desk-icon"
            onClick={openRecycle}
            onContextMenu={(e) =>
              iconMenu(e, "Recycle Bin", openRecycle, [
                {
                  type: "item",
                  label: "Empty Recycle Bin",
                  disabled: true,
                  onClick: () => {},
                },
              ])
            }
          >
            <IconRecycle />
            <span>Recycle Bin</span>
          </button>
          <button
            type="button"
            className="desk-icon"
            onClick={openThisPc}
            onContextMenu={(e) =>
              iconMenu(e, "This PC", openThisPc, [], [
                { k: "Type", v: "In-app browser" },
                { k: "Opens", v: THIS_PC_URL },
              ])
            }
          >
            <IconThisPC />
            <span>This PC</span>
          </button>
          <button
            type="button"
            className="desk-icon"
            onClick={openExplorer}
            onContextMenu={(e) =>
              iconMenu(e, "Files", openExplorer, [], [
                { k: "Type", v: "File folder" },
                { k: "Location", v: "Desktop" },
              ])
            }
          >
            <IconFolder />
            <span>Files</span>
          </button>
          <button
            type="button"
            className="desk-icon"
            onClick={() => openProject(resumeHeroPost)}
            onContextMenu={(e) =>
              iconMenu(
                e,
                "My Resume.pdf",
                () => openProject(resumeHeroPost),
                [],
                [
                  { k: "Type", v: "PDF document" },
                  { k: "Location", v: "public/resume.pdf" },
                ]
              )
            }
          >
            <IconFile />
            <span>My Resume.pdf</span>
          </button>
          <button
            type="button"
            className="desk-icon"
            onClick={openNotepad}
            onContextMenu={(e) =>
              iconMenu(e, "README.txt", openNotepad, [], [
                { k: "Type", v: "Text document" },
                { k: "Opens with", v: "Notepad" },
              ])
            }
          >
            <IconNotepad />
            <span>README.txt</span>
          </button>
        </nav>

        <div className="window-layer">
          {wins.map((w) => {
            if (w.minimized) return null;
            const icon =
              w.type === "explorer" ? (
                <IconFolder size={16} />
              ) : w.type === "notepad" ? (
                <IconNotepad size={16} />
              ) : w.type === "recycle" ? (
                <IconRecycle size={16} />
              ) : w.type === "browser" ? (
                <IconEdge size={16} />
              ) : (
                <IconFolder size={16} />
              );

            return (
              <WindowFrame
                key={w.id}
                title={w.title}
                icon={icon}
                zIndex={w.z}
                maximized={w.maximized}
                defaultOffset={w.offset}
                onClose={() => close(w.id)}
                onMinimize={() => minimize(w.id)}
                onMaximize={() => toggleMax(w.id)}
                onFocus={() => focus(w.id)}
              >
                {w.type === "explorer" && (
                  <ExplorerContent
                    uploadPosts={isAdmin ? uploadPosts : []}
                    folders={isAdmin ? folders : []}
                    isAdmin={isAdmin}
                    onOpenProject={openProject}
                    onUploadFiles={handleUploadFiles}
                    onDeleteUpload={handleDeleteUpload}
                    onCreateFolder={handleCreateFolder}
                    onDeleteFolder={handleDeleteFolder}
                    onRenameFolder={handleRenameFolder}
                    onRefreshExplorer={refreshFs}
                    explorerApiRef={explorerApiRef}
                    openContextMenu={openMenu}
                  />
                )}
                {w.type === "project" && w.post && (
                  <ProjectWindowContent post={w.post} username={profile.username} />
                )}
                {w.type === "notepad" && w.notepadDocId && w.notepadFileName != null && (
                  <NotepadEditor
                    docId={w.notepadDocId}
                    fileName={w.notepadFileName}
                    defaultContent={w.notepadDefault ?? ""}
                    readOnly={!isAdmin}
                    onClose={() => close(w.id)}
                  />
                )}
                {w.type === "recycle" && <RecycleContent />}
                {w.type === "browser" && w.browserUrl && <BrowserWindowContent url={w.browserUrl} />}
              </WindowFrame>
            );
          })}
        </div>
      </div>

      {menu && <ContextMenu x={menu.x} y={menu.y} items={menu.items} onClose={() => setMenu(null)} />}
      {propsModal && (
        <PropertiesModal title={propsModal.title} rows={propsModal.rows} onClose={() => setPropsModal(null)} />
      )}

      <StartMenu
        open={startOpen}
        onClose={() => setStartOpen(false)}
        onOpenExplorer={() => {
          openExplorer();
          setStartOpen(false);
        }}
        onOpenResume={() => {
          openProject(resumeHeroPost);
          setStartOpen(false);
        }}
        onOpenThisPc={() => {
          openThisPc();
          setStartOpen(false);
        }}
        onOpenNotepad={() => {
          openNotepad();
          setStartOpen(false);
        }}
        onOpenEdge={openEdge}
        onSignOut={onSignOut}
        isAdmin={isAdmin}
      />

      <Taskbar
        startOpen={startOpen}
        onToggleStart={() => setStartOpen((s) => !s)}
        windows={taskbarWindows}
        activeWindowId={activeWindowId}
        onTaskClick={onTaskClick}
        onPinExplorer={openExplorer}
        onPinEdge={() => openBrowserWindow(profile.website, "Edge")}
        onPinNotepad={openNotepad}
        onPinThisPc={openThisPc}
        clock={clock}
        onContextMenu={(e) => {
          e.preventDefault();
          openMenu(e, [
            { type: "label", text: "Taskbar" },
            {
              type: "item",
              label: "Task Manager",
              onClick: () => window.alert("Task Manager (demo — browser tab only)."),
            },
            { type: "divider" },
            {
              type: "item",
              label: "Cascade windows",
              onClick: () =>
                setWins((prev) =>
                  prev.map((win, i) => ({
                    ...win,
                    minimized: false,
                    maximized: false,
                    offset: { x: 20 + i * 32, y: 20 + i * 32 },
                  }))
                ),
            },
            {
              type: "item",
              label: "Show desktop",
              onClick: () => setWins((prev) => prev.map((x) => ({ ...x, minimized: true }))),
            },
            { type: "divider" },
            {
              type: "item",
              label: "Taskbar settings",
              onClick: () => window.alert("Taskbar settings (demo)."),
            },
          ]);
        }}
      />
    </div>
  );
}

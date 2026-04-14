import type { ExplorerFolder, FeedPost } from "../data";

const DB = "portfolio-desktop-v1";
const STORE_UPLOADS = "uploads";
const STORE_FOLDERS = "folders";
const STORE_DOCUMENTS = "documents";
const DB_VERSION = 3;

export type StoredDocument = {
  id: string;
  content: string;
  updatedAt: number;
};

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, DB_VERSION);
    req.onerror = () => reject(req.error);
    req.onsuccess = () => resolve(req.result);
    req.onupgradeneeded = (ev) => {
      const db = (ev.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_UPLOADS)) {
        db.createObjectStore(STORE_UPLOADS, { keyPath: "id" });
      }
      if (!db.objectStoreNames.contains(STORE_FOLDERS)) {
        db.createObjectStore(STORE_FOLDERS, { keyPath: "id" });
      }
      if (!db.objectStoreNames.contains(STORE_DOCUMENTS)) {
        db.createObjectStore(STORE_DOCUMENTS, { keyPath: "id" });
      }
    };
  });
}

export async function loadDocument(id: string): Promise<string | null> {
  try {
    const db = await openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_DOCUMENTS, "readonly");
      const q = tx.objectStore(STORE_DOCUMENTS).get(id);
      q.onerror = () => reject(q.error);
      q.onsuccess = () => {
        const row = q.result as StoredDocument | undefined;
        resolve(row?.content ?? null);
      };
    });
  } catch {
    return null;
  }
}

export async function saveDocument(id: string, content: string): Promise<void> {
  const db = await openDb();
  const row: StoredDocument = { id, content, updatedAt: Date.now() };
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_DOCUMENTS, "readwrite");
    tx.objectStore(STORE_DOCUMENTS).put(row);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function updateFolderName(folderId: string, newName: string): Promise<void> {
  const folders = await loadFolders();
  const f = folders.find((x) => x.id === folderId);
  if (!f) return;
  const name = newName.trim();
  if (!name) return;
  await saveFolder({ ...f, name });
}

export async function loadUploadedPosts(): Promise<FeedPost[]> {
  try {
    const db = await openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_UPLOADS, "readonly");
      const q = tx.objectStore(STORE_UPLOADS).getAll();
      q.onerror = () => reject(q.error);
      q.onsuccess = () => resolve((q.result as FeedPost[]) || []);
    });
  } catch {
    return [];
  }
}

export async function loadFolders(): Promise<ExplorerFolder[]> {
  try {
    const db = await openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_FOLDERS, "readonly");
      const q = tx.objectStore(STORE_FOLDERS).getAll();
      q.onerror = () => reject(q.error);
      q.onsuccess = () => resolve((q.result as ExplorerFolder[]) || []);
    });
  } catch {
    return [];
  }
}

export async function saveUploadedPost(post: FeedPost): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_UPLOADS, "readwrite");
    tx.objectStore(STORE_UPLOADS).put(post);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function saveFolder(folder: ExplorerFolder): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_FOLDERS, "readwrite");
    tx.objectStore(STORE_FOLDERS).put(folder);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function deleteUploadedPost(id: string): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_UPLOADS, "readwrite");
    tx.objectStore(STORE_UPLOADS).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

function collectFolderSubtree(rootId: string, allFolders: ExplorerFolder[]): Set<string> {
  const set = new Set<string>([rootId]);
  let grew = true;
  while (grew) {
    grew = false;
    for (const f of allFolders) {
      if (f.parentId != null && set.has(f.parentId) && !set.has(f.id)) {
        set.add(f.id);
        grew = true;
      }
    }
  }
  return set;
}

/** Deletes folder, all nested folders, and all uploaded files inside them. */
export async function deleteFolderCascade(rootFolderId: string): Promise<void> {
  const folders = await loadFolders();
  const posts = await loadUploadedPosts();
  const tree = collectFolderSubtree(rootFolderId, folders);
  const postsToDelete = posts.filter(
    (p) => p.uploaded && p.parentId != null && tree.has(p.parentId)
  );

  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction([STORE_UPLOADS, STORE_FOLDERS], "readwrite");
    const up = tx.objectStore(STORE_UPLOADS);
    const fo = tx.objectStore(STORE_FOLDERS);
    for (const p of postsToDelete) up.delete(p.id);
    for (const id of tree) fo.delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

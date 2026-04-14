import type { FeedPost } from "../data";

export type PortfolioFileEntry = { relPath: string; name: string; mime: string };

export type PortfolioManifest = { generatedAt?: string; items: PortfolioFileEntry[] };

export function portfolioFileUrl(relPath: string): string {
  return "/portfolio-files/" + relPath.split("/").map(encodeURIComponent).join("/");
}

export function manifestEntryToPost(entry: PortfolioFileEntry): FeedPost {
  const url = portfolioFileUrl(entry.relPath);
  const isImg = entry.mime.startsWith("image/");
  const safeId =
    "disk-" +
    entry.relPath
      .replace(/[/\\]/g, "_")
      .replace(/[^a-zA-Z0-9._-]/g, "-")
      .slice(0, 200);
  return {
    id: safeId,
    image: isImg ? url : "",
    alt: entry.name,
    caption: entry.relPath,
    likes: 0,
    comments: 0,
    timeAgo: "Files",
    portfolioMeta: "raw uploads/Files",
    mime: entry.mime,
    assetUrl: url,
    uploaded: false,
  };
}

/** Subfolder names and direct files under `diskPrefix` ("" = root of library). */
export function listDiskChildren(
  manifest: PortfolioManifest | null,
  diskPrefix: string
): { subfolders: string[]; files: PortfolioFileEntry[] } {
  const norm = diskPrefix.replace(/\\/g, "/").replace(/^\/+|\/+$/g, "");
  const folders = new Set<string>();
  const files: PortfolioFileEntry[] = [];
  const items = manifest?.items ?? [];
  for (const item of items) {
    const rel = item.relPath.replace(/\\/g, "/");
    if (norm) {
      if (!rel.startsWith(norm + "/")) continue;
      const rest = rel.slice(norm.length + 1);
      if (!rest) continue;
      const slash = rest.indexOf("/");
      if (slash === -1) files.push(item);
      else folders.add(rest.slice(0, slash));
    } else {
      const slash = rel.indexOf("/");
      if (slash === -1) files.push(item);
      else folders.add(rel.slice(0, slash));
    }
  }
  return {
    subfolders: [...folders].sort((a, b) => a.localeCompare(b)),
    files: [...files].sort((a, b) => a.name.localeCompare(b.name)),
  };
}

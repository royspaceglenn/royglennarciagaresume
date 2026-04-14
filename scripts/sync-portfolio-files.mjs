import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const srcDir = path.join(root, "raw uploads", "Files");
const destDir = path.join(root, "public", "portfolio-files");

function mimeFromExt(ext) {
  const e = ext.toLowerCase();
  const map = {
    ".pdf": "application/pdf",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".gif": "image/gif",
    ".webp": "image/webp",
    ".svg": "image/svg+xml",
    ".txt": "text/plain",
    ".json": "application/json",
    ".zip": "application/zip",
    ".doc": "application/msword",
    ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  };
  return map[e] ?? "application/octet-stream";
}

function walkFiles(absDir, relFromSrc, items) {
  let entries;
  try {
    entries = fs.readdirSync(absDir, { withFileTypes: true });
  } catch {
    return;
  }
  for (const ent of entries) {
    if (ent.name.startsWith(".")) continue;
    const rel = relFromSrc ? `${relFromSrc}/${ent.name}` : ent.name;
    const abs = path.join(absDir, ent.name);
    if (ent.isDirectory()) {
      walkFiles(abs, rel.replace(/\\/g, "/"), items);
    } else if (ent.isFile()) {
      const ext = path.extname(ent.name);
      items.push({
        relPath: rel.replace(/\\/g, "/"),
        name: ent.name,
        mime: mimeFromExt(ext),
      });
    }
  }
}

fs.mkdirSync(path.dirname(destDir), { recursive: true });

if (!fs.existsSync(srcDir)) {
  fs.mkdirSync(srcDir, { recursive: true });
}

fs.rmSync(destDir, { recursive: true, force: true });
fs.mkdirSync(destDir, { recursive: true });

const items = [];
if (fs.existsSync(srcDir)) {
  walkFiles(srcDir, "", items);
  fs.cpSync(srcDir, destDir, { recursive: true });
}

const manifest = { generatedAt: new Date().toISOString(), items };
fs.writeFileSync(path.join(destDir, "manifest.json"), JSON.stringify(manifest, null, 2), "utf8");

console.log(
  `[sync-portfolio-files] Mirrored raw uploads/Files → public/portfolio-files (${items.length} file(s), manifest.json)`
);

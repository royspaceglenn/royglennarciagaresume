import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

/** One public file for both desktop + window backgrounds (Vite serves /desktop-wallpaper.jpg). */
const DEST = "desktop-wallpaper.jpg";
const SOURCES = ["raw uploads/resume.jpeg", "raw uploads/resume.jpg", "raw uploads/resume.JPG"];

const destPath = path.join(root, "public", DEST);
let copied = false;

for (const rel of SOURCES) {
  const src = path.join(root, ...rel.split(/[/\\]/));
  if (fs.existsSync(src)) {
    fs.copyFileSync(src, destPath);
    console.log(`[sync-wallpaper] Copied ${rel} → public/${DEST}`);
    copied = true;
    break;
  }
}

if (!copied) {
  console.log(
    "[sync-wallpaper] No raw uploads/resume.jpeg or resume.jpg — desktop keeps gradient until you add one of those files."
  );
}

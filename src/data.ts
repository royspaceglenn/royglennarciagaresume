export type ResumeStat = { label: string; value: string };

export type FeedPost = {
  id: string;
  image: string;
  alt: string;
  likes: number;
  caption: string;
  comments: number;
  timeAgo: string;
  /** Shown under the caption in the preview window (e.g. "2023–2025 · Full stack"). */
  portfolioMeta?: string;
  /** Set for items you uploaded in the browser (IndexedDB). */
  uploaded?: boolean;
  mime?: string;
  /** Data URL for non-image uploads (download / preview). */
  fileData?: string;
  /** Public URL (e.g. /resume.pdf) for files in /public — used for your main PDF resume. */
  assetUrl?: string;
  /** Folder containing this upload (admin only); null/undefined = Portfolio root. */
  parentId?: string | null;
};

/** User-created folder in File Explorer (IndexedDB, admin only). */
export type ExplorerFolder = {
  id: string;
  name: string;
  parentId: string | null;
  createdAt: number;
};

export type GridItem = {
  id: string;
  image: string;
  alt: string;
  title: string;
};

/** Served from public/resume.pdf (source: your “raw uploads” PDF, copied at build time). */
export const RESUME_PDF_PUBLIC_PATH = "/resume.pdf" as const;

/** Opened when the user clicks This PC (desktop, taskbar, Start). */
export const THIS_PC_URL = "https://www.behance.net/royglennarciaga" as const;

export const resumeHeroPost: FeedPost = {
  id: "resume-main",
  image: "",
  alt: "ARCIAGA, ROY GLENN C. — 2026 Resume",
  caption:
    "This is your primary resume PDF. It is served from public/resume.pdf. Replace that file when you update your CV, then run npm run build (or redeploy).",
  likes: 0,
  comments: 0,
  timeAgo: "Primary",
  portfolioMeta: "Main resume · PDF",
  mime: "application/pdf",
  assetUrl: RESUME_PDF_PUBLIC_PATH,
};

export const profile = {
  username: "royglenn_arciaga",
  displayName: "Roy Glenn C. Arciaga",
  headline: "Your headline — target role, stack, or what you want next (edit in data.ts)",
  avatar: "https://picsum.photos/seed/portfolio-avatar/150/150",
  bio: "Professional summary (edit here).\n\nYour live resume PDF opens from the desktop icon “My Resume.pdf”, the Files window (library from raw uploads/Files), and the link below.",
  website: THIS_PC_URL,
  /** Opens in a new tab — set to LinkedIn, GitHub, or mailto:you@email.com */
  resumeUrl: RESUME_PDF_PUBLIC_PATH,
  posts: 0,
  followers: 12,
  following: 4,
  resumeStats: [
    { label: "Primary resume", value: "PDF" },
    { label: "Library folder", value: "Files" },
    { label: "Skills highlighted", value: "12" },
    { label: "Links / refs", value: "4" },
  ] satisfies ResumeStat[],
};

/** Shown in Notepad (README.txt). Edit this or save from Notepad after sign-in. */
export const readmeText = `HOW TO USE THIS SYSTEM
========================

This site looks like a Windows desktop. Everything opens in windows you can move, minimize, maximize, and close.

LOCK SCREEN (first screen)
--------------------------
• Viewer only — Opens the desktop in read-only mode: you can look around and open files, but you cannot upload files, create folders, or save changes in Notepad.
• Sign in — Enter your owner password to unlock “edit mode” for the same desktop, with full controls.

DESKTOP ICONS (left side)
-------------------------
• Recycle Bin — Opens a demo recycle window.
• This PC — Opens your Behance portfolio inside an in-app browser window (iframe).
• Files — Opens “Files & projects” (files from raw uploads/Files on disk, plus your uploads after sign-in).
• My Resume.pdf — Opens your main resume PDF in a window (preview + download).
• README.txt — Opens this help file in Notepad.

TASKBAR (bottom)
----------------
• Start — Opens the Start menu: Files & projects, My Resume.pdf, Behance (This PC), Notepad, website (Edge tile), and Sign out.
• Pinned icons — Quick-open Explorer, browser, Notepad, Behance (This PC).
• Running apps — Click a button to bring that window to the front or restore it if minimized.
• Right-click the taskbar — Demo menu (cascade windows, show desktop, etc.).

WINDOWS
-------
• Title bar — Drag to move (when not maximized). Use − to minimize, □ to maximize, × to close.
• Click anywhere on a window to focus it. Stacked windows stack in front/back order.

FILES & PROJECTS (Explorer)
---------------------------
• Library files come from the folder raw uploads/Files on your machine. Running npm run dev or npm run build copies them into the site (public/portfolio-files) and refreshes the list.
• Double-click a folder or file. Use the breadcrumb or ↑ Up to navigate. Images and PDFs open in a window; other types offer download.
• After sign-in: Upload and New folder add items stored in this browser only (shown next to library files). Drag files in, use × on uploads to remove, right-click for menus.
• Right-click the desktop (signed in) for New folder / New text document.

NOTEPAD
-------
• Opens plain text. After sign-in you can edit and Save (stored in your browser for this site).
• This README is the default document; you can change it and save your own notes.

MAINTENANCE (for you, the owner)
--------------------------------
• Text profile and highlight tiles: edit src/data.ts (profile, gridItems).
• Files window: add PDFs/images under raw uploads/Files (see sync-portfolio-files script).
• Main PDF: replace public/resume.pdf when your CV changes (source can live in raw uploads; copy to public before deploy).
• Desktop photo: put raw uploads/resume.jpg or resume.jpeg — npm run dev / npm run build runs sync-wallpaper → public/desktop-wallpaper.jpg.
• Owner password: src/auth/portfolioPassword.ts

— Roy Glenn C. Arciaga
`;

/** Explorer library files come from raw uploads/Files (synced at dev/build). Kept empty for typing / future use. */
export const feedPosts: FeedPost[] = [];

/** First tile points visitors to the PDF; replace images for your own highlights. */
export const gridItems: GridItem[] = [
  {
    id: "g-resume",
    image: "https://picsum.photos/seed/resumecover/400/400",
    alt: "2026 Resume PDF",
    title: "Resume (PDF)",
  },
  { id: "g2", image: "https://picsum.photos/seed/g2/400/400", alt: "Work sample 2", title: "Work sample 2" },
  { id: "g3", image: "https://picsum.photos/seed/g3/400/400", alt: "Education / cert", title: "Education / cert" },
  { id: "g4", image: "https://picsum.photos/seed/g4/400/400", alt: "Tooling", title: "Stack / tools" },
  { id: "g5", image: "https://picsum.photos/seed/g5/400/400", alt: "Volunteering", title: "Leadership" },
  { id: "g6", image: "https://picsum.photos/seed/g6/400/400", alt: "More", title: "Add more in data.ts" },
];

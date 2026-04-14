import type { FeedPost } from "../data";

export function fileToFeedPost(file: File, parentId: string | null = null): Promise<FeedPost> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(reader.error ?? new Error("read failed"));
    reader.onload = () => {
      const dataUrl = reader.result as string;
      const mime = file.type || "application/octet-stream";
      const isImage = mime.startsWith("image/");
      resolve({
        id: `upload-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
        image: isImage ? dataUrl : "",
        alt: file.name,
        caption: isImage ? `Uploaded image: ${file.name}` : `Uploaded file: ${file.name}`,
        likes: 0,
        comments: 0,
        timeAgo: "Just now",
        uploaded: true,
        mime,
        fileData: isImage ? undefined : dataUrl,
        parentId: parentId ?? null,
      });
    };
    reader.readAsDataURL(file);
  });
}

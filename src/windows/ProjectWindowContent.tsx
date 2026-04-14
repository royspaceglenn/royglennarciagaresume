import type { FeedPost } from "../data";
import { IconFile } from "./winIcons";

type Props = { post: FeedPost; username: string };

function isPdf(post: FeedPost, src: string | undefined): boolean {
  if (!src) return false;
  if (post.mime === "application/pdf") return true;
  return src.toLowerCase().endsWith(".pdf");
}

export function ProjectWindowContent({ post, username }: Props) {
  const src = post.assetUrl || post.fileData || post.image;
  const showImage = Boolean(
    post.image && (post.mime == null || post.mime.startsWith("image/"))
  );
  const pdf = isPdf(post, src) && Boolean(src);

  return (
    <div className="project-win">
      <div className="project-win-media">
        {pdf && src ? (
          <div className="project-win-pdf-wrap">
            <object className="project-pdf-embed" data={src} type="application/pdf" title={post.alt}>
              <div className="project-win-file">
                <IconFile size={80} />
                <p className="project-win-fname">{post.alt}</p>
                <a className="project-win-dl" href={src} target="_blank" rel="noreferrer" download>
                  Open PDF in new tab
                </a>
              </div>
            </object>
            <a className="project-win-dl project-win-dl-bar" href={src} download={post.alt.replace(/[/\\?%*:|"<>]/g, "-") + ".pdf"}>
              Download PDF
            </a>
          </div>
        ) : showImage && post.image ? (
          <img src={post.image} alt={post.alt} loading="lazy" />
        ) : (
          <div className="project-win-file">
            <IconFile size={80} />
            <p className="project-win-fname">{post.alt}</p>
            {src && (
              <a className="project-win-dl" href={src} target="_blank" rel="noreferrer" download={post.alt}>
                Download
              </a>
            )}
          </div>
        )}
      </div>
      <div className="project-win-meta">
        <p className="project-win-user">@{username}</p>
        <p className="project-win-caption">{post.caption}</p>
        <p className="project-win-foot">
          {post.portfolioMeta
            ? `${post.portfolioMeta} · ${post.timeAgo}`
            : `${post.likes.toLocaleString()} likes · ${post.comments} comments · ${post.timeAgo}`}
        </p>
      </div>
    </div>
  );
}

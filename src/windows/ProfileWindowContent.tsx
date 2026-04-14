import type { GridItem, ResumeStat } from "../data";

type Profile = {
  username: string;
  displayName: string;
  headline?: string;
  avatar: string;
  bio: string;
  website: string;
  /** Main resume PDF path (e.g. /resume.pdf). */
  resumeUrl?: string;
  posts: number;
  followers: number;
  following: number;
  resumeStats?: readonly ResumeStat[];
};

type Props = {
  profile: Profile;
  gridItems: GridItem[];
};

export function ProfileWindowContent({ profile: p, gridItems }: Props) {
  const stats: readonly ResumeStat[] =
    p.resumeStats ??
    ([
      { label: "Posts", value: String(p.posts) },
      { label: "Followers", value: p.followers.toLocaleString() },
      { label: "Following", value: String(p.following) },
    ] satisfies ResumeStat[]);

  return (
    <div className="profile-win">
      <div className="profile-win-hero">
        <img src={p.avatar} alt="" width={88} height={88} className="profile-win-avatar" />
        <div>
          <h2 className="profile-win-name">{p.displayName}</h2>
          {p.headline && <p className="profile-win-headline">{p.headline}</p>}
          <p className="profile-win-handle">@{p.username}</p>
          <div className="profile-win-stats">
            {stats.map((s) => (
              <span key={s.label}>
                <strong>{s.value}</strong> {s.label}
              </span>
            ))}
          </div>
        </div>
      </div>
      <div className="profile-win-bio">
        {p.bio.split("\n").map((line, i) => (
          <p key={i}>{line}</p>
        ))}
        <div className="profile-win-links">
          {p.resumeUrl && (
            <a className="profile-resume-link" href={p.resumeUrl} target="_blank" rel="noreferrer">
              Open resume PDF
            </a>
          )}
          <a href={p.website} target="_blank" rel="noreferrer">
            {p.website}
          </a>
        </div>
      </div>
      <h3 className="profile-win-h3">Resume highlights (tiles)</h3>
      <p className="profile-win-hint muted small">Swap images and titles in src/data.ts → gridItems.</p>
      <div className="profile-win-tiles">
        {gridItems.slice(0, 4).map((g) => (
          <div key={g.id} className="profile-win-tile">
            <img src={g.image} alt={g.alt} width={120} height={120} loading="lazy" />
            <span>{g.title}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

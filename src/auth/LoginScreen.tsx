import { useEffect, useState } from "react";
import { profile } from "../data";

type Props = {
  onGuest: () => void;
  onLogin: (password: string) => Promise<boolean>;
};

function lockClock() {
  const d = new Date();
  return {
    time: d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" }),
    date: d.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" }),
  };
}

export function LoginScreen({ onGuest, onLogin }: Props) {
  const [clock, setClock] = useState(lockClock);
  const [password, setPassword] = useState("");
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const t = setInterval(() => setClock(lockClock), 30_000);
    return () => clearInterval(t);
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(false);
    setBusy(true);
    const ok = await onLogin(password);
    setBusy(false);
    if (!ok) setError(true);
  }

  return (
    <div className="login-screen">
      <div className="login-wallpaper" aria-hidden />
      <div className="login-overlay">
        <div className="login-clock">
          <div className="login-time">{clock.time}</div>
          <div className="login-date">{clock.date}</div>
        </div>

        <div className="login-card">
          <img src={profile.avatar} alt="" className="login-avatar" width={96} height={96} />
          <div className="login-name">{profile.displayName}</div>
          <div className="login-sub">Sign in to edit your resume workspace</div>

          <form className="login-form" onSubmit={submit}>
            <label className="visually-hidden" htmlFor="login-pass">
              Password
            </label>
            <input
              id="login-pass"
              type="password"
              className="login-input"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              disabled={busy}
            />
            {error && <p className="login-error">That password did not work. Try again.</p>}
            <button type="submit" className="login-submit" disabled={busy}>
              {busy ? "Signing in…" : "Sign in"}
            </button>
          </form>

          <div className="login-divider" />

          <button type="button" className="login-guest" onClick={onGuest}>
            Viewer only
          </button>
          <p className="login-guest-hint">Preview your resume site read-only (no uploads or saved notes).</p>
        </div>
      </div>
    </div>
  );
}

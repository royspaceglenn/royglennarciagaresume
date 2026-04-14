import { useState } from "react";

type Props = {
  /** Page to show inside the faux browser window. */
  url: string;
};

export function BrowserWindowContent({ url }: Props) {
  const [reloadKey, setReloadKey] = useState(0);

  return (
    <div className="browser-win">
      <div className="browser-chrome">
        <span className="browser-url" title={url}>
          {url}
        </span>
        <div className="browser-chrome-actions">
          <button type="button" className="browser-chrome-btn" onClick={() => setReloadKey((k) => k + 1)}>
            Refresh
          </button>
          <a className="browser-chrome-link" href={url} target="_blank" rel="noreferrer">
            Open in new tab
          </a>
        </div>
      </div>
      <p className="browser-frame-note muted small">
        In-app view. If the page stays blank, the site may block embedding — use Open in new tab.
      </p>
      <iframe
        key={reloadKey}
        className="browser-iframe"
        src={url}
        title="Web content"
        referrerPolicy="no-referrer-when-downgrade"
      />
    </div>
  );
}

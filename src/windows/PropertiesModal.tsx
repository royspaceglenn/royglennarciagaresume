type Row = { k: string; v: string };

type Props = {
  title: string;
  rows: Row[];
  onClose: () => void;
};

export function PropertiesModal({ title, rows, onClose }: Props) {
  return (
    <div className="props-overlay" role="dialog" aria-modal="true" aria-labelledby="props-title">
      <button type="button" className="props-scrim" aria-label="Close" onClick={onClose} />
      <div className="props-panel">
        <h2 id="props-title" className="props-title">
          {title}
        </h2>
        <dl className="props-dl">
          {rows.map((r) => (
            <div key={r.k} className="props-row">
              <dt>{r.k}</dt>
              <dd>{r.v}</dd>
            </div>
          ))}
        </dl>
        <button type="button" className="props-ok" onClick={onClose}>
          OK
        </button>
      </div>
    </div>
  );
}

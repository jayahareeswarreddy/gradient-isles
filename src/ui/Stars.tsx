export function Stars({ n, size }: { n: number; size?: number }) {
  return <span className="stars" style={{ fontSize: size }} aria-label={`${n} of 3 stars`}>{[0, 1, 2].map(i => <span key={i} className={i < n ? '' : 'off'}>★</span>)}</span>;
}

import { useGame } from '../store';

// Placeholder while this level is being built.
export default function Cls3Threshold() {
  const go = useGame(s => s.go);
  return <div style={{ position: 'fixed', inset: 0, display: 'grid', placeItems: 'center' }}><button className="btn" onClick={() => go({ name: 'world' })}>This level is being built. Back to the map</button></div>;
}

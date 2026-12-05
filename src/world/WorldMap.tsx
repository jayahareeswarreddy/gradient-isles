import { useEffect, useMemo, useRef, useState, type ReactElement, type RefObject } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Html, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { BookOpen, Lock, Play, Sparkles, Star, X } from 'lucide-react';
import { LEVELS, LOCKED_REGIONS, REGIONS, levelsOf, type RegionId } from '../curriculum';
import { isAvailable, totalStars, useGame } from '../store';
import { COL, DPR, Cloud, Explorer, FloatingIsland, Flat, Glow, Hut, Post, Tree, World, onSurface, planetGeometry, surfaceNoise, type HeightFn } from '../three/kit';
import { Shroom } from '../three/viz';
import { Stars } from '../ui/Stars';

type PlanetDef = { id: RegionId; R: number; pos: THREE.Vector3; hgt: HeightFn; color: (h: number) => string; water: boolean };
const PLANETS: PlanetDef[] = [
  { id: 'basics', R: 2.6, pos: new THREE.Vector3(-17, -1, 9), water: true, hgt: d => surfaceNoise(d) * 0.7 + 0.08 - 0.22 * Math.max(0, Math.sin(d.z * 5 + d.y * 2)), color: h => (h < 0.03 ? COL.sand : COL.grass) },
  { id: 'data', R: 3, pos: new THREE.Vector3(-9, 0, 3), water: true, hgt: d => surfaceNoise(d) * 0.8 + 0.06 - 0.3 * Math.max(0, Math.sin(d.x * 4 + d.y * 3)), color: h => (h < 0.03 ? COL.sand : COL.grassLight) },
  { id: 'regression', R: 3.6, pos: new THREE.Vector3(0, 2.2, -4), water: true, hgt: d => 0.05 + surfaceNoise(d) * 0.5 + 0.38 * Math.abs(Math.sin(d.x * 3) * Math.sin(d.z * 3 + 0.5)) - 0.25 * Math.max(0, Math.cos(d.y * 9)), color: h => (h < 0.02 ? COL.sand : h > 0.3 ? COL.grassLight : COL.grass) },
  { id: 'classification', R: 3.2, pos: new THREE.Vector3(9, 0, 3), water: false, hgt: d => 0.12 + surfaceNoise(d) * 0.6, color: () => '#3E7F4A' },
];
const dirAt = (lon: number, lat: number) => new THREE.Vector3(Math.cos(lat) * Math.cos(lon), Math.sin(lat), Math.cos(lat) * Math.sin(lon));
// Labels render into this fixed layer. Without a stable target, drei's Html moves each label once the
// canvas connects its events, and the late unmount of the first root blanks a label (Basecamp's name went missing).
type Layer = RefObject<HTMLDivElement>;

const OVERVIEW = { p: new THREE.Vector3(-6, 14, 35), t: new THREE.Vector3(-6, 1.5, 1) };   // wide enough that Basecamp and its name stay on screen

function Planet({ def, available, selected, onSelect, done, layer }: { def: PlanetDef; available: boolean; selected: boolean; onSelect: () => void; done: number; layer: Layer }) {
  const geo = useMemo(() => planetGeometry(def.R, 14, def.hgt, available ? def.color : () => '#8B93A3'), [def, available]);
  const [hover, setHover] = useState(false);
  const region = REGIONS.find(r => r.id === def.id)!;
  const place = (lon: number, lat: number, lift = 0) => onSurface(def.R, def.hgt, dirAt(lon, lat), lift);
  const decor = useMemo(() => {
    if (def.id === 'basics') {
      const top = place(0.4, 1.2);
      return (
        <group position={top.position} quaternion={top.quaternion}>
          <Hut scale={0.8} position={[0.7, 0, -0.5]} />
          <mesh position={[-0.2, 0.9, -0.3]}><cylinderGeometry args={[0.05, 0.06, 1.8, 6]} /><Flat color="#6B4A2B" /></mesh>
          <mesh position={[-0.2, 1.9, -0.3]}><octahedronGeometry args={[0.28]} /><Glow color={COL.white} intensity={2.4} /></mesh>
          <Explorer position={[-0.7, 0, 0.5]} />
        </group>
      );
    }
    if (def.id === 'data') {
      const top = place(-1.2, 1.15);
      return (
        <group position={top.position} quaternion={top.quaternion}>
          <Hut scale={0.9} position={[0.6, 0, -0.4]} />
          {[0, 1, 2, 3, 4, 5].map(i => <DataCube key={i} i={i} />)}
        </group>
      );
    }
    if (def.id === 'regression') {
      const top = place(1.4, 1.2, 0.25);
      const pts = Array.from({ length: 10 }, (_, i) => [-1.7 + i * 0.38, 0.3 + i * 0.16 + Math.sin(i * 2.7) * 0.25] as const);
      return (
        <group position={top.position} quaternion={top.quaternion}>
          <mesh position={[0, 1.05, 0]} rotation={[0, 0, Math.atan2(1.5, 3.4) - Math.PI / 2]}><cylinderGeometry args={[0.05, 0.05, 3.7, 8]} /><Glow color={COL.model} /></mesh>
          {pts.map(([x, y], i) => <mesh key={i} position={[x, y, 0]}><sphereGeometry args={[0.09, 10, 8]} /><Glow color={COL.white} intensity={1.8} /></mesh>)}
        </group>
      );
    }
    const n = new THREE.Vector3(0.55, 0.75, 0.35).normalize();
    const items: ReactElement[] = [];
    for (let i = 0; i < 70; i++) {
      const d = new THREE.Vector3().randomDirection(); const s = d.dot(n);
      if (Math.abs(s) < 0.12) continue;
      const p = onSurface(def.R, def.hgt, d);
      items.push(i % 3 === 0
        ? <Shroom key={i} position={p.position} quaternion={p.quaternion} scale={1.6} color={s > 0 ? COL.classB : COL.classA} />
        : <Tree key={i} position={p.position} quaternion={p.quaternion} s={0.6} color={i % 2 ? COL.forest : '#1F5C35'} />);
    }
    return (
      <>
        {items}
        <mesh quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), n)}><torusGeometry args={[def.R + 0.35, 0.05, 8, 120]} /><Glow color={COL.param} /></mesh>
      </>
    );
  }, [def]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <group position={def.pos}>
      <mesh geometry={geo} castShadow receiveShadow
        onClick={e => { e.stopPropagation(); onSelect(); }}
        onPointerOver={e => { e.stopPropagation(); setHover(true); document.body.style.cursor = 'pointer'; }}
        onPointerOut={() => { setHover(false); document.body.style.cursor = ''; }}>
        <meshStandardMaterial vertexColors flatShading roughness={0.9} emissive={hover || selected ? '#1E3A5F' : '#000'} />
      </mesh>
      {def.water && <mesh><icosahedronGeometry args={[def.R + 0.01, 8]} /><meshStandardMaterial color="#38BDF8" transparent opacity={0.82} flatShading roughness={0.2} /></mesh>}
      {available && decor}
      <Html position={[0, def.R + 1.9, 0]} center zIndexRange={[10, 0]} portal={layer}>
        <div className={`planet-label${available ? '' : ' locked'}`}>
          <b>{!available && <Lock size={14} style={{ verticalAlign: -1, marginRight: 4 }} />}{region.name}</b>
          <span>{available ? `${done}/3 levels · ${region.subtitle}` : 'Finish the previous island'}</span>
        </div>
      </Html>
    </group>
  );
}

function DataCube({ i }: { i: number }) {
  const ref = useRef<THREE.Mesh>(null);
  const base = useMemo(() => ({ x: Math.cos(i * 1.7) * 1.1, z: Math.sin(i * 2.3) * 1, y: 1.1 + (i % 3) * 0.4, ph: i * 1.3 }), [i]);
  const color = [COL.model, COL.warn, COL.param, COL.classB][i % 4];
  useFrame(({ clock }) => { const m = ref.current; if (!m) return; const t = clock.elapsedTime + base.ph; m.position.y = base.y + Math.sin(t * 1.5) * 0.18; m.rotation.x = m.rotation.y = t * 0.8; });
  return <mesh ref={ref} position={[base.x, base.y, base.z]}><boxGeometry args={[0.22, 0.22, 0.22]} /><Glow color={color} intensity={1.6} /></mesh>;
}

function Bridge({ a, b }: { a: THREE.Vector3; b: THREE.Vector3 }) {
  const { planks, ropes } = useMemo(() => {
    const mid = a.clone().lerp(b, 0.5); mid.y -= 0.7;
    const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
    const n = Math.floor(a.distanceTo(b) * 2.4);
    const planks = Array.from({ length: n + 1 }, (_, i) => {
      const p = curve.getPoint(i / n), t = curve.getTangent(i / n);
      const o = new THREE.Object3D(); o.position.copy(p); o.lookAt(p.clone().add(t));
      return { p: p.toArray() as [number, number, number], q: o.quaternion.clone() };
    });
    const perp = new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3(0, 1, 0)).normalize();
    const ropes = [-1, 1].map(s => new THREE.BufferGeometry().setFromPoints(curve.getPoints(40).map(p => p.clone().addScaledVector(perp, 0.45 * s).add(new THREE.Vector3(0, 0.35, 0)))));
    return { planks, ropes };
  }, [a, b]);
  return (
    <group>
      {planks.map((pl, i) => <mesh key={i} position={pl.p} quaternion={pl.q} castShadow><boxGeometry args={[0.9, 0.07, 0.26]} /><Flat color="#8A6A4A" /></mesh>)}
      {ropes.map((g, i) => <primitive key={i} object={new THREE.Line(g, new THREE.LineBasicMaterial({ color: '#5B4632' }))} />)}
    </group>
  );
}

function LockedPlanet({ pos, name, layer }: { pos: [number, number, number]; name: string; layer: Layer }) {
  const geo = useMemo(() => planetGeometry(2.6, 8, d => surfaceNoise(d) * 0.5, () => '#9AA3B2'), []);
  return (
    <group position={pos}>
      <mesh geometry={geo}><meshStandardMaterial vertexColors flatShading roughness={1} /></mesh>
      <Html position={[0, 3.8, 0]} center zIndexRange={[10, 0]} portal={layer}>
        <div className="planet-label locked"><b><Lock size={13} style={{ verticalAlign: -1, marginRight: 4 }} />{name}</b><span>coming soon</span></div>
      </Html>
    </group>
  );
}

function Fly({ target }: { target: RegionId | null }) {
  const camera = useThree(s => s.camera);
  const controls = useThree(s => s.controls) as unknown as { target: THREE.Vector3; update: () => void } | null;
  const anim = useRef(1);
  const goal = useMemo(() => {
    const p = PLANETS.find(pl => pl.id === target);
    if (!p) return OVERVIEW;
    return { p: p.pos.clone().add(new THREE.Vector3(-2.5, 3.2, 10.5)), t: p.pos.clone().add(new THREE.Vector3(1.6, 0.4, 0)) };
  }, [target]);
  useEffect(() => { anim.current = 1; }, [goal]);
  useFrame((_, dt) => {
    if (!controls || anim.current <= 0) return;
    const k = 1 - Math.pow(0.004, dt);
    camera.position.lerp(goal.p, k); controls.target.lerp(goal.t, k); controls.update();
    if (camera.position.distanceTo(goal.p) < 0.03) anim.current = 0;
  });
  return null;
}

function Clouds() {
  const items = useMemo(() => Array.from({ length: 14 }, () => ({ x0: Math.random() * 64 - 32, y: Math.random() * 16 - 8, z: -8 - Math.random() * 24, sp: 0.3 + Math.random() * 0.5, s: 0.8 + Math.random() })), []);
  const refs = useRef<(THREE.Group | null)[]>([]);
  useFrame(({ clock }) => items.forEach((c, i) => { const g = refs.current[i]; if (g) g.position.x = ((c.x0 + clock.elapsedTime * c.sp + 32) % 64) - 32; }));
  return <>{items.map((c, i) => <group key={i} ref={el => { refs.current[i] = el; }} position={[c.x0, c.y, c.z]}><Cloud scale={c.s} /></group>)}</>;
}

function Moons() {
  const ref = useRef<THREE.Group>(null);
  useFrame((_, dt) => { if (ref.current) ref.current.rotation.y += dt * 0.15; });
  return (
    <group position={[0, 2.2, -4]} ref={ref}>
      {[0, Math.PI].map((a, i) => (
        <group key={i} position={[Math.cos(a) * 6.2, 1, Math.sin(a) * 6.2]}>
          <FloatingIsland r={0.6} depth={0.9} />
          <mesh position={[0, 0.55, 0]}><octahedronGeometry args={[0.24]} /><Glow color={COL.warn} intensity={2} /></mesh>
        </group>
      ))}
    </group>
  );
}

export function WorldMap() {
  const { progress, route, go, seenIntro, dismissIntro } = useGame();
  const initial = route.name === 'world' && route.focus ? (route.focus as RegionId) : null;
  const [sel, setSel] = useState<RegionId | null>(initial);
  const labels = useRef<HTMLDivElement>(null!);
  const avail = (r: RegionId) => isAvailable(progress, levelsOf(r)[0].id);
  const doneIn = (r: RegionId) => levelsOf(r).filter(l => progress[l.id]?.done).length;
  const doneAll = LEVELS.filter(l => progress[l.id]?.done).length;
  const region = REGIONS.find(r => r.id === sel);
  const bridgeA = (a: PlanetDef, b: PlanetDef) => { const d = b.pos.clone().sub(a.pos).normalize(); return [a.pos.clone().addScaledVector(d, a.R + 0.1), b.pos.clone().addScaledVector(d, -b.R - 0.1)] as const; };
  const [b0, b1, b2] = [bridgeA(PLANETS[0], PLANETS[1]), bridgeA(PLANETS[1], PLANETS[2]), bridgeA(PLANETS[2], PLANETS[3])];

  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k);
  }, []);

  // keep the open island in the URL (without reloading the scene) so a refresh comes back to it
  const pick = (r: RegionId) => { setSel(r); dismissIntro(); history.replaceState(null, '', `#/island/${r}`); };
  const close = () => { setSel(null); history.replaceState(null, '', '#/'); };

  return (
    <>
      <div style={{ position: 'fixed', inset: 0 }}>
        <Canvas shadows dpr={DPR} camera={{ position: OVERVIEW.p.toArray(), fov: 45, near: 0.1, far: 600 }} onPointerMissed={close}
          onCreated={({ gl }) => { gl.toneMapping = THREE.ACESFilmicToneMapping; }} aria-label="World map">
          <World />
          {PLANETS.map(p => <Planet key={p.id} def={p} available={avail(p.id)} selected={sel === p.id} done={doneIn(p.id)} onSelect={() => pick(p.id)} layer={labels} />)}
          <Bridge a={b0[0]} b={b0[1]} />
          <Bridge a={b1[0]} b={b1[1]} />
          <Bridge a={b2[0]} b={b2[1]} />
          <Moons />
          <LockedPlanet pos={[-17, 7, -20]} name={LOCKED_REGIONS[0]} layer={labels} />
          <LockedPlanet pos={[17, 8, -22]} name={LOCKED_REGIONS[1]} layer={labels} />
          <LockedPlanet pos={[0, 12, -30]} name={LOCKED_REGIONS[2]} layer={labels} />
          <Clouds />
          <OrbitControls makeDefault enableDamping enablePan={false} minDistance={8} maxDistance={40} maxPolarAngle={1.5} autoRotate={!sel} autoRotateSpeed={0.25} />
          <Fly target={sel} />
          <Post bloom={0.5} />
        </Canvas>
        <div ref={labels} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }} />
      </div>

      <header className="topbar">
        <div className="brand panel">
          <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden><circle cx="16" cy="16" r="14" fill="#123E73" /><path d="M6 22 L26 9" stroke="#22D3EE" strokeWidth="3" strokeLinecap="round" /><circle cx="10" cy="17" r="2.2" fill="#E6EDF7" /><circle cx="16" cy="16" r="2.2" fill="#E6EDF7" /><circle cx="22" cy="11" r="2.2" fill="#E6EDF7" /></svg>
          <div><b>Gradient Isles</b><small>Learn machine learning by playing</small></div>
        </div>
        <div className="spacer" />
        <div className="stat panel" title="Stars earned"><Star size={18} color="#FACC15" fill="#FACC15" />{totalStars(progress)}<span className="muted">/ {LEVELS.length * 3}</span></div>
        <div className="stat panel" title="Lessons finished"><Sparkles size={18} color="#22D3EE" />{doneAll}<span className="muted">/ {LEVELS.length}</span></div>
        <button className="btn panel" onClick={() => go({ name: 'notebook' })}><BookOpen size={18} />My notebook</button>
      </header>

      {region && (
        <aside className="region-card panel" aria-label={region.name}>
          <div style={{ display: 'flex', alignItems: 'start' }}>
            <div style={{ flex: 1 }}>
              <div className="eyebrow" style={{ color: region.accent }}>Island {REGIONS.indexOf(region) + 1} of {REGIONS.length}</div>
              <h2>{region.name}</h2>
              <div className="muted">{region.subtitle}</div>
            </div>
            <button className="btn icon-btn sm" onClick={close} aria-label="Close"><X size={18} /></button>
          </div>
          {levelsOf(region.id).map(l => {
            const ok = isAvailable(progress, l.id); const p = progress[l.id];
            return (
              <button key={l.id} className="level-row" disabled={!ok} onClick={() => go({ name: 'level', id: l.id })}>
                <span className={`num${p?.done ? (p.skipped ? ' skip' : ' done') : ''}`}>{ok ? l.n : <Lock size={15} />}</span>
                <span className="t"><b>{l.title}</b><span className="tp">{l.topic}</span><small>{l.tagline}</small></span>
                {p?.skipped ? <span className="skipped">Skipped</span> : p?.done ? <Stars n={p.stars} /> : ok ? <Play size={18} color="#22D3EE" /> : null}
              </button>
            );
          })}
        </aside>
      )}

      {!seenIntro && !sel && (
        <div className="intro panel">
          <div style={{ flex: 1 }}>
            <h3 style={{ fontSize: 18 }}>Welcome, explorer.</h3>
            <p>Start from zero at <b style={{ color: '#E6EDF7' }}>Basecamp</b> (what ML is and its types), then learn data, regression and classification by <b style={{ color: '#E6EDF7' }}>doing</b> them. Your notes and formulas fill in as you play.</p>
          </div>
          <button className="btn primary" onClick={() => pick('basics')}>Start at Basecamp</button>
        </div>
      )}
    </>
  );
}

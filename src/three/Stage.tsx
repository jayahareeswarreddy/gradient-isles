import { createContext, useContext, useMemo, useRef, useState, type ComponentProps, type ReactNode, type RefObject } from 'react';
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { Html, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { COL, DPR, SMALL_SCREEN, Explorer, Flat, Glow, Post, Tree, World, planetGeometry, type HeightFn } from './kit';

export type Theme = 'shore' | 'valley' | 'forest';
const R = 16;
const GROUND: Record<Theme, { hgt: HeightFn; color: (h: number) => string; tree: string[] }> = {
  shore: { hgt: d => 0.05 + 0.12 * Math.sin(d.x * 9 + 1) * Math.cos(d.z * 8) - 0.3 * Math.max(0, Math.sin(d.x * 6 + d.z * 4)), color: h => (h < 0.02 ? COL.sand : COL.grassLight), tree: [COL.grass] },
  valley: { hgt: d => 0.1 + 0.12 * Math.sin(d.x * 9 + 1) * Math.cos(d.z * 8) + 0.6 * Math.abs(Math.sin(d.x * 5) * Math.sin(d.z * 5 + 0.5)), color: h => (h > 0.45 ? COL.grassLight : COL.grass), tree: [COL.forest] },
  forest: { hgt: d => 0.15 + 0.15 * Math.sin(d.x * 9 + 1) * Math.cos(d.z * 8), color: () => '#3E7F4A', tree: [COL.forest, '#1F5C35', '#3B7D2E'] },
};

/** Board space: the glass board covers world x ∈ [-5, 5], y ∈ [0.9, 8.1] at z = 0. */
export const BOARD = { x0: -5, x1: 5, y0: 0.9, y1: 8.1 };
export function boardMap(xd: [number, number], yd: [number, number]) {
  const sx = (BOARD.x1 - BOARD.x0) / (xd[1] - xd[0]), sy = (BOARD.y1 - BOARD.y0) / (yd[1] - yd[0]);
  return {
    X: (x: number) => BOARD.x0 + (x - xd[0]) * sx,
    Y: (y: number) => BOARD.y0 + (y - yd[0]) * sy,
    x: (X: number) => xd[0] + (X - BOARD.x0) / sx,
    y: (Y: number) => yd[0] + (Y - BOARD.y0) / sy,
    xd, yd,
  };
}
export type BoardMap = ReturnType<typeof boardMap>;

// Board labels render into a fixed layer next to the canvas, so drei's Html never swaps its target
// (that swap blanked labels and threw removeChild errors when leaving a level).
const LabelLayer = createContext<RefObject<HTMLDivElement> | undefined>(undefined);
/** drei Html that renders into the stage's label layer. Use it for every HTML label inside a Stage. */
export function Label(props: Omit<ComponentProps<typeof Html>, 'portal'>) {
  return <Html {...props} portal={useContext(LabelLayer)} />;
}

function Ground({ theme }: { theme: Theme }) {
  const t = GROUND[theme];
  const geo = useMemo(() => {
    // flatten the very top so the arena sits level
    const h: HeightFn = d => { const f = Math.max(0, (d.y - 0.93) / 0.07); return t.hgt(d) * (1 - f) + 0.1 * f; };
    return planetGeometry(R, 34, h, t.color);
  }, [t]);
  const trees = useMemo(() => {
    const out: { p: THREE.Vector3; q: THREE.Quaternion; c: string; s: number }[] = [];
    for (let i = 0; i < 160 && out.length < 70; i++) {
      const d = new THREE.Vector3().randomDirection(); if (d.y < 0.75 || d.y > 0.955) continue;
      out.push({ p: d.clone().multiplyScalar(R + t.hgt(d)).add(new THREE.Vector3(0, -R, 0)), q: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d), c: t.tree[out.length % t.tree.length], s: 0.8 + Math.random() * 0.5 });
    }
    return out;
  }, [t]);
  return (
    <>
      <mesh geometry={geo} position={[0, -R, 0]} receiveShadow><meshStandardMaterial vertexColors flatShading roughness={0.9} /></mesh>
      {theme === 'shore' && <mesh position={[0, -R, 0]}><icosahedronGeometry args={[R + 0.01, 14]} /><meshStandardMaterial color="#38BDF8" transparent opacity={0.8} flatShading roughness={0.2} /></mesh>}
      {trees.map((tr, i) => <Tree key={i} position={tr.p} quaternion={tr.q} color={tr.c} s={tr.s} />)}
    </>
  );
}

function Arena() {
  return (
    <group>
      <mesh position={[0, 0.3, 0]} castShadow receiveShadow><cylinderGeometry args={[6.6, 7, 0.6, 28]} /><Flat color="#7C8696" /></mesh>
      <mesh position={[0, 0.62, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[6.6, 0.06, 8, 90]} /><Glow color={COL.model} intensity={1.8} /></mesh>
    </group>
  );
}

/** Glass board with grid and axis labels. */
export function Board({ xLabel, yLabel, grid = [10, 8] }: { xLabel: string; yLabel: string; grid?: [number, number] }) {
  const lines = useMemo(() => {
    const p: number[] = [];
    for (let i = 0; i <= grid[0]; i++) { const x = BOARD.x0 + (i / grid[0]) * (BOARD.x1 - BOARD.x0); p.push(x, BOARD.y0, -0.12, x, BOARD.y1, -0.12); }
    for (let j = 0; j <= grid[1]; j++) { const y = BOARD.y0 + (j / grid[1]) * (BOARD.y1 - BOARD.y0); p.push(BOARD.x0, y, -0.12, BOARD.x1, y, -0.12); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); return g;
  }, [grid]);
  return (
    <group>
      <mesh position={[0, (BOARD.y0 + BOARD.y1) / 2, -0.16]}>
        <planeGeometry args={[BOARD.x1 - BOARD.x0 + 0.8, BOARD.y1 - BOARD.y0 + 0.8]} />
        <meshStandardMaterial color="#0A1426" transparent opacity={0.72} roughness={0.35} />
      </mesh>
      <lineSegments geometry={lines}><lineBasicMaterial color="#94A3B8" transparent opacity={0.22} /></lineSegments>
      <Label position={[BOARD.x1 - 0.2, BOARD.y0 - 0.45, 0]} center zIndexRange={[5, 0]}><div className="axis-label" style={axisStyle}>{xLabel} →</div></Label>
      <Label position={[BOARD.x0 + 0.1, BOARD.y1 + 0.45, 0]} center zIndexRange={[5, 0]}><div className="axis-label" style={axisStyle}>↑ {yLabel}</div></Label>
    </group>
  );
}
const axisStyle: React.CSSProperties = { font: '600 13px Outfit, sans-serif', color: '#E2E8F0', whiteSpace: 'nowrap', textShadow: '0 1px 6px #000', pointerEvents: 'none' };

/** A glowing orb you can drag on the board plane. onDrag receives world (X, Y). */
export function Handle({ position, onDrag, color = COL.warn, size = SMALL_SCREEN ? 0.48 : 0.3 }: { position: [number, number, number]; onDrag: (X: number, Y: number) => void; color?: string; size?: number }) {
  const controls = useThree(s => s.controls) as unknown as { enabled: boolean } | null;
  const [hover, setHover] = useState(false);
  const [down, setDown] = useState(false);
  const ref = useRef<THREE.Mesh>(null);
  const plane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), []);
  const hit = useMemo(() => new THREE.Vector3(), []);
  useFrame(({ clock }) => { if (ref.current) ref.current.scale.setScalar((hover || down ? 1.25 : 1) + Math.sin(clock.elapsedTime * 4) * 0.06); });
  return (
    <mesh ref={ref} position={position}
      onPointerOver={e => { e.stopPropagation(); setHover(true); document.body.style.cursor = 'grab'; }}
      onPointerOut={() => { setHover(false); if (!down) document.body.style.cursor = ''; }}
      onPointerDown={(e: ThreeEvent<PointerEvent>) => { e.stopPropagation(); (e.target as Element).setPointerCapture(e.pointerId); setDown(true); if (controls) controls.enabled = false; document.body.style.cursor = 'grabbing'; }}
      onPointerUp={(e: ThreeEvent<PointerEvent>) => { (e.target as Element).releasePointerCapture(e.pointerId); setDown(false); if (controls) controls.enabled = true; document.body.style.cursor = hover ? 'grab' : ''; }}
      onPointerMove={(e: ThreeEvent<PointerEvent>) => { if (!down) return; if (e.ray.intersectPlane(plane, hit)) onDrag(hit.x, hit.y); }}>
      <sphereGeometry args={[size, 24, 16]} />
      <Glow color={color} intensity={2.6} />
    </mesh>
  );
}

/** Thin glowing segment between two board-space points. */
export function Segment({ a, b, color = COL.model, r = 0.055, glow = 2.4 }: { a: [number, number]; b: [number, number]; color?: string; r?: number; glow?: number }) {
  const { pos, quat, len } = useMemo(() => {
    const A = new THREE.Vector3(a[0], a[1], 0), B = new THREE.Vector3(b[0], b[1], 0), d = B.clone().sub(A);
    return { pos: A.clone().addScaledVector(d, 0.5), len: Math.max(d.length(), 1e-4), quat: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()) };
  }, [a[0], a[1], b[0], b[1]]);
  return <mesh position={pos} quaternion={quat}><cylinderGeometry args={[r, r, len, 10]} /><Glow color={color} intensity={glow} /></mesh>;
}

/** Polyline through many board-space points (for curves). */
export function Curve({ pts, color = COL.model, r = 0.05 }: { pts: [number, number][]; color?: string; r?: number }) {
  const geo = useMemo(() => {
    const v = pts.map(p => new THREE.Vector3(p[0], p[1], 0));
    if (v.length < 2) return null;
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(v), Math.max(8, v.length * 2), r, 8, false);
  }, [pts, r]);
  if (!geo) return null;
  return <mesh geometry={geo}><Glow color={color} intensity={2.4} /></mesh>;
}

function CameraRig({ focus }: { focus: boolean }) {
  const camera = useThree(s => s.camera);
  const controls = useThree(s => s.controls) as unknown as { target: THREE.Vector3; enabled: boolean; update: () => void } | null;
  const anim = useRef(0);
  const last = useRef(focus);
  const goal = useMemo(() => (focus ? { p: new THREE.Vector3(0, 4.5, 11.2), t: new THREE.Vector3(0, 4.5, 0) } : { p: new THREE.Vector3(2.2, 6.4, 16.5), t: new THREE.Vector3(0, 3.8, 0) }), [focus]);
  if (last.current !== focus) { last.current = focus; anim.current = 1; }
  useFrame((_, dt) => {
    if (!controls) return;
    controls.enabled = !focus;
    if (anim.current <= 0) return;
    const k = 1 - Math.pow(0.002, dt);
    camera.position.lerp(goal.p, k); controls.target.lerp(goal.t, k); controls.update();
    if (camera.position.distanceTo(goal.p) < 0.02) anim.current = 0;
  });
  return null;
}

/** Full 3D level scene. Children are placed in world space on the board. */
export function Stage({ theme, focus, children, explorer = true }: { theme: Theme; focus: boolean; children: ReactNode; explorer?: boolean }) {
  const labels = useRef<HTMLDivElement>(null!);
  return (
    <LabelLayer.Provider value={labels}>
    <Canvas shadows dpr={DPR} camera={{ position: [2.2, 6.4, 16.5], fov: 42, near: 0.1, far: 600 }} gl={{ antialias: true }}
      onCreated={({ gl }) => { gl.toneMapping = THREE.ACESFilmicToneMapping; }} aria-label="3D level">
      <World shadow={14} fogNear={focus ? 18 : 34} fogFar={focus ? 50 : 95} />
      <Ground theme={theme} />
      <Arena />
      {explorer && <Explorer position={[-5.8, 0.6, 2.4]} rotation={[0, 0.55, 0]} />}
      {children}
      <OrbitControls makeDefault enableDamping target={[0, 3.8, 0]} minPolarAngle={0.6} maxPolarAngle={1.45} minAzimuthAngle={-0.75} maxAzimuthAngle={0.75} minDistance={8} maxDistance={26} />
      <CameraRig focus={focus} />
      <Post />
    </Canvas>
    <div ref={labels} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }} />
    </LabelLayer.Provider>
  );
}

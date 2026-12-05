import { Suspense, lazy, useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree, type ThreeElements } from '@react-three/fiber';
import * as THREE from 'three';

export const COL = {
  model: '#22D3EE', param: '#A3E635', err: '#EF4444', warn: '#FACC15', ok: '#22C55E',
  classA: '#22D3EE', classB: '#FB923C', white: '#F1F5F9',
  grass: '#4E9F57', grassLight: '#7FBF6A', forest: '#2F7D45', sand: '#E2D3A8', rock: '#5E5B66', trunk: '#6B4A2B',
};

// ---------- sky, light, post ----------
function gradientTexture(stops: [number, string][]) {
  const c = document.createElement('canvas'); c.width = 2; c.height = 512;
  const g = c.getContext('2d')!; const gr = g.createLinearGradient(0, 0, 0, 512);
  stops.forEach(([o, col]) => gr.addColorStop(o, col)); g.fillStyle = gr; g.fillRect(0, 0, 2, 512);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

/** Blue-hour sky: deep navy to clear horizon. */
export function World({ fogNear = 34, fogFar = 95, shadow = 22 }: { fogNear?: number; fogFar?: number; shadow?: number }) {
  const scene = useThree(s => s.scene);
  useEffect(() => {
    const tex = gradientTexture([[0, '#061230'], [0.45, '#123E73'], [0.78, '#3E8FC2'], [1, '#BFE3F0']]);
    scene.background = tex; scene.fog = new THREE.Fog('#7FB4D3', fogNear, fogFar);
    return () => { tex.dispose(); scene.background = null; scene.fog = null; };
  }, [scene, fogNear, fogFar]);
  return (
    <>
      <hemisphereLight args={['#D6EBFF', '#1B2A3A', 1.15]} />
      <directionalLight position={[-12, 18, 12]} intensity={2.6} color="#FFF4E0" castShadow
        shadow-mapSize={SMALL_SCREEN ? [1024, 1024] : [2048, 2048]} shadow-camera-left={-shadow} shadow-camera-right={shadow}
        shadow-camera-top={shadow} shadow-camera-bottom={-shadow} shadow-camera-far={80} shadow-bias={-0.0004} />
      <mesh position={[-42, 14, -64]}><sphereGeometry args={[3.2, 32, 16]} /><meshBasicMaterial color="#F4FBFF" fog={false} /></mesh>
      <Motes />
    </>
  );
}

/** Phones and small screens: lower resolution, no post-processing, bigger touch targets. */
export const SMALL_SCREEN = typeof window !== 'undefined' && window.matchMedia('(max-width: 900px), (pointer: coarse)').matches;
export const DPR: [number, number] = SMALL_SCREEN ? [1, 1.25] : [1, 1.5];

const PostFx = lazy(() => import('./post'));
export function Post({ bloom = 0.55 }: { bloom?: number }) {
  if (SMALL_SCREEN) return null;
  return <Suspense fallback={null}><PostFx bloom={bloom} /></Suspense>;
}

function Motes() {
  const ref = useRef<THREE.Points>(null);
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry(); const p = new Float32Array(220 * 3);
    for (let i = 0; i < 220; i++) p.set([(Math.random() - 0.5) * 50, Math.random() * 16 - 2, (Math.random() - 0.5) * 50], i * 3);
    g.setAttribute('position', new THREE.BufferAttribute(p, 3)); return g;
  }, []);
  useFrame((_, dt) => { if (ref.current) ref.current.rotation.y += dt * 0.01; });
  return <points ref={ref} geometry={geo}><pointsMaterial color="#E0F2FE" size={0.08} transparent opacity={0.8} depthWrite={false} blending={THREE.AdditiveBlending} /></points>;
}

// ---------- materials ----------
export const Glow = ({ color, intensity = 2.2 }: { color: string; intensity?: number }) =>
  <meshStandardMaterial color={color} emissive={color} emissiveIntensity={intensity} toneMapped={false} />;
export const Flat = ({ color, rough = 0.85 }: { color: string; rough?: number }) =>
  <meshStandardMaterial color={color} flatShading roughness={rough} />;

// ---------- geometry helpers ----------
const hn = (x: number, y: number, z: number) => { const s = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453; return s - Math.floor(s); };
export function jitter<T extends THREE.BufferGeometry>(geo: T, amt: number, keepAbove?: number): T {
  const p = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    if (keepAbove !== undefined && y > keepAbove) continue;
    const kx = Math.round(x * 100) / 100, ky = Math.round(y * 100) / 100, kz = Math.round(z * 100) / 100;
    p.setXYZ(i, x + (hn(kx, ky, kz) - 0.5) * amt, y + (hn(kz, kx, ky) - 0.5) * amt, z + (hn(ky, kz, kx) - 0.5) * amt);
  }
  geo.computeVertexNormals(); return geo;
}

export type HeightFn = (d: THREE.Vector3) => number;
export function planetGeometry(R: number, detail: number, hgt: HeightFn, colorOf: (h: number, d: THREE.Vector3) => string) {
  const geo = new THREE.IcosahedronGeometry(R, detail);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const cols = new Float32Array(pos.count * 3); const v = new THREE.Vector3(); const col = new THREE.Color();
  for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i).normalize(); v.multiplyScalar(R + hgt(v)); pos.setXYZ(i, v.x, v.y, v.z); }
  for (let i = 0; i < pos.count; i += 3) {
    const c = new THREE.Vector3(); for (let k = 0; k < 3; k++) c.add(v.fromBufferAttribute(pos, i + k));
    c.divideScalar(3); const h = c.length() - R; c.normalize(); col.set(colorOf(h, c));
    for (let k = 0; k < 3; k++) cols.set([col.r, col.g, col.b], (i + k) * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(cols, 3)); geo.computeVertexNormals();
  return geo;
}
export const surfaceNoise: HeightFn = d => 0.1 * Math.sin(d.x * 5 + 1) * Math.cos(d.z * 4) + 0.06 * Math.sin(d.y * 7);
const UP = new THREE.Vector3(0, 1, 0);
/** Position + quaternion that stand an object upright on a planet surface. */
export function onSurface(R: number, hgt: HeightFn, dir: THREE.Vector3, lift = 0) {
  const d = dir.clone().normalize();
  return { position: d.clone().multiplyScalar(R + hgt(d) + lift), quaternion: new THREE.Quaternion().setFromUnitVectors(UP, d) };
}

// ---------- props ----------
export function Tree({ color = COL.forest, s = 1, ...rest }: { color?: string; s?: number } & ThreeElements['group']) {
  return (
    <group {...rest}>
      <mesh position={[0, 0.25 * s, 0]} castShadow><cylinderGeometry args={[0.08 * s, 0.1 * s, 0.5 * s, 5]} /><Flat color={COL.trunk} /></mesh>
      <mesh position={[0, 0.85 * s, 0]} castShadow receiveShadow><coneGeometry args={[0.45 * s, 0.9 * s, 6]} /><Flat color={color} /></mesh>
      <mesh position={[0, 1.25 * s, 0]} castShadow><coneGeometry args={[0.32 * s, 0.7 * s, 6]} /><Flat color={color} /></mesh>
    </group>
  );
}
export function Cloud({ scale = 1, ...rest }: { scale?: number } & ThreeElements['group']) {
  const parts = useMemo(() => Array.from({ length: 5 }, (_, i) => ({ r: (0.5 + Math.random() * 0.5) * scale, p: [(i * 0.7 - 1.4) * scale, (Math.random() * 0.5 - 0.2) * scale, (Math.random() * 0.6 - 0.3) * scale] as [number, number, number] })), [scale]);
  return <group {...rest}>{parts.map((c, i) => <mesh key={i} position={c.p}><icosahedronGeometry args={[c.r, 0]} /><Flat color="#F8FAFC" rough={1} /></mesh>)}</group>;
}
export function Hut(props: ThreeElements['group']) {
  return (
    <group {...props}>
      <mesh position={[0, 0.3, 0]} castShadow><boxGeometry args={[0.8, 0.6, 0.8]} /><Flat color="#E9D8B4" /></mesh>
      <mesh position={[0, 0.87, 0]} rotation={[0, Math.PI / 4, 0]} castShadow><coneGeometry args={[0.7, 0.55, 4]} /><Flat color="#3B5B7A" /></mesh>
    </group>
  );
}
/** The explorer: blue jacket, backpack, glowing visor. */
export function Explorer({ bounce = true, ...props }: { bounce?: boolean } & ThreeElements['group']) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => { if (ref.current && bounce) ref.current.position.y = Math.abs(Math.sin(clock.elapsedTime * 2.6)) * 0.07; });
  return (
    <group {...props}>
      <group ref={ref}>
        <mesh position={[0, 0.42, 0]} castShadow><capsuleGeometry args={[0.22, 0.35, 4, 8]} /><Flat color="#2563EB" /></mesh>
        <mesh position={[0, 0.9, 0]} castShadow><sphereGeometry args={[0.2, 14, 10]} /><Flat color="#D9A982" /></mesh>
        <mesh position={[0, 0.5, -0.22]} castShadow><boxGeometry args={[0.28, 0.3, 0.16]} /><Flat color="#6B4A2B" /></mesh>
        <mesh position={[0, 0.93, 0.16]}><boxGeometry args={[0.26, 0.07, 0.1]} /><Glow color={COL.model} intensity={2.5} /></mesh>
      </group>
    </group>
  );
}
export function FloatingIsland({ r = 1, depth = 1.4, top = COL.grassLight, ...rest }: { r?: number; depth?: number; top?: string } & ThreeElements['group']) {
  const g1 = useMemo(() => jitter(new THREE.CylinderGeometry(r, r * 1.03, 0.3 * r, 10, 1), 0.2 * r, 0.1 * r), [r]);
  const g2 = useMemo(() => jitter(new THREE.ConeGeometry(r * 0.97, depth, 10, 3), 0.4 * r), [r, depth]);
  return (
    <group {...rest}>
      <mesh geometry={g1} castShadow receiveShadow><Flat color={top} /></mesh>
      <mesh geometry={g2} rotation={[Math.PI, 0, 0]} position={[0, -0.15 * r - depth / 2, 0]} castShadow><Flat color={COL.rock} /></mesh>
    </group>
  );
}

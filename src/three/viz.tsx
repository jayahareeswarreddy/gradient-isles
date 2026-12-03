import { Edges } from '@react-three/drei';
import type { ThreeElements } from '@react-three/fiber';
import { COL, Glow } from './kit';

/** A small glowing house: one data point in the housing datasets. */
export function HouseDot({ color = COL.white, dim = false, ...rest }: { color?: string; dim?: boolean } & ThreeElements['group']) {
  const i = dim ? 0.5 : 1.7;
  return (
    <group {...rest}>
      <mesh><boxGeometry args={[0.24, 0.18, 0.24]} /><Glow color={color} intensity={i} /></mesh>
      <mesh position={[0, 0.13, 0]} rotation={[0, Math.PI / 4, 0]}><coneGeometry args={[0.21, 0.15, 4]} /><Glow color={color} intensity={i} /></mesh>
    </group>
  );
}

/** Round data point. */
export function Dot({ color = COL.white, r = 0.14, ring = false, ...rest }: { color?: string; r?: number; ring?: boolean } & ThreeElements['group']) {
  return (
    <group {...rest}>
      <mesh><sphereGeometry args={[r, 16, 12]} /><Glow color={color} intensity={ring ? 0.25 : 2} /></mesh>
      {ring && <mesh><torusGeometry args={[r * 1.15, r * 0.22, 8, 24]} /><Glow color={color} intensity={2} /></mesh>}
    </group>
  );
}

/** Squared error drawn as a real square next to the point; outlined so overlaps stay readable. */
export function ErrorSquare({ x, y0, y1 }: { x: number; y0: number; y1: number }) {
  const s = Math.abs(y1 - y0);
  if (s < 0.01) return null;
  const color = s < 0.35 ? COL.ok : s < 0.9 ? COL.warn : COL.err;
  return (
    <group>
      <mesh position={[x + s / 2, (y0 + y1) / 2, 0.02]}>
        <planeGeometry args={[s, s]} />
        <meshBasicMaterial color={color} transparent opacity={Math.max(0.1, 0.3 - s * 0.04)} depthWrite={false} />
        <Edges color={color} />
      </mesh>
      <mesh position={[x, (y0 + y1) / 2, 0.03]}><boxGeometry args={[0.025, s, 0.025]} /><meshBasicMaterial color={color} /></mesh>
    </group>
  );
}

/** Glowshroom used in Classification Forest. */
export function Shroom({ color, dim = false, ...rest }: { color: string; dim?: boolean } & ThreeElements['group']) {
  return (
    <group {...rest}>
      <mesh position={[0, -0.06, 0]}><cylinderGeometry args={[0.05, 0.07, 0.16, 6]} /><meshStandardMaterial color="#E7E2D6" /></mesh>
      <mesh position={[0, 0.04, 0]} scale={[1, 0.6, 1]}><sphereGeometry args={[0.17, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /><Glow color={color} intensity={dim ? 0.4 : 1.9} /></mesh>
    </group>
  );
}

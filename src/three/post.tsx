import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';

/** Bloom + vignette. Lives in its own chunk so the first screen does not wait for it. */
export default function PostFx({ bloom }: { bloom: number }) {
  return (
    <EffectComposer multisampling={4}>
      <Bloom intensity={bloom} luminanceThreshold={0.95} luminanceSmoothing={0.2} mipmapBlur />
      <Vignette offset={0.25} darkness={0.55} />
    </EffectComposer>
  );
}

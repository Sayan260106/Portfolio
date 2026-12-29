import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGalleryStore } from '../store/useGalleryStore';
import { getPaintingArtworkTexture, getSignTexture } from './textures';

// Module 4: Reusable museum painting component
// Includes ornate gold frame, linen mat, brass ID plaque, gallery rail spotlight,
// subtle golden proximity highlight, and click handler to open full details.
export function Painting({ painting }) {
  const [w, h] = painting.size || [3.0, 2.0];
  const frameDepth = 0.14;
  const border = 0.14;

  const isNearby = useGalleryStore((s) => s.nearbyPainting?.id === painting.id);
  const setSelectedPainting = useGalleryStore((s) => s.setSelectedPainting);
  const glowRef = useRef();

  const artTex = useMemo(() => getPaintingArtworkTexture(painting), [painting]);
  const plaqueTex = useMemo(
    () =>
      getSignTexture(painting.code, painting.category, {
        width: 512,
        height: 128,
        bg: '#231d16',
        border: '#c8a45e',
        textColor: '#f5e6c4',
        fontSize: 40,
      }),
    [painting.code, painting.category]
  );

  useFrame((state) => {
    if (glowRef.current) {
      const target = isNearby
        ? 0.42 + Math.sin(state.clock.elapsedTime * 3.2) * 0.12
        : 0.0;
      glowRef.current.emissiveIntensity += (target - glowRef.current.emissiveIntensity) * 0.12;
    }
  });

  const handleClick = (e) => {
    e.stopPropagation();
    const state = useGalleryStore.getState();
    if (state.mode !== 'interior') return;
    if (document.pointerLockElement) document.exitPointerLock();
    setSelectedPainting(painting);
  };

  return (
    <group
      name={`painting-${painting.id}`}
      position={painting.position}
      rotation={painting.rotation}
    >
      {/* Subtle proximity highlight backing halo */}
      <mesh position={[0, 0, -0.02]}>
        <planeGeometry args={[w + border * 3.1, h + border * 3.1]} />
        <meshStandardMaterial
          ref={glowRef}
          color="#f2cf7e"
          emissive="#f4c762"
          emissiveIntensity={0}
          roughness={0.4}
          transparent
          opacity={isNearby ? 0.85 : 0.0}
        />
      </mesh>

      {/* Ornate gold outer frame */}
      <mesh position={[0, 0, frameDepth / 2]} castShadow receiveShadow onClick={handleClick}>
        <boxGeometry args={[w + border * 2, h + border * 2, frameDepth]} />
        <meshStandardMaterial
          color={isNearby ? '#e2c074' : '#c6a057'}
          roughness={0.28}
          metalness={0.82}
        />
      </mesh>

      {/* Linen inner mat */}
      <mesh position={[0, 0, frameDepth + 0.004]} onClick={handleClick}>
        <planeGeometry args={[w + 0.1, h + 0.1]} />
        <meshStandardMaterial color="#f5f0e6" roughness={0.85} />
      </mesh>

      {/* Canvas artwork */}
      <mesh
        position={[0, 0, frameDepth + 0.012]}
        onClick={handleClick}
        onPointerOver={() => {
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
      >
        <planeGeometry args={[w, h]} />
        <meshStandardMaterial
          map={artTex}
          roughness={0.42}
          metalness={0.04}
          emissive={isNearby ? '#f5dba0' : '#000000'}
          emissiveIntensity={isNearby ? 0.08 : 0}
        />
      </mesh>

      {/* Brass gallery identification plaque below the frame */}
      <mesh position={[0, -(h / 2 + border + 0.34), 0.04]} onClick={handleClick}>
        <boxGeometry args={[1.18, 0.3, 0.04]} />
        <meshStandardMaterial map={plaqueTex} roughness={0.35} metalness={0.25} />
      </mesh>

      {/* Picture light bar mounted above the frame */}
      <group position={[0, h / 2 + border + 0.24, 0.24]}>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.032, 0.032, Math.min(w * 0.55, 1.5), 10]} />
          <meshStandardMaterial color="#c8a45e" roughness={0.28} metalness={0.86} />
        </mesh>
        <mesh position={[0, -0.02, -0.14]} rotation={[0.4, 0, 0]}>
          <boxGeometry args={[0.08, 0.06, 0.28]} />
          <meshStandardMaterial color="#b38e48" roughness={0.3} metalness={0.85} />
        </mesh>
        {isNearby && (
          <pointLight position={[0, -0.15, 0.6]} intensity={2.2} distance={5.2} color="#ffebb8" />
        )}
      </group>
    </group>
  );
}

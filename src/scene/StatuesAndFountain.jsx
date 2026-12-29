import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { FOUNTAIN_POS, STATUE_POSITIONS } from './galleryLayout';
import { useGalleryStore } from '../store/useGalleryStore';

// Stylized classical marble statue on a carved pedestal.
// Designed as a clean placeholder that can later be swapped directly with Blender GLB models.
function ClassicalStatue({ position, rotY = 0, style = 'scholar' }) {
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      {/* Carved pedestal base */}
      <mesh position={[0, 0.16, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.65, 0.32, 1.65]} />
        <meshStandardMaterial color="#ddd5c7" roughness={0.45} />
      </mesh>
      <mesh position={[0, 0.92, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.22, 1.2, 1.22]} />
        <meshStandardMaterial color="#ebe4d8" roughness={0.4} />
      </mesh>
      <mesh position={[0, 1.56, 0]} castShadow>
        <boxGeometry args={[1.42, 0.16, 1.42]} />
        <meshStandardMaterial color="#c8a45e" roughness={0.32} metalness={0.76} />
      </mesh>

      {/* Sculpted classical marble figure */}
      <group position={[0, 1.64, 0]}>
        {/* Draped lower robe */}
        <mesh position={[0, 0.65, 0]} castShadow>
          <cylinderGeometry args={[0.26, 0.42, 1.3, 18]} />
          <meshStandardMaterial color="#f6f3ed" roughness={0.34} metalness={0.04} />
        </mesh>
        {/* Torso */}
        <mesh position={[0, 1.5, 0]} castShadow>
          <cylinderGeometry args={[0.29, 0.24, 0.72, 16]} />
          <meshStandardMaterial color="#f6f3ed" roughness={0.34} metalness={0.04} />
        </mesh>
        {/* Mantle / sash accent */}
        <mesh position={[0.04, 1.52, 0.08]} rotation={[0.2, 0.3, -0.5]}>
          <torusGeometry args={[0.26, 0.055, 10, 20]} />
          <meshStandardMaterial color="#ece6da" roughness={0.38} />
        </mesh>
        {/* Head */}
        <mesh position={[0, 2.08, 0]} castShadow>
          <sphereGeometry args={[0.2, 18, 18]} />
          <meshStandardMaterial color="#f8f5ef" roughness={0.3} />
        </mesh>
        {/* Distinguishing sculptural pose / golden attribute */}
        {style === 'scholar' && (
          <group position={[0.28, 1.58, 0.2]} rotation={[0.3, 0, -0.4]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.06, 0.06, 0.42, 10]} />
              <meshStandardMaterial color="#c8a45e" roughness={0.3} metalness={0.8} />
            </mesh>
          </group>
        )}
        {style === 'artisan' && (
          <group position={[-0.28, 1.72, 0.2]}>
            <mesh castShadow>
              <octahedronGeometry args={[0.16, 0]} />
              <meshStandardMaterial color="#c8a45e" roughness={0.25} metalness={0.86} />
            </mesh>
          </group>
        )}
        {style === 'muse' && (
          <group position={[0, 2.42, 0]}>
            <mesh>
              <torusGeometry args={[0.34, 0.025, 8, 28]} />
              <meshStandardMaterial
                color="#e5c170"
                emissive="#f4cc72"
                emissiveIntensity={0.45}
                roughness={0.22}
                metalness={0.88}
              />
            </mesh>
          </group>
        )}
      </group>
    </group>
  );
}

// Animated tiered marble fountain with continuous looping water arcs & ripples
function AnimatedFountain({ position }) {
  const particleCount = 120;
  const pointsRef = useRef();
  const rippleRef = useRef();
  const topJetRef = useRef();

  const { positions, seeds } = useMemo(() => {
    const pos = new Float32Array(particleCount * 3);
    const s = new Float32Array(particleCount * 2);
    for (let i = 0; i < particleCount; i++) {
      s[i * 2] = (i / particleCount) * Math.PI * 2; // angle around fountain
      s[i * 2 + 1] = Math.random(); // phase offset
      pos[i * 3] = 0;
      pos[i * 3 + 1] = 1.2;
      pos[i * 3 + 2] = 0;
    }
    return { positions: pos, seeds: s };
  }, []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;

    // Looping ballistic water droplets fanning out from top bowl into basin
    if (pointsRef.current) {
      const attr = pointsRef.current.geometry.attributes.position;
      for (let i = 0; i < particleCount; i++) {
        const angle = seeds[i * 2];
        const phase = (t * 0.72 + seeds[i * 2 + 1]) % 1;
        const r = 0.14 + phase * 1.62;
        const y = 2.15 + Math.sin(phase * Math.PI) * 0.92 - phase * 1.35;
        attr.array[i * 3] = Math.cos(angle) * r;
        attr.array[i * 3 + 1] = Math.max(0.58, y);
        attr.array[i * 3 + 2] = Math.sin(angle) * r;
      }
      attr.needsUpdate = true;
    }

    // Subtle pulsing ripple ring on basin water surface
    if (rippleRef.current) {
      const s = 1 + Math.sin(t * 2.1) * 0.08;
      rippleRef.current.scale.set(s, s, 1);
      rippleRef.current.material.opacity = 0.25 + (1 - Math.abs(Math.sin(t * 2.1))) * 0.25;
    }

    // Subtle shimmer on central plume
    if (topJetRef.current) {
      topJetRef.current.scale.y = 0.9 + Math.sin(t * 6.5) * 0.12;
    }
  });

  return (
    <group name="central-fountain" position={position} scale={0.74}>
      {/* Outer marble basin rim */}
      <mesh position={[0, 0.36, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[2.5, 2.65, 0.72, 32]} />
        <meshStandardMaterial color="#f0ebe2" roughness={0.34} />
      </mesh>
      {/* Brass rim accent */}
      <mesh position={[0, 0.73, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.46, 0.055, 10, 48]} />
        <meshStandardMaterial color="#c8a45e" roughness={0.28} metalness={0.82} />
      </mesh>

      {/* Reflective basin water surface */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.62, 0]}>
        <circleGeometry args={[2.32, 32]} />
        <meshStandardMaterial
          color="#5ca4bd"
          roughness={0.08}
          metalness={0.25}
          transparent
          opacity={0.86}
        />
      </mesh>

      {/* Animated surface ripple */}
      <mesh ref={rippleRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.64, 0]}>
        <ringGeometry args={[0.9, 1.05, 36]} />
        <meshBasicMaterial color="#d8f4ff" transparent opacity={0.38} />
      </mesh>

      {/* Center pedestal & upper tier bowl */}
      <mesh position={[0, 1.25, 0]} castShadow>
        <cylinderGeometry args={[0.38, 0.56, 1.35, 20]} />
        <meshStandardMaterial color="#ece5d9" roughness={0.36} />
      </mesh>
      <mesh position={[0, 1.98, 0]} castShadow>
        <cylinderGeometry args={[1.05, 0.36, 0.38, 24]} />
        <meshStandardMaterial color="#f4efe6" roughness={0.34} />
      </mesh>
      <mesh position={[0, 2.28, 0]} castShadow>
        <cylinderGeometry args={[0.18, 0.28, 0.55, 16]} />
        <meshStandardMaterial color="#c8a45e" roughness={0.26} metalness={0.85} />
      </mesh>

      {/* Central shimmering water plume */}
      <mesh ref={topJetRef} position={[0, 2.95, 0]}>
        <coneGeometry args={[0.24, 1.0, 12]} />
        <meshStandardMaterial
          color="#d2f1ff"
          emissive="#7cc8e4"
          emissiveIntensity={0.45}
          transparent
          opacity={0.68}
          roughness={0.1}
        />
      </mesh>

      {/* Looping water arc particles */}
      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={particleCount}
            array={positions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          color="#d8f4ff"
          size={0.095}
          transparent
          opacity={0.85}
          depthWrite={false}
        />
      </points>

      {/* Subtle cool underwater glow */}
      <pointLight position={[0, 1.2, 0]} intensity={2.2} distance={8} color="#9adbf5" />
    </group>
  );
}

// Optional gentle procedural Web Audio water sound (zero external audio file needed)
function useFountainAudio() {
  const audioEnabled = useGalleryStore((s) => s.audioEnabled);

  useEffect(() => {
    if (!audioEnabled) return undefined;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return undefined;

    const ctx = new AudioCtx();
    const bufferSize = ctx.sampleRate * 2;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    let lastOut = 0.0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      output[i] = (lastOut + 0.04 * white) / 1.04;
      lastOut = output[i];
      output[i] *= 0.25;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    noise.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 620;
    filter.Q.value = 0.7;

    const gain = ctx.createGain();
    gain.gain.value = 0.16;

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start();

    return () => {
      try {
        noise.stop();
        ctx.close();
      } catch {
        // Ignore cleanup errors
      }
    };
  }, [audioEnabled]);
}

// Module 6: Three decorative statues & one animated fountain
export function StatuesAndFountain() {
  useFountainAudio();

  return (
    <group name="statues-and-fountain">
      {STATUE_POSITIONS.map((s) => (
        <ClassicalStatue key={s.id} position={s.pos} rotY={s.rotY} style={s.style} />
      ))}
      <AnimatedFountain position={FOUNTAIN_POS} />
    </group>
  );
}

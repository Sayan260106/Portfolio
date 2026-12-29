import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { FOUNTAIN_POS, STATUE_POSITIONS } from './galleryLayout';
import { useGalleryStore } from '../store/useGalleryStore';
import { getDarkMarbleTexture, getRadialAOTexture } from './textures';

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

// Exact ballistic projectile constants (local fountain coordinates, scaled by 0.74 in world)
const GRAVITY = 9.81;
const NOZZLE_Y = 2.74;
const UPPER_WATER_Y = 2.06;
const UPPER_LIP_R = 1.1;
const UPPER_LIP_Y = 2.13;
const BASIN_WATER_Y = 0.65;

// Compute exact flight time for a projectile starting at y0 with vy0 to hit yTarget under GRAVITY
function flightTime(y0, vy0, yTarget) {
  const dy = y0 - yTarget;
  const disc = vy0 * vy0 + 2 * GRAVITY * dy;
  return (vy0 + Math.sqrt(Math.max(0, disc))) / GRAVITY;
}

// Detailed tiered classical marble fountain with carved LatheGeometry basin & pedestal,
// true gravity-driven ballistic water jets & parabolic streams, animated radial wave
// surfaces on both bowls, and physically positioned impact splashes & foam.
function AnimatedFountain({ position }) {
  const crownCount = 150;
  const spillDropCount = 180;
  const splashCount = 72;

  const crownPointsRef = useRef();
  const spillPointsRef = useRef();
  const splashPointsRef = useRef();
  const basinWaterGeoRef = useRef();
  const upperWaterGeoRef = useRef();
  const rippleRefs = useRef([]);
  const foamRingRef = useRef();
  const streamGroupRef = useRef();

  const darkMarbleTex = useMemo(() => getDarkMarbleTexture(), []);
  const aoDiscTex = useMemo(() => getRadialAOTexture(), []);

  // Carved classical basin, pedestal, upper bowl & exact parabolic spill stream TubeGeometries
  const { basinGeo, pedestalGeo, upperBowlGeo, streamGeos, crownImpactR, spillImpactR } = useMemo(() => {
    const basinPts = [
      new THREE.Vector2(0.01, 0.14),
      new THREE.Vector2(2.1, 0.14),
      new THREE.Vector2(2.26, 0.24),
      new THREE.Vector2(2.3, 0.68),
      new THREE.Vector2(2.38, 0.8),
      new THREE.Vector2(2.6, 0.82),
      new THREE.Vector2(2.68, 0.74),
      new THREE.Vector2(2.62, 0.62),
      new THREE.Vector2(2.48, 0.56),
      new THREE.Vector2(2.58, 0.38),
      new THREE.Vector2(2.46, 0.18),
      new THREE.Vector2(2.62, 0.1),
      new THREE.Vector2(2.66, 0.0),
    ];

    const pedPts = [
      new THREE.Vector2(0.01, 0.14),
      new THREE.Vector2(0.68, 0.14),
      new THREE.Vector2(0.64, 0.28),
      new THREE.Vector2(0.46, 0.42),
      new THREE.Vector2(0.56, 0.72),
      new THREE.Vector2(0.52, 0.98),
      new THREE.Vector2(0.32, 1.3),
      new THREE.Vector2(0.38, 1.54),
      new THREE.Vector2(0.48, 1.72),
      new THREE.Vector2(0.01, 1.72),
    ];

    const bowlPts = [
      new THREE.Vector2(0.01, 1.72),
      new THREE.Vector2(0.52, 1.72),
      new THREE.Vector2(0.86, 1.84),
      new THREE.Vector2(1.12, 2.02),
      new THREE.Vector2(1.16, 2.12),
      new THREE.Vector2(1.06, 2.16),
      new THREE.Vector2(0.98, 2.04),
      new THREE.Vector2(0.62, 1.88),
      new THREE.Vector2(0.01, 1.84),
    ];

    // Exact parabolic translucent water ribbon tubes overflowing the upper bowl lip
    const vrMean = 0.74;
    const vy0Mean = 0.02;
    const tHit = flightTime(UPPER_LIP_Y, vy0Mean, BASIN_WATER_Y);
    const streamCount = 16;
    const streams = [];
    for (let s = 0; s < streamCount; s++) {
      const a = (s / streamCount) * Math.PI * 2;
      const pts = [];
      for (let i = 0; i <= 14; i++) {
        const tau = (i / 14) * tHit;
        const r = UPPER_LIP_R + vrMean * tau;
        const y = UPPER_LIP_Y + vy0Mean * tau - 0.5 * GRAVITY * tau * tau;
        pts.push(new THREE.Vector3(Math.cos(a) * r, Math.max(BASIN_WATER_Y - 0.02, y), Math.sin(a) * r));
      }
      streams.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.026, 6, false));
    }

    const crownT = flightTime(NOZZLE_Y, 3.65, UPPER_WATER_Y);
    return {
      basinGeo: new THREE.LatheGeometry(basinPts, 44),
      pedestalGeo: new THREE.LatheGeometry(pedPts, 28),
      upperBowlGeo: new THREE.LatheGeometry(bowlPts, 36),
      streamGeos: streams,
      crownImpactR: 0.04 + 0.34 * crownT,
      spillImpactR: UPPER_LIP_R + vrMean * tHit,
    };
  }, []);

  // Precompute physically seeded particle parameters:
  // [angle, vy0, vr, phase, flightT]
  const { crownPos, crownSeeds, spillPos, spillSeeds, splashPos, splashSeeds } = useMemo(() => {
    const cPos = new Float32Array(crownCount * 3);
    const cSeeds = new Float32Array(crownCount * 5);
    for (let i = 0; i < crownCount; i++) {
      const angle = (i / crownCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.28;
      // Central core erupts higher; outer spray fans out into upper bowl
      const isCore = i % 3 === 0;
      const vy0 = isCore ? 3.55 + Math.random() * 0.65 : 2.95 + Math.random() * 0.65;
      const vr = isCore ? 0.04 + Math.random() * 0.22 : 0.24 + Math.random() * 0.36;
      const tHit = flightTime(NOZZLE_Y, vy0, UPPER_WATER_Y);
      cSeeds[i * 5] = angle;
      cSeeds[i * 5 + 1] = vy0;
      cSeeds[i * 5 + 2] = vr;
      cSeeds[i * 5 + 3] = Math.random();
      cSeeds[i * 5 + 4] = tHit;
    }

    const sPos = new Float32Array(spillDropCount * 3);
    const sSeeds = new Float32Array(spillDropCount * 5);
    for (let i = 0; i < spillDropCount; i++) {
      // Cluster slightly along the 16 stream channels with natural spray dispersion
      const channel = i % 16;
      const angle = (channel / 16) * Math.PI * 2 + (Math.random() - 0.5) * 0.14;
      const vy0 = -0.04 + Math.random() * 0.12;
      const vr = 0.62 + Math.random() * 0.26;
      const tHit = flightTime(UPPER_LIP_Y, vy0, BASIN_WATER_Y);
      sSeeds[i * 5] = angle;
      sSeeds[i * 5 + 1] = vy0;
      sSeeds[i * 5 + 2] = vr;
      sSeeds[i * 5 + 3] = Math.random();
      sSeeds[i * 5 + 4] = tHit;
    }

    const pPos = new Float32Array(splashCount * 3);
    const pSeeds = new Float32Array(splashCount * 5);
    for (let i = 0; i < splashCount; i++) {
      const angle = (i / splashCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.22;
      const vy0 = 0.72 + Math.random() * 0.88;
      const vr = -0.25 + Math.random() * 0.75; // rebound slightly inward or outward
      const tHit = flightTime(BASIN_WATER_Y, vy0, BASIN_WATER_Y);
      pSeeds[i * 5] = angle;
      pSeeds[i * 5 + 1] = vy0;
      pSeeds[i * 5 + 2] = vr;
      pSeeds[i * 5 + 3] = Math.random();
      pSeeds[i * 5 + 4] = tHit;
    }

    return {
      crownPos: cPos,
      crownSeeds: cSeeds,
      spillPos: sPos,
      spillSeeds: sSeeds,
      splashPos: pPos,
      splashSeeds: pSeeds,
    };
  }, []);

  // Build lightweight radial wave grids for live flowing water surface on both bowls
  const { upperBaseCoords, basinBaseCoords } = useMemo(() => {
    const buildCoords = (radius, radialSegs, thetaSegs) => {
      const arr = [];
      for (let r = 0; r <= radialSegs; r++) {
        const rr = (r / radialSegs) * radius;
        for (let k = 0; k <= thetaSegs; k++) {
          const a = (k / thetaSegs) * Math.PI * 2;
          arr.push([Math.cos(a) * rr, Math.sin(a) * rr, rr, a]);
        }
      }
      return arr;
    };
    return {
      upperBaseCoords: buildCoords(0.98, 10, 28),
      basinBaseCoords: buildCoords(2.26, 12, 36),
    };
  }, []);

  const buildWavePlaneGeo = (radius, radialSegs, thetaSegs) => {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array((radialSegs + 1) * (thetaSegs + 1) * 3);
    const indices = [];
    for (let r = 0; r <= radialSegs; r++) {
      const rr = (r / radialSegs) * radius;
      for (let k = 0; k <= thetaSegs; k++) {
        const a = (k / thetaSegs) * Math.PI * 2;
        const idx = (r * (thetaSegs + 1) + k) * 3;
        positions[idx] = Math.cos(a) * rr;
        positions[idx + 1] = 0;
        positions[idx + 2] = Math.sin(a) * rr;
      }
    }
    const stride = thetaSegs + 1;
    for (let r = 0; r < radialSegs; r++) {
      for (let k = 0; k < thetaSegs; k++) {
        const i0 = r * stride + k;
        const i1 = i0 + 1;
        const i2 = i0 + stride;
        const i3 = i2 + 1;
        indices.push(i0, i2, i1, i1, i2, i3);
      }
    }
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  };

  const upperWaveGeo = useMemo(() => buildWavePlaneGeo(0.98, 10, 28), []);
  const basinWaveGeo = useMemo(() => buildWavePlaneGeo(2.26, 12, 36), []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;

    // 1. Central Crown Jet — exact ballistic gravity motion (r = r0 + vr*tau, y = y0 + vy0*tau - 0.5*g*tau^2)
    if (crownPointsRef.current) {
      const attr = crownPointsRef.current.geometry.attributes.position;
      for (let i = 0; i < crownCount; i++) {
        const angle = crownSeeds[i * 5];
        const vy0 = crownSeeds[i * 5 + 1];
        const vr = crownSeeds[i * 5 + 2];
        const phase = crownSeeds[i * 5 + 3];
        const tHit = crownSeeds[i * 5 + 4];
        const tau = ((t * 1.0 + phase * tHit) % tHit);
        const r = 0.04 + vr * tau;
        const y = NOZZLE_Y + vy0 * tau - 0.5 * GRAVITY * tau * tau;
        attr.array[i * 3] = Math.cos(angle) * r;
        attr.array[i * 3 + 1] = Math.max(UPPER_WATER_Y, y);
        attr.array[i * 3 + 2] = Math.sin(angle) * r;
      }
      attr.needsUpdate = true;
    }

    // 2. Over-Rim Spilling Water — true gravity-accelerated parabolic arcs from upper bowl lip
    if (spillPointsRef.current) {
      const attr = spillPointsRef.current.geometry.attributes.position;
      for (let i = 0; i < spillDropCount; i++) {
        const angle = spillSeeds[i * 5];
        const vy0 = spillSeeds[i * 5 + 1];
        const vr = spillSeeds[i * 5 + 2];
        const phase = spillSeeds[i * 5 + 3];
        const tHit = spillSeeds[i * 5 + 4];
        const tau = ((t * 1.0 + phase * tHit) % tHit);
        const r = UPPER_LIP_R + vr * tau;
        const y = UPPER_LIP_Y + vy0 * tau - 0.5 * GRAVITY * tau * tau;
        attr.array[i * 3] = Math.cos(angle) * r;
        attr.array[i * 3 + 1] = Math.max(BASIN_WATER_Y, y);
        attr.array[i * 3 + 2] = Math.sin(angle) * r;
      }
      attr.needsUpdate = true;
    }

    // 3. Physically positioned impact splash rebounds at exact spillImpactR
    if (splashPointsRef.current) {
      const attr = splashPointsRef.current.geometry.attributes.position;
      for (let i = 0; i < splashCount; i++) {
        const angle = splashSeeds[i * 5];
        const vy0 = splashSeeds[i * 5 + 1];
        const vr = splashSeeds[i * 5 + 2];
        const phase = splashSeeds[i * 5 + 3];
        const tHit = splashSeeds[i * 5 + 4];
        const tau = ((t * 1.0 + phase * tHit) % tHit);
        const r = spillImpactR + vr * tau;
        const y = BASIN_WATER_Y + 0.02 + vy0 * tau - 0.5 * GRAVITY * tau * tau;
        attr.array[i * 3] = Math.cos(angle) * r;
        attr.array[i * 3 + 1] = Math.max(BASIN_WATER_Y, y);
        attr.array[i * 3 + 2] = Math.sin(angle) * r;
      }
      attr.needsUpdate = true;
    }

    // 4. Live animated outward-flowing radial wave surface on TOP of the upper bowl
    if (upperWaterGeoRef.current) {
      const attr = upperWaterGeoRef.current.attributes.position;
      for (let i = 0; i < upperBaseCoords.length; i++) {
        const [, , rr, a] = upperBaseCoords[i];
        const w1 = Math.sin(rr * 18 - t * 6.4) * 0.014;
        const w2 = Math.sin(Math.abs(rr - crownImpactR) * 24 - t * 8.2) * 0.008;
        const w3 = Math.cos(a * 6 + rr * 8 - t * 3.8) * 0.004;
        const fade = 1 - Math.min(1, rr / 1.02) * 0.45;
        attr.array[i * 3 + 1] = (w1 + w2 + w3) * fade;
      }
      attr.needsUpdate = true;
      upperWaterGeoRef.current.computeVertexNormals();
    }

    // 5. Live animated radial wave surface in the main basin radiating from spillImpactR
    if (basinWaterGeoRef.current) {
      const attr = basinWaterGeoRef.current.attributes.position;
      for (let i = 0; i < basinBaseCoords.length; i++) {
        const [, , rr, a] = basinBaseCoords[i];
        const dImpact = Math.abs(rr - spillImpactR);
        const impactWave = Math.sin(dImpact * 14 - t * 5.6) * 0.018 * Math.exp(-dImpact * 1.15);
        const swell = Math.sin(rr * 5.5 - t * 2.4) * 0.006 + Math.cos(a * 5 + t * 1.9) * 0.003;
        attr.array[i * 3 + 1] = impactWave + swell;
      }
      attr.needsUpdate = true;
      basinWaterGeoRef.current.computeVertexNormals();
    }

    // 6. Subtle pulsing shimmer on translucent parabolic stream tubes
    if (streamGroupRef.current) {
      streamGroupRef.current.children.forEach((child, idx) => {
        if (child.material) {
          child.material.opacity = 0.24 + Math.sin(t * 7.5 + idx * 1.3) * 0.06;
        }
      });
    }

    // 7. Three staggered expanding ripple rings radiating from the spill curtain impact ring
    rippleRefs.current.forEach((mesh, idx) => {
      if (!mesh) return;
      const p = (t * 0.36 + idx * 0.333) % 1;
      const s = 0.92 + p * 0.42;
      mesh.scale.set(s, s, 1);
      mesh.material.opacity = Math.sin(p * Math.PI) * 0.32;
    });

    // 8. Soft aerated foam shimmer right on the impact ring
    if (foamRingRef.current) {
      foamRingRef.current.material.opacity = 0.22 + Math.sin(t * 5.2) * 0.06;
    }
  });

  return (
    <group name="central-fountain" position={position} scale={0.74}>
      {/* Baked radial ambient occlusion contact shadow on the reflective marble floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]}>
        <planeGeometry args={[7.2, 7.2]} />
        <meshBasicMaterial map={aoDiscTex} transparent depthWrite={false} opacity={0.82} />
      </mesh>

      {/* Dark Emperador marble base plinth anchoring the fountain */}
      <mesh position={[0, 0.04, 0]} receiveShadow>
        <cylinderGeometry args={[2.76, 2.86, 0.08, 44]} />
        <meshStandardMaterial map={darkMarbleTex} roughness={0.3} metalness={0.08} />
      </mesh>

      {/* Sculpted classical Carrara marble basin (LatheGeometry) */}
      <mesh geometry={basinGeo} castShadow receiveShadow>
        <meshStandardMaterial color="#ece5d9" roughness={0.32} metalness={0.05} />
      </mesh>

      {/* Deep teal-slate stone inner basin floor for realistic water depth */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.16, 0]} receiveShadow>
        <circleGeometry args={[2.22, 40]} />
        <meshStandardMaterial color="#1f4654" roughness={0.45} metalness={0.12} />
      </mesh>

      {/* Antique-gold coping rim & base collar rings */}
      <mesh position={[0, 0.81, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.49, 0.045, 10, 56]} />
        <meshStandardMaterial color="#d2aa58" roughness={0.22} metalness={0.9} />
      </mesh>
      <mesh position={[0, 0.11, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.65, 0.038, 8, 56]} />
        <meshStandardMaterial color="#c99f4e" roughness={0.24} metalness={0.88} />
      </mesh>

      {/* Eight carved bronze escutcheon medallions spaced around the outer basin wall */}
      {Array.from({ length: 8 }).map((_, i) => {
        const a = (i / 8) * Math.PI * 2;
        return (
          <group
            key={`boss-${i}`}
            position={[Math.cos(a) * 2.57, 0.42, Math.sin(a) * 2.57]}
            rotation={[0, -a + Math.PI / 2, 0]}
          >
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.14, 0.16, 0.08, 12]} />
              <meshStandardMaterial color="#c89e4e" roughness={0.24} metalness={0.88} />
            </mesh>
            <mesh position={[0, 0, 0.05]}>
              <sphereGeometry args={[0.075, 10, 10]} />
              <meshStandardMaterial color="#ddb86b" roughness={0.2} metalness={0.92} />
            </mesh>
          </group>
        );
      })}

      {/* Live animated radial-wave main basin water surface */}
      <mesh
        geometry={basinWaveGeo}
        position={[0, BASIN_WATER_Y, 0]}
        ref={(el) => {
          basinWaterGeoRef.current = el?.geometry || null;
        }}
      >
        <meshPhysicalMaterial
          color="#4696ad"
          roughness={0.05}
          metalness={0.18}
          transparent
          opacity={0.72}
          clearcoat={1}
          clearcoatRoughness={0.05}
        />
      </mesh>

      {/* Aerated impact foam ring right at the physically computed landing radius */}
      <mesh ref={foamRingRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, BASIN_WATER_Y + 0.018, 0]}>
        <ringGeometry args={[spillImpactR - 0.14, spillImpactR + 0.16, 56]} />
        <meshBasicMaterial color="#e8f9ff" transparent opacity={0.24} depthWrite={false} />
      </mesh>

      {/* Staggered expanding ripple rings radiating from impact */}
      {[0, 1, 2].map((i) => (
        <mesh
          key={`ripple-${i}`}
          ref={(el) => {
            rippleRefs.current[i] = el;
          }}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, BASIN_WATER_Y + 0.022, 0]}
        >
          <ringGeometry args={[spillImpactR - 0.03, spillImpactR + 0.035, 56]} />
          <meshBasicMaterial color="#e0f7ff" transparent opacity={0.28} depthWrite={false} />
        </mesh>
      ))}

      {/* Sculpted urn-baluster central marble pedestal (LatheGeometry) */}
      <mesh geometry={pedestalGeo} castShadow receiveShadow>
        <meshStandardMaterial color="#f2ece0" roughness={0.3} metalness={0.05} />
      </mesh>
      <mesh position={[0, 0.68, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.55, 0.036, 8, 32]} />
        <meshStandardMaterial color="#d2aa58" roughness={0.22} metalness={0.9} />
      </mesh>
      <mesh position={[0, 1.32, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.34, 0.03, 8, 28]} />
        <meshStandardMaterial color="#d2aa58" roughness={0.22} metalness={0.9} />
      </mesh>

      {/* Carved upper tier marble bowl (LatheGeometry) */}
      <mesh geometry={upperBowlGeo} castShadow receiveShadow>
        <meshStandardMaterial color="#f5f0e5" roughness={0.28} metalness={0.05} />
      </mesh>
      <mesh position={[0, 2.12, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.11, 0.034, 8, 40]} />
        <meshStandardMaterial color="#d2aa58" roughness={0.22} metalness={0.9} />
      </mesh>

      {/* Live animated flowing radial wave surface on TOP of the upper bowl */}
      <mesh
        geometry={upperWaveGeo}
        position={[0, UPPER_WATER_Y, 0]}
        ref={(el) => {
          upperWaterGeoRef.current = el?.geometry || null;
        }}
      >
        <meshPhysicalMaterial
          color="#5ab0c8"
          roughness={0.04}
          metalness={0.2}
          transparent
          opacity={0.78}
          clearcoat={1}
          clearcoatRoughness={0.04}
        />
      </mesh>

      {/* Ornate bronze lotus spout finial */}
      <mesh position={[0, 2.28, 0]} castShadow>
        <cylinderGeometry args={[0.14, 0.28, 0.44, 16]} />
        <meshStandardMaterial color="#c99f4f" roughness={0.22} metalness={0.9} />
      </mesh>
      <mesh position={[0, 2.54, 0]} castShadow>
        <sphereGeometry args={[0.16, 14, 14]} />
        <meshStandardMaterial color="#ddb86b" roughness={0.18} metalness={0.92} />
      </mesh>
      <mesh position={[0, 2.7, 0]}>
        <cylinderGeometry args={[0.05, 0.09, 0.2, 12]} />
        <meshStandardMaterial color="#cfa553" roughness={0.2} metalness={0.92} />
      </mesh>

      {/* Continuous translucent parabolic water streams spilling over the upper bowl lip */}
      <group ref={streamGroupRef}>
        {streamGeos.map((geo, idx) => (
          <mesh key={`stream-${idx}`} geometry={geo}>
            <meshPhysicalMaterial
              color="#c8eeff"
              emissive="#72c4e2"
              emissiveIntensity={0.28}
              roughness={0.06}
              transparent
              opacity={0.26}
              depthWrite={false}
            />
          </mesh>
        ))}
      </group>

      {/* Ballistic gravity-driven central crown jet droplets */}
      <points ref={crownPointsRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={crownCount}
            array={crownPos}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial color="#effaff" size={0.082} transparent opacity={0.9} depthWrite={false} />
      </points>

      {/* Ballistic gravity-driven over-rim spilling droplets */}
      <points ref={spillPointsRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={spillDropCount}
            array={spillPos}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial color="#d4f3ff" size={0.072} transparent opacity={0.82} depthWrite={false} />
      </points>

      {/* Physically positioned splash rebound droplets */}
      <points ref={splashPointsRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={splashCount}
            array={splashPos}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial color="#ffffff" size={0.086} transparent opacity={0.58} depthWrite={false} />
      </points>

      {/* Subtle cool underwater caustic glow */}
      <pointLight position={[0, 1.05, 0]} intensity={3.2} distance={9} decay={2} color="#8fd6f2" />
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

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Stars } from '@react-three/drei';
import * as THREE from 'three';
import { useGalleryStore } from '../store/useGalleryStore';
import { classifyWeather } from '../hooks/useWeatherEnvironment';
import { HALL, REAR_WINDOW } from './galleryLayout';
import { getGardenGrassTexture } from './textures';

// Custom GLSL atmospheric sky gradient dome with horizon glow + dynamic sun/moon disc
function SkyDome({ zenithColor, midColor, horizonColor, sunDir, sunColor, sunSize, sunGlow }) {
  const uniforms = useMemo(
    () => ({
      uZenith: { value: new THREE.Color(zenithColor) },
      uMid: { value: new THREE.Color(midColor) },
      uHorizon: { value: new THREE.Color(horizonColor) },
      uSunDir: { value: new THREE.Vector3(...sunDir).normalize() },
      uSunColor: { value: new THREE.Color(sunColor) },
      uSunSize: { value: sunSize },
      uSunGlow: { value: sunGlow },
    }),
    []
  );

  uniforms.uZenith.value.set(zenithColor);
  uniforms.uMid.value.set(midColor);
  uniforms.uHorizon.value.set(horizonColor);
  uniforms.uSunDir.value.set(...sunDir).normalize();
  uniforms.uSunColor.value.set(sunColor);
  uniforms.uSunSize.value = sunSize;
  uniforms.uSunGlow.value = sunGlow;

  const vertexShader = /* glsl */ `
    varying vec3 vWorldDir;
    void main() {
      vec4 wp = modelMatrix * vec4(position, 1.0);
      vWorldDir = normalize(position);
      gl_Position = projectionMatrix * viewMatrix * wp;
    }
  `;

  const fragmentShader = /* glsl */ `
    uniform vec3 uZenith;
    uniform vec3 uMid;
    uniform vec3 uHorizon;
    uniform vec3 uSunDir;
    uniform vec3 uSunColor;
    uniform float uSunSize;
    uniform float uSunGlow;
    varying vec3 vWorldDir;
    void main() {
      float h = clamp(vWorldDir.y, 0.0, 1.0);
      vec3 sky = mix(uHorizon, uMid, smoothstep(0.0, 0.28, h));
      sky = mix(sky, uZenith, smoothstep(0.24, 0.85, h));

      // Soft horizon atmospheric glow
      float band = exp(-abs(vWorldDir.y - 0.02) * 7.5);
      sky += uHorizon * band * 0.18;

      // Sun / Moon disc & halo
      float d = max(dot(normalize(vWorldDir), normalize(uSunDir)), 0.0);
      float halo = pow(d, 10.0) * uSunGlow;
      float disc = smoothstep(1.0 - uSunSize, 1.0 - uSunSize * 0.35, d);
      sky += uSunColor * (halo + disc * 1.45);

      gl_FragColor = vec4(sky, 1.0);
    }
  `;

  return (
    <mesh name="sky-dome">
      <sphereGeometry args={[125, 32, 20]} />
      <shaderMaterial
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        side={THREE.BackSide}
        depthWrite={false}
      />
    </mesh>
  );
}

// Slowly drifting layered clouds framed inside the upper rear window
function DriftingClouds({ color, opacity }) {
  const groupRef = useRef();

  const clouds = useMemo(
    () => [
      { x: -16, y: 18, z: -64, s: 1.5 },
      { x: 0, y: 21, z: -72, s: 1.85 },
      { x: 18, y: 16.5, z: -66, s: 1.4 },
      { x: -28, y: 15, z: -76, s: 1.6 },
      { x: 28, y: 19.5, z: -78, s: 1.7 },
      { x: -8, y: 14.5, z: -56, s: 1.1 },
      { x: 10, y: 15.2, z: -58, s: 1.2 },
    ],
    []
  );

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    groupRef.current.children.forEach((c, idx) => {
      c.position.x += delta * (0.35 + (idx % 3) * 0.14);
      if (c.position.x > 46) c.position.x = -46;
    });
  });

  return (
    <group ref={groupRef} name="sky-clouds">
      {clouds.map((c, idx) => (
        <group key={`cloud-${idx}`} position={[c.x, c.y, c.z]} scale={c.s}>
          <mesh position={[0, 0, 0]}>
            <sphereGeometry args={[3.2, 12, 10]} />
            <meshBasicMaterial color={color} transparent opacity={opacity} depthWrite={false} />
          </mesh>
          <mesh position={[-2.4, -0.45, 0.3]}>
            <sphereGeometry args={[2.3, 10, 8]} />
            <meshBasicMaterial color={color} transparent opacity={opacity * 0.88} depthWrite={false} />
          </mesh>
          <mesh position={[2.5, -0.4, -0.2]}>
            <sphereGeometry args={[2.5, 10, 8]} />
            <meshBasicMaterial color={color} transparent opacity={opacity * 0.88} depthWrite={false} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function GardenRain({ active }) {
  const count = 280;
  const ref = useRef();

  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 44;
      arr[i * 3 + 1] = Math.random() * 20;
      arr[i * 3 + 2] = REAR_WINDOW.z - 2 - Math.random() * 34;
    }
    return arr;
  }, []);

  useFrame((_, delta) => {
    if (!active || !ref.current) return;
    const attr = ref.current.geometry.attributes.position;
    for (let i = 0; i < count; i++) {
      attr.array[i * 3 + 1] -= delta * 15;
      if (attr.array[i * 3 + 1] < 0) attr.array[i * 3 + 1] = 20;
    }
    attr.needsUpdate = true;
  });

  if (!active) return null;

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial color="#c4dff4" size={0.14} transparent opacity={0.68} depthWrite={false} />
    </points>
  );
}

function GardenSnow({ active }) {
  const count = 220;
  const ref = useRef();

  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 44;
      arr[i * 3 + 1] = Math.random() * 20;
      arr[i * 3 + 2] = REAR_WINDOW.z - 2 - Math.random() * 34;
    }
    return arr;
  }, []);

  useFrame((state, delta) => {
    if (!active || !ref.current) return;
    const t = state.clock.elapsedTime;
    const attr = ref.current.geometry.attributes.position;
    for (let i = 0; i < count; i++) {
      attr.array[i * 3 + 1] -= delta * 1.8;
      attr.array[i * 3] += Math.sin(t + i) * delta * 0.4;
      if (attr.array[i * 3 + 1] < 0) attr.array[i * 3 + 1] = 20;
    }
    attr.needsUpdate = true;
  });

  if (!active) return null;

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial color="#f5fbff" size={0.18} transparent opacity={0.8} depthWrite={false} />
    </points>
  );
}

// Living rear window (12 × 8) + atmospheric sky dome + distant rolling hills + tall palace garden
// driven by visitor's local time and Open-Meteo weather data.
export function LivingWindow() {
  const weather = useGalleryStore((s) => s.weather);
  const grassTex = useMemo(() => getGardenGrassTexture(), []);

  const kind = classifyWeather(weather.weatherCode);
  const isDay = weather.isDay;
  const isTwilight =
    (weather.hour >= 5.2 && weather.hour < 7.6) ||
    (weather.hour >= 16.4 && weather.hour < 19.2);

  // Rich atmospheric sky palettes (never a flat dark void)
  const sky = useMemo(() => {
    if (!isDay) {
      if (kind === 'storm') {
        return {
          zenith: '#101828',
          mid: '#1f2d44',
          horizon: '#334663',
          fog: '#243248',
          cloud: '#465872',
          cloudOpacity: 0.42,
          sunColor: '#a8c2e8',
          sunSize: 0.0028,
          sunGlow: 0.14,
          hillNear: '#192a24',
          hillFar: '#243448',
          pool: '#233b5c',
        };
      }
      return {
        zenith: '#0f1c3a',
        mid: '#1f3560',
        horizon: '#3e5c8c',
        fog: '#273c60',
        cloud: '#6b85b0',
        cloudOpacity: kind === 'cloudy' ? 0.38 : 0.22,
        sunColor: '#e6efff',
        sunSize: 0.0036,
        sunGlow: 0.28,
        hillNear: '#1c3329',
        hillFar: '#283f62',
        pool: '#2a4a75',
      };
    }
    if (isTwilight) {
      return {
        zenith: '#2c4a7d',
        mid: '#a86b7a',
        horizon: '#f7b277',
        fog: '#c98e7c',
        cloud: '#ffd1a8',
        cloudOpacity: 0.48,
        sunColor: '#ffcb80',
        sunSize: 0.0055,
        sunGlow: 0.52,
        hillNear: '#334f38',
        hillFar: '#6b6782',
        pool: '#d49a76',
      };
    }
    if (kind === 'storm') {
      return {
        zenith: '#2c3a4c',
        mid: '#4d5f73',
        horizon: '#7a8ea3',
        fog: '#62768b',
        cloud: '#68798a',
        cloudOpacity: 0.62,
        sunColor: '#d0dce8',
        sunSize: 0.002,
        sunGlow: 0.12,
        hillNear: '#2d4735',
        hillFar: '#4c5f70',
        pool: '#587085',
      };
    }
    if (kind === 'rain' || kind === 'fog') {
      return {
        zenith: '#586f86',
        mid: '#879cb0',
        horizon: '#b8c6d2',
        fog: '#a5b5c2',
        cloud: '#cdd6de',
        cloudOpacity: 0.56,
        sunColor: '#eef4fa',
        sunSize: 0.0025,
        sunGlow: 0.18,
        hillNear: '#3d5c42',
        hillFar: '#7d8fa0',
        pool: '#839eb3',
      };
    }
    if (kind === 'cloudy') {
      return {
        zenith: '#517fae',
        mid: '#8cb2d1',
        horizon: '#cde0ee',
        fog: '#b2cbe0',
        cloud: '#eef4f8',
        cloudOpacity: 0.52,
        sunColor: '#fff4da',
        sunSize: 0.0036,
        sunGlow: 0.28,
        hillNear: '#3b663f',
        hillFar: '#7c9cb5',
        pool: '#7aa7c7',
      };
    }
    return {
      zenith: '#2d72c4',
      mid: '#6fb3e8',
      horizon: '#d8eefc',
      fog: '#b8dbf4',
      cloud: '#ffffff',
      cloudOpacity: 0.48,
      sunColor: '#fff3c8',
      sunSize: 0.0046,
      sunGlow: 0.42,
      hillNear: '#3f7642',
      hillFar: '#7ca7c8',
      pool: '#64a8d4',
    };
  }, [isDay, kind, isTwilight]);

  // Position sun/moon clearly inside the upper window vista
  const sunDir = useMemo(() => {
    const h = weather.hour ?? 12;
    if (!isDay) return [0.18, 0.24, -0.95];
    if (isTwilight) return [-0.14, 0.16, -0.97];
    const t = Math.max(0, Math.min(1, (h - 6) / 13));
    return [(t - 0.5) * 0.65, 0.24 + Math.sin(t * Math.PI) * 0.22, -0.92];
  }, [weather.hour, isDay, isTwilight]);

  const sunIntensity = isDay
    ? kind === 'rain' || kind === 'storm'
      ? 1.05
      : kind === 'cloudy'
      ? 1.55
      : 2.35
    : 0.85;

  const sideWallWidth = HALL.halfW - REAR_WINDOW.halfW; // 9
  const sideWallCenterX = REAR_WINDOW.halfW + sideWallWidth / 2; // 10.5
  const lintelHeight = HALL.height - REAR_WINDOW.topY; // 2

  return (
    <group name="living-window-and-garden">
      {/* Fallback scene background & distance atmospheric fog */}
      <color attach="background" args={[sky.fog]} />
      <fog attach="fog" args={[sky.fog, kind === 'fog' ? 32 : 58, kind === 'fog' ? 88 : 148]} />

      {/* Atmospheric gradient sky dome + glowing sun/moon */}
      <SkyDome
        zenithColor={sky.zenith}
        midColor={sky.mid}
        horizonColor={sky.horizon}
        sunDir={sunDir}
        sunColor={sky.sunColor}
        sunSize={sky.sunSize}
        sunGlow={sky.sunGlow}
      />

      {/* Slowly drifting cloud layer visible high inside the rear window */}
      <DriftingClouds color={sky.cloud} opacity={sky.cloudOpacity} />

      {/* Twinkling stars at night */}
      {!isDay && <Stars radius={105} depth={36} count={1600} factor={3.6} saturation={0.12} fade />}

      {/* Sun / Moon directional light streaming through the rear window */}
      <directionalLight
        position={[sunDir[0] * 42, sunDir[1] * 36 + 10, sunDir[2] * 42]}
        intensity={sunIntensity}
        color={sky.sunColor}
        castShadow
        shadow-mapSize={[1024, 1024]}
      />

      {/* REAR WALL WITH 12 × 8 WINDOW OPENING (Z = -16) */}
      <group position={[0, 0, REAR_WINDOW.z]}>
        {/* Solid flanking wall sections */}
        <mesh position={[-sideWallCenterX, HALL.height / 2, 0]} receiveShadow>
          <boxGeometry args={[sideWallWidth, HALL.height, HALL.wallThickness]} />
          <meshStandardMaterial color="#ede7dc" roughness={0.68} />
        </mesh>
        <mesh position={[sideWallCenterX, HALL.height / 2, 0]} receiveShadow>
          <boxGeometry args={[sideWallWidth, HALL.height, HALL.wallThickness]} />
          <meshStandardMaterial color="#ede7dc" roughness={0.68} />
        </mesh>
        {/* Lower parapet below window opening */}
        <mesh position={[0, REAR_WINDOW.bottomY / 2, 0]} receiveShadow>
          <boxGeometry args={[REAR_WINDOW.width, REAR_WINDOW.bottomY, HALL.wallThickness]} />
          <meshStandardMaterial color="#ece5d8" roughness={0.45} />
        </mesh>
        {/* Top lintel above window opening */}
        <mesh position={[0, REAR_WINDOW.topY + lintelHeight / 2, 0]} receiveShadow>
          <boxGeometry args={[REAR_WINDOW.width, lintelHeight, HALL.wallThickness]} />
          <meshStandardMaterial color="#ede7dc" roughness={0.68} />
        </mesh>

        {/* Classical gilded pilasters flanking the rear window opening */}
        {[-REAR_WINDOW.halfW - 0.55, REAR_WINDOW.halfW + 0.55].map((px, idx) => (
          <group key={`win-pilaster-${idx}`} position={[px, HALL.height / 2, 0.34]}>
            <mesh>
              <boxGeometry args={[0.52, HALL.height - 0.6, 0.16]} />
              <meshStandardMaterial color="#e6dccb" roughness={0.44} />
            </mesh>
            <mesh position={[0, HALL.height / 2 - 0.5, 0.04]}>
              <boxGeometry args={[0.68, 0.24, 0.2]} />
              <meshStandardMaterial color="#cca252" roughness={0.24} metalness={0.88} />
            </mesh>
            <mesh position={[0, -1.45, 0.04]}>
              <boxGeometry args={[0.68, 0.2, 0.2]} />
              <meshStandardMaterial color="#cca252" roughness={0.24} metalness={0.88} />
            </mesh>
          </group>
        ))}

        {/* Symmetrical gold-bordered boiserie panels on the upper rear balcony walls */}
        {[-10.5, 10.5].map((bx, idx) => (
          <group key={`rear-boiserie-${idx}`} position={[bx, 6.95, 0.315]}>
            <mesh position={[0, 0, -0.005]}>
              <planeGeometry args={[4.4, 3.2]} />
              <meshStandardMaterial color="#c9bba4" roughness={0.82} />
            </mesh>
            <mesh position={[0, 1.62, 0.03]}>
              <boxGeometry args={[4.56, 0.08, 0.06]} />
              <meshStandardMaterial color="#cca252" roughness={0.24} metalness={0.88} />
            </mesh>
            <mesh position={[0, -1.62, 0.03]}>
              <boxGeometry args={[4.56, 0.08, 0.06]} />
              <meshStandardMaterial color="#cca252" roughness={0.24} metalness={0.88} />
            </mesh>
            <mesh position={[-2.24, 0, 0.03]}>
              <boxGeometry args={[0.08, 3.32, 0.06]} />
              <meshStandardMaterial color="#cca252" roughness={0.24} metalness={0.88} />
            </mesh>
            <mesh position={[2.24, 0, 0.03]}>
              <boxGeometry args={[0.08, 3.32, 0.06]} />
              <meshStandardMaterial color="#cca252" roughness={0.24} metalness={0.88} />
            </mesh>
            {idx === 1 && (
              <mesh position={[0, 0, 0.04]} rotation={[0, 0, Math.PI / 4]}>
                <boxGeometry args={[0.85, 0.85, 0.04]} />
                <meshStandardMaterial color="#cca252" roughness={0.24} metalness={0.9} />
              </mesh>
            )}
          </group>
        ))}

        {/* Outer window frame */}
        <mesh position={[-REAR_WINDOW.halfW, REAR_WINDOW.centerY, 0]}>
          <boxGeometry args={[0.28, REAR_WINDOW.height + 0.28, 0.72]} />
          <meshStandardMaterial color="#c8a45e" roughness={0.3} metalness={0.82} />
        </mesh>
        <mesh position={[REAR_WINDOW.halfW, REAR_WINDOW.centerY, 0]}>
          <boxGeometry args={[0.28, REAR_WINDOW.height + 0.28, 0.72]} />
          <meshStandardMaterial color="#c8a45e" roughness={0.3} metalness={0.82} />
        </mesh>
        <mesh position={[0, REAR_WINDOW.bottomY, 0]}>
          <boxGeometry args={[REAR_WINDOW.width + 0.28, 0.28, 0.72]} />
          <meshStandardMaterial color="#c8a45e" roughness={0.3} metalness={0.82} />
        </mesh>
        <mesh position={[0, REAR_WINDOW.topY, 0]}>
          <boxGeometry args={[REAR_WINDOW.width + 0.28, 0.28, 0.72]} />
          <meshStandardMaterial color="#c8a45e" roughness={0.3} metalness={0.82} />
        </mesh>

        {/* Glass placeholder pane (12 × 8) */}
        <mesh position={[0, REAR_WINDOW.centerY, 0]}>
          <planeGeometry args={[REAR_WINDOW.width, REAR_WINDOW.height]} />
          <meshPhysicalMaterial
            color="#d9eef7"
            transparent
            opacity={0.14}
            roughness={0.05}
            metalness={0.1}
            depthWrite={false}
          />
        </mesh>

        {/* Window mullions */}
        {[-3, 0, 3].map((x, idx) => (
          <mesh key={`vmull-${idx}`} position={[x, REAR_WINDOW.centerY, 0.08]}>
            <boxGeometry args={[0.16, REAR_WINDOW.height, 0.22]} />
            <meshStandardMaterial color="#c8a45e" roughness={0.3} metalness={0.82} />
          </mesh>
        ))}
        {[4.6, 7.4].map((y, idx) => (
          <mesh key={`hmull-${idx}`} position={[0, y, 0.08]}>
            <boxGeometry args={[REAR_WINDOW.width, 0.16, 0.22]} />
            <meshStandardMaterial color="#c8a45e" roughness={0.3} metalness={0.82} />
          </mesh>
        ))}
      </group>

      {/* OUTDOOR FORMAL PALACE GARDEN & DISTANT SCENERY */}
      <group name="outdoor-garden">
        {/* Expansive lawn */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.18, 0]} receiveShadow>
          <planeGeometry args={[200, 200]} />
          <meshStandardMaterial map={grassTex} roughness={0.92} />
        </mesh>

        {/* Stone garden terrace */}
        <mesh position={[0, -0.05, REAR_WINDOW.z - 5]} receiveShadow>
          <boxGeometry args={[28, 0.18, 9]} />
          <meshStandardMaterial color="#d8d1c4" roughness={0.72} />
        </mesh>

        {/* Long serene reflecting pool extending toward the hills */}
        <mesh position={[0, 0.02, REAR_WINDOW.z - 21]}>
          <boxGeometry args={[6.4, 0.14, 24]} />
          <meshStandardMaterial color="#d0c8b8" roughness={0.62} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.1, REAR_WINDOW.z - 21]}>
          <planeGeometry args={[5.4, 22.8]} />
          <meshPhysicalMaterial
            color={sky.pool}
            roughness={0.06}
            metalness={0.28}
            clearcoat={1}
          />
        </mesh>

        {/* Subtle warm exterior garden glow so the garden reads richly even at night */}
        <pointLight
          position={[0, 6.5, REAR_WINDOW.z - 14]}
          intensity={isDay ? 8 : 26}
          distance={42}
          decay={2}
          color={isDay ? '#fff6e0' : '#a8c4e8'}
        />

        {/* Manicured low hedges flanking the reflecting pool */}
        {[-6.2, 6.2].map((x, idx) => (
          <mesh key={`hedge-${idx}`} position={[x, 0.85, REAR_WINDOW.z - 16]} castShadow receiveShadow>
            <boxGeometry args={[3.4, 1.7, 16]} />
            <meshStandardMaterial color={isDay ? '#356634' : '#1d3824'} roughness={0.9} />
          </mesh>
        ))}

        {/* Tall sculpted Italian cypress trees rising cleanly into the window sightline */}
        {[
          [-9.5, REAR_WINDOW.z - 12, 1.3],
          [9.5, REAR_WINDOW.z - 12, 1.25],
          [-6.4, REAR_WINDOW.z - 26, 1.45],
          [6.4, REAR_WINDOW.z - 26, 1.4],
          [-13.5, REAR_WINDOW.z - 22, 1.5],
          [13.5, REAR_WINDOW.z - 22, 1.5],
        ].map(([tx, tz, sc], idx) => (
          <group key={`cypress-${idx}`} position={[tx, 0, tz]} scale={sc}>
            <mesh position={[0, 1.0, 0]}>
              <cylinderGeometry args={[0.2, 0.28, 2.0, 8]} />
              <meshStandardMaterial color="#4e3b2b" roughness={0.92} />
            </mesh>
            <mesh position={[0, 4.9, 0]} castShadow>
              <coneGeometry args={[1.15, 7.6, 10]} />
              <meshStandardMaterial
                color={isDay ? (idx % 2 === 0 ? '#2c5530' : '#356438') : '#1a3623'}
                roughness={0.86}
              />
            </mesh>
          </group>
        ))}

        {/* Tall ornamental broadleaf trees framing the distant garden vista */}
        {[
          [-11.5, REAR_WINDOW.z - 34, 1.85],
          [11.5, REAR_WINDOW.z - 34, 1.75],
          [-20, REAR_WINDOW.z - 30, 1.9],
          [20, REAR_WINDOW.z - 30, 1.9],
        ].map(([tx, tz, sc], idx) => (
          <group key={`gtree-${idx}`} position={[tx, 0, tz]} scale={sc}>
            <mesh position={[0, 2.2, 0]} castShadow>
              <cylinderGeometry args={[0.24, 0.34, 4.4, 8]} />
              <meshStandardMaterial color="#553f2c" roughness={0.92} />
            </mesh>
            <mesh position={[0, 5.1, 0]} castShadow>
              <dodecahedronGeometry args={[2.0, 1]} />
              <meshStandardMaterial
                color={isDay ? (idx % 2 === 0 ? '#3f7640' : '#4d8a47') : '#1e3c28'}
                roughness={0.86}
              />
            </mesh>
          </group>
        ))}

        {/* Classical marble gazebo silhouette at the far end of the reflecting pool */}
        <group position={[0, 0, REAR_WINDOW.z - 36]}>
          <mesh position={[0, 0.3, 0]}>
            <cylinderGeometry args={[3.4, 3.6, 0.6, 8]} />
            <meshStandardMaterial color="#dcd3c2" roughness={0.55} />
          </mesh>
          {Array.from({ length: 6 }).map((_, i) => {
            const a = (i / 6) * Math.PI * 2;
            return (
              <mesh key={`gcol-${i}`} position={[Math.cos(a) * 2.6, 2.8, Math.sin(a) * 2.6]}>
                <cylinderGeometry args={[0.22, 0.26, 4.4, 10]} />
                <meshStandardMaterial color="#e8e0d0" roughness={0.48} />
              </mesh>
            );
          })}
          <mesh position={[0, 5.4, 0]}>
            <sphereGeometry args={[2.7, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color="#c99f4f" roughness={0.35} metalness={0.72} />
          </mesh>
          <pointLight position={[0, 3.2, 0]} intensity={isDay ? 2 : 16} distance={14} decay={2} color="#ffd58c" />
        </group>

        {/* Distant layered rolling hills rising into the rear window skyline */}
        <group name="distant-hills">
          {[
            { x: -24, y: 1.5, z: -64, rx: 22, ry: 10.5, rz: 14, color: sky.hillNear },
            { x: 24, y: 2.0, z: -66, rx: 24, ry: 11.2, rz: 15, color: sky.hillNear },
            { x: 0, y: 0.8, z: -72, rx: 32, ry: 9.8, rz: 16, color: sky.hillNear },
            { x: -34, y: 3.0, z: -90, rx: 30, ry: 18.0, rz: 18, color: sky.hillFar },
            { x: 32, y: 3.5, z: -92, rx: 32, ry: 19.5, rz: 18, color: sky.hillFar },
            { x: 0, y: 2.5, z: -98, rx: 42, ry: 16.5, rz: 20, color: sky.hillFar },
          ].map((h, idx) => (
            <mesh key={`hill-${idx}`} position={[h.x, h.y, h.z]} scale={[h.rx, h.ry, h.rz]}>
              <sphereGeometry args={[1, 20, 12]} />
              <meshStandardMaterial color={h.color} roughness={0.95} />
            </mesh>
          ))}
        </group>

        {/* Warm garden path lamps lining the reflecting pool */}
        {[-4.2, 4.2].map((lx, idx) =>
          [-14, -22, -30].map((lz, lIdx) => (
            <group key={`glamp-${idx}-${lIdx}`} position={[lx, 0, REAR_WINDOW.z + lz]}>
              <mesh position={[0, 1.35, 0]}>
                <cylinderGeometry args={[0.07, 0.09, 2.7, 10]} />
                <meshStandardMaterial color="#2a241f" roughness={0.4} metalness={0.7} />
              </mesh>
              <mesh position={[0, 2.85, 0]}>
                <sphereGeometry args={[0.24, 12, 12]} />
                <meshStandardMaterial
                  color="#fff3ce"
                  emissive="#f6c76d"
                  emissiveIntensity={isDay ? 0.3 : 2.3}
                />
              </mesh>
            </group>
          ))
        )}

        {/* Weather-responsive precipitation */}
        <GardenRain active={kind === 'rain' || kind === 'storm'} />
        <GardenSnow active={kind === 'snow'} />
      </group>
    </group>
  );
}

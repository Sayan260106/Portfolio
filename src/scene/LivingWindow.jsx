import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Stars } from '@react-three/drei';
import { useGalleryStore } from '../store/useGalleryStore';
import { classifyWeather } from '../hooks/useWeatherEnvironment';
import { HALL, REAR_WINDOW } from './galleryLayout';
import { getGardenGrassTexture } from './textures';

function GardenRain({ active }) {
  const count = 240;
  const ref = useRef();

  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 44;
      arr[i * 3 + 1] = Math.random() * 18;
      arr[i * 3 + 2] = -12 - Math.random() * 28;
    }
    return arr;
  }, []);

  useFrame((_, delta) => {
    if (!active || !ref.current) return;
    const attr = ref.current.geometry.attributes.position;
    for (let i = 0; i < count; i++) {
      attr.array[i * 3 + 1] -= delta * 14;
      if (attr.array[i * 3 + 1] < 0) attr.array[i * 3 + 1] = 18;
    }
    attr.needsUpdate = true;
  });

  if (!active) return null;

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial color="#b9d8ef" size={0.14} transparent opacity={0.65} depthWrite={false} />
    </points>
  );
}

// Milestone 02 Task 5: Rear wall with 12 × 8 window opening, frame, glass placeholder,
// and outdoor plane behind the window (+ existing weather-responsive sky).
export function LivingWindow() {
  const weather = useGalleryStore((s) => s.weather);
  const grassTex = useMemo(() => getGardenGrassTexture(), []);

  const kind = classifyWeather(weather.weatherCode);
  const isDay = weather.isDay;
  const isTwilight = (weather.hour >= 5.5 && weather.hour < 7.5) || (weather.hour >= 17.5 && weather.hour < 19.5);

  const skyColor = useMemo(() => {
    if (!isDay) return kind === 'storm' ? '#090d16' : '#0f172a';
    if (kind === 'storm') return '#394657';
    if (kind === 'rain') return '#5c7085';
    if (kind === 'fog') return '#aeb9c2';
    if (kind === 'cloudy') return '#8ea8bf';
    if (isTwilight) return '#d98f66';
    return '#7ec0ee';
  }, [isDay, kind, isTwilight]);

  const sunColor = isDay ? (isTwilight ? '#ffbc7a' : '#fff5e0') : '#8aa8d6';
  const sunIntensity = isDay
    ? kind === 'rain' || kind === 'storm'
      ? 0.9
      : kind === 'cloudy'
      ? 1.4
      : 2.1
    : 0.45;

  const sideWallWidth = HALL.halfW - REAR_WINDOW.halfW; // 15 - 6 = 9
  const sideWallCenterX = REAR_WINDOW.halfW + sideWallWidth / 2; // 10.5
  const lintelHeight = HALL.height - REAR_WINDOW.topY; // 12 - 10 = 2

  return (
    <group name="living-window-and-garden">
      {/* Dynamic sky dome background & atmospheric fog */}
      <color attach="background" args={[skyColor]} />
      <fog attach="fog" args={[skyColor, kind === 'fog' ? 28 : 52, kind === 'fog' ? 75 : 140]} />

      {/* Sun / Moon directional light streaming through the rear window & courtyard */}
      <directionalLight
        position={[isDay ? 18 : -16, isTwilight ? 10 : 28, -28]}
        intensity={sunIntensity}
        color={sunColor}
        castShadow
        shadow-mapSize={[1024, 1024]}
      />

      {/* Twinkling night stars */}
      {!isDay && <Stars radius={85} depth={30} count={1400} factor={3.2} saturation={0.1} fade />}

      {/* REAR WALL WITH 12 × 8 WINDOW OPENING (Z = -10) */}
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
            opacity={0.18}
            roughness={0.06}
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

      {/* OUTDOOR PLANE & GARDEN (behind the rear window at Z < -10) */}
      <group name="outdoor-garden">
        {/* Expansive outdoor ground plane */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.18, 0]} receiveShadow>
          <planeGeometry args={[180, 180]} />
          <meshStandardMaterial map={grassTex} roughness={0.92} />
        </mesh>

        {/* Stone garden terrace & walkway */}
        <mesh position={[0, -0.05, REAR_WINDOW.z - 5]} receiveShadow>
          <boxGeometry args={[26, 0.18, 9]} />
          <meshStandardMaterial color="#d8d1c4" roughness={0.72} />
        </mesh>
        <mesh position={[0, -0.06, REAR_WINDOW.z - 18]} receiveShadow>
          <boxGeometry args={[4.4, 0.14, 22]} />
          <meshStandardMaterial color="#dfd8cb" roughness={0.68} />
        </mesh>

        {/* Low manicured garden hedges */}
        {[-6.5, 6.5].map((x, idx) => (
          <mesh key={`hedge-${idx}`} position={[x, 0.55, REAR_WINDOW.z - 12]} castShadow receiveShadow>
            <boxGeometry args={[6.4, 1.1, 1.4]} />
            <meshStandardMaterial color={isDay ? '#3c6e3b' : '#1f3b22'} roughness={0.9} />
          </mesh>
        ))}

        {/* Ornamental trees framing the garden vista */}
        {[
          [-12, REAR_WINDOW.z - 10, 1.1],
          [12, REAR_WINDOW.z - 10, 1.0],
          [-8, REAR_WINDOW.z - 20, 1.25],
          [8, REAR_WINDOW.z - 20, 1.2],
          [-16, REAR_WINDOW.z - 22, 1.35],
          [16, REAR_WINDOW.z - 22, 1.3],
          [0, REAR_WINDOW.z - 29, 1.4],
        ].map(([tx, tz, sc], idx) => (
          <group key={`gtree-${idx}`} position={[tx, 0, tz]} scale={sc}>
            <mesh position={[0, 1.5, 0]} castShadow>
              <cylinderGeometry args={[0.22, 0.3, 3.0, 8]} />
              <meshStandardMaterial color="#594331" roughness={0.92} />
            </mesh>
            <mesh position={[0, 3.8, 0]} castShadow>
              <dodecahedronGeometry args={[1.65, 1]} />
              <meshStandardMaterial
                color={isDay ? (idx % 2 === 0 ? '#3f7640' : '#4e8a48') : '#1c3823'}
                roughness={0.86}
              />
            </mesh>
          </group>
        ))}

        {/* Warm garden path lamps */}
        {[-3.2, 3.2].map((lx, idx) => (
          <group key={`glamp-${idx}`} position={[lx, 0, REAR_WINDOW.z - 13]}>
            <mesh position={[0, 1.1, 0]}>
              <cylinderGeometry args={[0.07, 0.09, 2.2, 10]} />
              <meshStandardMaterial color="#2a241f" roughness={0.4} metalness={0.7} />
            </mesh>
            <mesh position={[0, 2.35, 0]}>
              <sphereGeometry args={[0.2, 12, 12]} />
              <meshStandardMaterial
                color="#fff3ce"
                emissive="#f6c76d"
                emissiveIntensity={isDay ? 0.25 : 2.1}
              />
            </mesh>
          </group>
        ))}

        {/* Weather-responsive rain */}
        <GardenRain active={kind === 'rain' || kind === 'storm'} />
      </group>
    </group>
  );
}

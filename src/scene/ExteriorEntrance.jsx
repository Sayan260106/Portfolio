import { useMemo } from 'react';
import { DEVELOPER_PROFILE } from '../data/profile';
import { ENTRANCE, HALL } from './galleryLayout';
import { getSignTexture } from './textures';

// Module 1: Exterior entrance facade aligned with Milestone 02 South wall (Z = +10)
// and 6 × 5 main entrance opening (X: -3..+3, Y: 0..5).
export function ExteriorEntrance() {
  const namePlaqueTex = useMemo(
    () =>
      getSignTexture(DEVELOPER_PROFILE.name.toUpperCase(), 'The Grand Gallery', {
        bg: '#1c1814',
        border: '#d4af64',
        textColor: '#f7ecd4',
        fontSize: 54,
      }),
    []
  );

  const wallZ = ENTRANCE.z; // +10
  const sideWidth = HALL.halfW - ENTRANCE.halfW; // 15 - 3 = 12
  const sideCenterX = ENTRANCE.halfW + sideWidth / 2; // 9
  const lintelHeight = HALL.height - ENTRANCE.height; // 12 - 5 = 7
  const columnPositions = [-9.5, -6.2, 6.2, 9.5];

  return (
    <group name="exterior-entrance">
      {/* Forecourt marble plaza */}
      <mesh position={[0, -0.08, wallZ + 12]} receiveShadow>
        <boxGeometry args={[42, 0.16, 26]} />
        <meshStandardMaterial color="#ddd6c9" roughness={0.68} metalness={0.04} />
      </mesh>

      {/* Approach carpet walkway */}
      <mesh position={[0, 0.01, wallZ + 11]} receiveShadow>
        <boxGeometry args={[6.0, 0.04, 20]} />
        <meshStandardMaterial color="#6e2a2c" roughness={0.85} />
      </mesh>
      <mesh position={[-3.1, 0.02, wallZ + 11]} receiveShadow>
        <boxGeometry args={[0.18, 0.05, 20]} />
        <meshStandardMaterial color="#c8a45e" roughness={0.35} metalness={0.75} />
      </mesh>
      <mesh position={[3.1, 0.02, wallZ + 11]} receiveShadow>
        <boxGeometry args={[0.18, 0.05, 20]} />
        <meshStandardMaterial color="#c8a45e" roughness={0.35} metalness={0.75} />
      </mesh>

      {/* Grand entrance marble steps leading up to the 6 × 5 doorway */}
      {[0, 1, 2].map((i) => (
        <mesh
          key={`step-${i}`}
          position={[0, 0.06 + i * 0.09, wallZ + 2.8 - i * 0.55]}
          receiveShadow
          castShadow
        >
          <boxGeometry args={[12.0 - i * 0.8, 0.12, 1.3]} />
          <meshStandardMaterial color="#ece6da" roughness={0.5} />
        </mesh>
      ))}

      {/* Main south wall surrounding the 6 × 5 entrance opening */}
      <mesh position={[-sideCenterX, HALL.height / 2, wallZ]} castShadow receiveShadow>
        <boxGeometry args={[sideWidth + 0.6, HALL.height, HALL.wallThickness]} />
        <meshStandardMaterial color="#ece4d6" roughness={0.62} />
      </mesh>
      <mesh position={[sideCenterX, HALL.height / 2, wallZ]} castShadow receiveShadow>
        <boxGeometry args={[sideWidth + 0.6, HALL.height, HALL.wallThickness]} />
        <meshStandardMaterial color="#ece4d6" roughness={0.62} />
      </mesh>
      {/* Lintel above 6 × 5 entrance opening */}
      <mesh position={[0, ENTRANCE.height + lintelHeight / 2, wallZ]} castShadow receiveShadow>
        <boxGeometry args={[ENTRANCE.width, lintelHeight, HALL.wallThickness]} />
        <meshStandardMaterial color="#ece4d6" roughness={0.62} />
      </mesh>

      {/* Facade golden cornice band */}
      <mesh position={[0, HALL.height + 0.15, wallZ + 0.25]} castShadow>
        <boxGeometry args={[HALL.width + 1.4, 0.65, 1.3]} />
        <meshStandardMaterial color="#c8a45e" roughness={0.32} metalness={0.72} />
      </mesh>

      {/* Neoclassical Triangular Pediment */}
      <mesh position={[0, HALL.height + 1.9, wallZ + 1.3]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <cylinderGeometry args={[0.01, 10.6, 3.2, 4]} />
        <meshStandardMaterial color="#e6dcc9" roughness={0.58} />
      </mesh>
      <mesh position={[0, HALL.height + 0.4, wallZ + 1.4]} castShadow>
        <boxGeometry args={[22.4, 0.55, 2.8]} />
        <meshStandardMaterial color="#e4dac7" roughness={0.55} />
      </mesh>

      {/* Prominent frieze plaque with developer name */}
      <mesh position={[0, 8.6, wallZ + 0.45]}>
        <boxGeometry args={[8.4, 1.85, 0.14]} />
        <meshStandardMaterial map={namePlaqueTex} roughness={0.38} metalness={0.2} />
      </mesh>

      {/* 6 × 5 Entrance frame & double doors */}
      <group position={[0, 0, wallZ + 0.1]}>
        <mesh position={[-ENTRANCE.halfW, ENTRANCE.height / 2, 0.15]}>
          <boxGeometry args={[0.38, ENTRANCE.height, 0.5]} />
          <meshStandardMaterial color="#c8a45e" roughness={0.3} metalness={0.8} />
        </mesh>
        <mesh position={[ENTRANCE.halfW, ENTRANCE.height / 2, 0.15]}>
          <boxGeometry args={[0.38, ENTRANCE.height, 0.5]} />
          <meshStandardMaterial color="#c8a45e" roughness={0.3} metalness={0.8} />
        </mesh>
        <mesh position={[0, ENTRANCE.height, 0.15]}>
          <boxGeometry args={[ENTRANCE.width + 0.38, 0.4, 0.5]} />
          <meshStandardMaterial color="#c8a45e" roughness={0.3} metalness={0.8} />
        </mesh>

        {/* Left & Right wooden doors */}
        {[-1.44, 1.44].map((x, idx) => (
          <group key={`door-${idx}`} position={[x, (ENTRANCE.height - 0.15) / 2, 0.02]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[2.76, ENTRANCE.height - 0.15, 0.18]} />
              <meshStandardMaterial color="#2f2219" roughness={0.45} metalness={0.12} />
            </mesh>
            <mesh position={[0, 0.7, 0.1]}>
              <boxGeometry args={[1.9, 2.0, 0.04]} />
              <meshStandardMaterial color="#b9934c" roughness={0.32} metalness={0.78} />
            </mesh>
            <mesh position={[0, -1.2, 0.1]}>
              <boxGeometry args={[1.9, 1.15, 0.04]} />
              <meshStandardMaterial color="#b9934c" roughness={0.32} metalness={0.78} />
            </mesh>
            <mesh position={[idx === 0 ? 1.05 : -1.05, -0.25, 0.2]}>
              <cylinderGeometry args={[0.05, 0.05, 0.85, 12]} />
              <meshStandardMaterial color="#e0be70" roughness={0.22} metalness={0.9} />
            </mesh>
          </group>
        ))}
        {/* Transom fanlight above entrance */}
        <mesh position={[0, ENTRANCE.height + 0.65, 0.12]}>
          <boxGeometry args={[5.4, 0.85, 0.08]} />
          <meshStandardMaterial
            color="#f5e2ba"
            emissive="#f4d597"
            emissiveIntensity={0.32}
            roughness={0.2}
          />
        </mesh>
      </group>

      {/* Exterior grand columns */}
      {columnPositions.map((x, i) => (
        <group key={`ext-col-${i}`} position={[x, 0, wallZ + 1.4]}>
          <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.6, 0.9, 1.6]} />
            <meshStandardMaterial color="#dfd6c5" roughness={0.5} />
          </mesh>
          <mesh position={[0, 6.2, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.56, 0.66, 10.6, 20]} />
            <meshStandardMaterial color="#f2ece0" roughness={0.42} />
          </mesh>
          <mesh position={[0, HALL.height - 0.15, 0]} castShadow>
            <boxGeometry args={[1.65, 0.65, 1.65]} />
            <meshStandardMaterial color="#c8a45e" roughness={0.3} metalness={0.75} />
          </mesh>
        </group>
      ))}

      {/* Flanking bronze lanterns */}
      {[-4.6, 4.6].map((x, i) => (
        <group key={`ext-lantern-${i}`} position={[x, 0, wallZ + 3.4]}>
          <mesh position={[0, 1.4, 0]} castShadow>
            <cylinderGeometry args={[0.1, 0.14, 2.8, 12]} />
            <meshStandardMaterial color="#2b2520" roughness={0.4} metalness={0.7} />
          </mesh>
          <mesh position={[0, 3.05, 0]}>
            <octahedronGeometry args={[0.32, 0]} />
            <meshStandardMaterial
              color="#fff0cb"
              emissive="#f6c76d"
              emissiveIntensity={1.6}
              roughness={0.2}
            />
          </mesh>
          <pointLight position={[0, 3.1, 0.3]} intensity={1.8} distance={9} color="#ffd89b" />
        </group>
      ))}

      {/* Sculpted cypress trees flanking the grand facade */}
      {[-12.2, -10.8, 10.8, 12.2].map((x, i) => (
        <group key={`ext-tree-${i}`} position={[x, 0, wallZ + 5.2 + (i % 2) * 2.2]}>
          <mesh position={[0, 0.4, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.2, 0.8, 1.2]} />
            <meshStandardMaterial color="#cfc6b6" roughness={0.65} />
          </mesh>
          <mesh position={[0, 2.8 + (i % 2) * 0.6, 0]} castShadow>
            <coneGeometry args={[0.92, 4.6 + (i % 2) * 1.1, 10]} />
            <meshStandardMaterial color={i % 2 === 0 ? '#2f5432' : '#3b643b'} roughness={0.85} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

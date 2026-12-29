import { useMemo } from 'react';
import { BALCONY, HALL, PILLAR_POSITIONS, STAIRCASE, WING } from './galleryLayout';
import { getMarbleFloorTexture, getWallPlasterTexture, getSignTexture } from './textures';

function GoldenPillar({ position, height = HALL.height - 0.5 }) {
  return (
    <group position={position}>
      {/* Marble plinth base */}
      <mesh position={[0, 0.35, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.25, 0.7, 1.25]} />
        <meshStandardMaterial color="#e8e1d5" roughness={0.42} />
      </mesh>
      {/* Gold base ring */}
      <mesh position={[0, 0.76, 0]}>
        <cylinderGeometry args={[0.58, 0.64, 0.18, 24]} />
        <meshStandardMaterial color="#c8a45e" roughness={0.28} metalness={0.82} />
      </mesh>
      {/* Ivory marble shaft */}
      <mesh position={[0, height / 2, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.45, 0.52, height - 1.5, 20]} />
        <meshStandardMaterial color="#f4efe6" roughness={0.34} metalness={0.05} />
      </mesh>
      {/* Gold necking & capital */}
      <mesh position={[0, height - 0.7, 0]}>
        <cylinderGeometry args={[0.62, 0.45, 0.45, 24]} />
        <meshStandardMaterial color="#c8a45e" roughness={0.25} metalness={0.85} />
      </mesh>
      <mesh position={[0, height - 0.38, 0]}>
        <boxGeometry args={[1.3, 0.24, 1.3]} />
        <meshStandardMaterial color="#d4b06a" roughness={0.28} metalness={0.82} />
      </mesh>
    </group>
  );
}

// Straight staircase blockout with repeated box meshes and basic handrails
function StraightStaircase({ x, zStart, zEnd, width, yStart = 0, yEnd = BALCONY.topY, steps = 16 }) {
  const dz = (zEnd - zStart) / steps;
  const dy = (yEnd - yStart) / steps;
  const run = Math.abs(zEnd - zStart);
  const rise = yEnd - yStart;
  const slopeAngle = Math.atan2(rise, run);
  const railLength = Math.sqrt(run * run + rise * rise);

  return (
    <group name="central-grand-staircase">
      {Array.from({ length: steps }).map((_, i) => {
        const stepTop = yStart + (i + 1) * dy;
        const zCenter = zStart + (i + 0.5) * dz;
        return (
          <group key={i}>
            <mesh position={[x, stepTop / 2, zCenter]} castShadow receiveShadow>
              <boxGeometry args={[width, stepTop, Math.abs(dz) + 0.04]} />
              <meshStandardMaterial color="#f0ebe2" roughness={0.38} />
            </mesh>
            {/* Central runner strip */}
            <mesh position={[x, stepTop + 0.015, zCenter]} receiveShadow>
              <boxGeometry args={[width * 0.48, 0.03, Math.abs(dz) + 0.02]} />
              <meshStandardMaterial color="#6e2a2c" roughness={0.88} />
            </mesh>
          </group>
        );
      })}

      {/* Mid-level plinth lip at top connecting to upper landing */}
      <mesh position={[x, yEnd / 2, zEnd - 0.12]} castShadow receiveShadow>
        <boxGeometry args={[width + 0.6, yEnd, 0.24]} />
        <meshStandardMaterial color="#efe9de" roughness={0.4} />
      </mesh>

      {/* Basic placeholder railings along both sides of the central staircase */}
      {[-width / 2 - 0.08, width / 2 + 0.08].map((rx, rIdx) => (
        <group key={`crail-${rIdx}`}>
          <mesh
            position={[x + rx, yStart + rise / 2 + 0.95, (zStart + zEnd) / 2]}
            rotation={[slopeAngle, 0, 0]}
          >
            <boxGeometry args={[0.14, 0.14, railLength]} />
            <meshStandardMaterial color="#c8a45e" roughness={0.28} metalness={0.82} />
          </mesh>
          {/* Vertical support posts */}
          {[0, 0.25, 0.5, 0.75, 1].map((t, pIdx) => (
            <mesh
              key={`cpost-${pIdx}`}
              position={[
                x + rx,
                yStart + t * rise + 0.48,
                zStart + t * (zEnd - zStart),
              ]}
            >
              <boxGeometry args={[0.1, 0.96, 0.1]} />
              <meshStandardMaterial color="#d4b06a" roughness={0.32} metalness={0.78} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

// Curved side staircase placeholder sweeping from the main hall floor up to the upper balcony
function CurvedSideStaircase({ side = 'left' }) {
  const dir = side === 'left' ? -1 : 1;
  const steps = STAIRCASE.sideSteps;
  const width = STAIRCASE.sideWidth;
  // Quarter-ellipse arc center sitting in front of the balcony edge
  const centerX = dir * 11.2;
  const centerZ = BALCONY.frontZ + 5.2;
  const radiusX = 4.6;
  const radiusZ = 5.2;

  return (
    <group name={`${side}-curved-staircase`}>
      {Array.from({ length: steps }).map((_, i) => {
        const t = (i + 0.5) / steps;
        const angle = t * (Math.PI / 2); // 0 -> 90 deg
        // Sweeps from outward (floor, near hall side) inward to balcony edge (Z = -6.0)
        const px = centerX - dir * Math.sin(angle) * radiusX;
        const pz = centerZ - Math.sin(angle) * radiusZ * 0.15 - (1 - Math.cos(angle)) * radiusZ;
        const pyTop = t * BALCONY.topY;
        const yaw = dir * (angle * 0.75);

        return (
          <group key={`${side}-step-${i}`} position={[px, 0, pz]} rotation={[0, yaw, 0]}>
            {/* Stepped box placeholder */}
            <mesh position={[0, pyTop / 2, 0]} castShadow receiveShadow>
              <boxGeometry args={[width, pyTop, 0.72]} />
              <meshStandardMaterial color="#eee8dc" roughness={0.4} />
            </mesh>
            {/* Outer placeholder balustrade post */}
            <mesh position={[dir * (width / 2 - 0.08), pyTop + 0.45, 0]}>
              <cylinderGeometry args={[0.055, 0.055, 0.9, 8]} />
              <meshStandardMaterial color="#c8a45e" roughness={0.32} metalness={0.8} />
            </mesh>
            {/* Inner placeholder balustrade post */}
            <mesh position={[-dir * (width / 2 - 0.08), pyTop + 0.45, 0]}>
              <cylinderGeometry args={[0.05, 0.05, 0.9, 8]} />
              <meshStandardMaterial color="#d4b06a" roughness={0.34} metalness={0.78} />
            </mesh>
          </group>
        );
      })}
      {/* Sweeping curved handrail placeholders (inner & outer arcs) */}
      {[1, -1].map((edge, eIdx) => (
        <group key={`${side}-rail-${eIdx}`}>
          {Array.from({ length: steps - 1 }).map((_, i) => {
            const t1 = (i + 0.5) / steps;
            const t2 = (i + 1.5) / steps;
            const a1 = t1 * (Math.PI / 2);
            const a2 = t2 * (Math.PI / 2);
            const offset = edge * (width / 2 - 0.08);
            const x1 = centerX - dir * Math.sin(a1) * radiusX + offset * Math.cos(a1 * 0.75);
            const z1 = centerZ - Math.sin(a1) * radiusZ * 0.15 - (1 - Math.cos(a1)) * radiusZ;
            const y1 = t1 * BALCONY.topY + 0.9;
            const x2 = centerX - dir * Math.sin(a2) * radiusX + offset * Math.cos(a2 * 0.75);
            const z2 = centerZ - Math.sin(a2) * radiusZ * 0.15 - (1 - Math.cos(a2)) * radiusZ;
            const y2 = t2 * BALCONY.topY + 0.9;
            const dx = x2 - x1;
            const dy = y2 - y1;
            const dz = z2 - z1;
            const len = Math.sqrt(dx * dx + dy * dy + dz * dz);
            const horiz = Math.sqrt(dx * dx + dz * dz);

            return (
              <mesh
                key={`${side}-seg-${i}`}
                position={[(x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2]}
                rotation={[Math.atan2(dy, horiz), Math.atan2(dx, dz), 0]}
              >
                <boxGeometry args={[0.1, 0.1, len + 0.08]} />
                <meshStandardMaterial color="#c8a45e" roughness={0.28} metalness={0.82} />
              </mesh>
            );
          })}
        </group>
      ))}
    </group>
  );
}

function WallSconce({ position, rotation = [0, 0, 0] }) {
  return (
    <group position={position} rotation={rotation}>
      <mesh>
        <boxGeometry args={[0.18, 0.38, 0.1]} />
        <meshStandardMaterial color="#c8a45e" roughness={0.28} metalness={0.85} />
      </mesh>
      <mesh position={[0, 0.16, 0.16]}>
        <sphereGeometry args={[0.11, 12, 12]} />
        <meshStandardMaterial
          color="#fff4d6"
          emissive="#f4c66d"
          emissiveIntensity={1.3}
          roughness={0.2}
        />
      </mesh>
    </group>
  );
}

// Milestone 02: Basic Gallery Blockout & Architecture (using existing marble/gold placeholder styling)
export function GalleryArchitecture() {
  const marbleTex = useMemo(() => getMarbleFloorTexture(), []);
  const wallTex = useMemo(() => getWallPlasterTexture(), []);
  const leftSignTex = useMemo(
    () => getSignTexture('LEFT WING', 'Academic, Certifications & Awards', { fontSize: 44 }),
    []
  );
  const rightSignTex = useMemo(
    () => getSignTexture('RIGHT WING', 'Projects, Skills & Experience', { fontSize: 44 }),
    []
  );

  const dividerSideLen = HALL.halfD - WING.openingHalfZ; // 10 - 4.2 = 5.8
  const dividerSideCenterZ = WING.openingHalfZ + dividerSideLen / 2; // 7.1
  const dividerTopHeight = HALL.height - WING.openingHeight; // 12 - 5.4 = 6.6
  const dividerTopCenterY = WING.openingHeight + dividerTopHeight / 2; // 8.7

  return (
    <group name="gallery-architecture">
      {/* Main Hall floor (30 × 20) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[HALL.width, HALL.depth]} />
        <meshStandardMaterial map={marbleTex} roughness={0.22} metalness={0.08} />
      </mesh>
      {/* Left Gallery Wing floor (12 × 18) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[WING.leftCenterX, 0, 0]} receiveShadow>
        <planeGeometry args={[WING.width, WING.depth]} />
        <meshStandardMaterial map={marbleTex} roughness={0.24} metalness={0.06} />
      </mesh>
      {/* Right Gallery Wing floor (12 × 18) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[WING.rightCenterX, 0, 0]} receiveShadow>
        <planeGeometry args={[WING.width, WING.depth]} />
        <meshStandardMaterial map={marbleTex} roughness={0.24} metalness={0.06} />
      </mesh>

      {/* Main Hall ceiling (height = 12) */}
      <mesh position={[0, HALL.height + 0.25, 0]} receiveShadow>
        <boxGeometry args={[HALL.width + 0.6, 0.5, HALL.depth + 0.6]} />
        <meshStandardMaterial color="#f5f1e9" roughness={0.68} />
      </mesh>
      {/* Coffered ceiling beams */}
      {[-12, -8, -4, 0, 4, 8, 12].map((z, idx) => (
        <mesh key={`beam-z-${idx}`} position={[0, HALL.height - 0.16, z]}>
          <boxGeometry args={[HALL.width, 0.32, 0.5]} />
          <meshStandardMaterial color="#e0d6c4" roughness={0.55} />
        </mesh>
      ))}
      {/* Central skylight panel */}
      <mesh position={[0, HALL.height - 0.04, 0]}>
        <boxGeometry args={[7.2, 0.08, HALL.depth - 6]} />
        <meshStandardMaterial
          color="#fdf9ef"
          emissive="#fff6e0"
          emissiveIntensity={0.45}
          roughness={0.2}
        />
      </mesh>
      {[-3.65, 3.65].map((x, idx) => (
        <mesh key={`sky-trim-${idx}`} position={[x, HALL.height - 0.14, 0]}>
          <boxGeometry args={[0.18, 0.22, HALL.depth - 5.6]} />
          <meshStandardMaterial color="#c8a45e" roughness={0.3} metalness={0.8} />
        </mesh>
      ))}

      {/* Wing ceilings */}
      {[WING.leftCenterX, WING.rightCenterX].map((wx, idx) => (
        <group key={`wing-ceil-${idx}`}>
          <mesh position={[wx, WING.height + 0.22, 0]}>
            <boxGeometry args={[WING.width + 0.6, 0.45, WING.depth + 0.6]} />
            <meshStandardMaterial color="#f3eee4" roughness={0.65} />
          </mesh>
          <mesh position={[wx, WING.height - 0.04, 0]}>
            <boxGeometry args={[3.2, 0.08, 11]} />
            <meshStandardMaterial
              color="#fff9eb"
              emissive="#fff3d6"
              emissiveIntensity={0.4}
              roughness={0.2}
            />
          </mesh>
        </group>
      ))}

      {/* Main Hall structural pillars */}
      {PILLAR_POSITIONS.map((pos, idx) => (
        <GoldenPillar key={`pillar-${idx}`} position={pos} />
      ))}

      {/* LEFT & RIGHT MAIN HALL DIVIDER WALLS (with wide open archways Z: -4.2..+4.2) */}
      {[-HALL.halfW, HALL.halfW].map((xSide, sIdx) => (
        <group key={`divider-${sIdx}`}>
          {/* North segment */}
          <mesh position={[xSide, HALL.height / 2, -dividerSideCenterZ]} receiveShadow castShadow>
            <boxGeometry args={[HALL.wallThickness, HALL.height, dividerSideLen]} />
            <meshStandardMaterial map={wallTex} roughness={0.72} />
          </mesh>
          {/* South segment */}
          <mesh position={[xSide, HALL.height / 2, dividerSideCenterZ]} receiveShadow castShadow>
            <boxGeometry args={[HALL.wallThickness, HALL.height, dividerSideLen]} />
            <meshStandardMaterial map={wallTex} roughness={0.72} />
          </mesh>
          {/* Upper wall above archway opening */}
          <mesh position={[xSide, dividerTopCenterY, 0]} receiveShadow>
            <boxGeometry args={[HALL.wallThickness, dividerTopHeight, WING.openingHalfZ * 2]} />
            <meshStandardMaterial map={wallTex} roughness={0.72} />
          </mesh>
          {/* Gold archway trim */}
          <mesh position={[xSide, WING.openingHeight + 0.14, 0]}>
            <boxGeometry args={[0.72, 0.28, WING.openingHalfZ * 2 + 0.4]} />
            <meshStandardMaterial color="#c8a45e" roughness={0.3} metalness={0.82} />
          </mesh>
          {/* Wing label plaque above each archway */}
          <mesh
            position={[xSide + (sIdx === 0 ? 0.36 : -0.36), 6.65, 0]}
            rotation={[0, sIdx === 0 ? Math.PI / 2 : -Math.PI / 2, 0]}
          >
            <planeGeometry args={[6.4, 1.32]} />
            <meshStandardMaterial
              map={sIdx === 0 ? leftSignTex : rightSignTex}
              roughness={0.4}
            />
          </mesh>
        </group>
      ))}

      {/* LEFT GALLERY WING OUTER WALLS (12 × 18, X: -27..-15, Z: -9..+9) */}
      <mesh position={[-(HALL.halfW + WING.width), WING.height / 2, 0]} receiveShadow>
        <boxGeometry args={[HALL.wallThickness, WING.height, WING.depth + 0.6]} />
        <meshStandardMaterial map={wallTex} roughness={0.72} />
      </mesh>
      <mesh position={[WING.leftCenterX, WING.height / 2, -WING.halfD]} receiveShadow>
        <boxGeometry args={[WING.width + 0.6, WING.height, HALL.wallThickness]} />
        <meshStandardMaterial map={wallTex} roughness={0.72} />
      </mesh>
      <mesh position={[WING.leftCenterX, WING.height / 2, WING.halfD]} receiveShadow>
        <boxGeometry args={[WING.width + 0.6, WING.height, HALL.wallThickness]} />
        <meshStandardMaterial map={wallTex} roughness={0.72} />
      </mesh>

      {/* RIGHT GALLERY WING OUTER WALLS (12 × 18, X: +15..+27, Z: -9..+9) */}
      <mesh position={[HALL.halfW + WING.width, WING.height / 2, 0]} receiveShadow>
        <boxGeometry args={[HALL.wallThickness, WING.height, WING.depth + 0.6]} />
        <meshStandardMaterial map={wallTex} roughness={0.72} />
      </mesh>
      <mesh position={[WING.rightCenterX, WING.height / 2, -WING.halfD]} receiveShadow>
        <boxGeometry args={[WING.width + 0.6, WING.height, HALL.wallThickness]} />
        <meshStandardMaterial map={wallTex} roughness={0.72} />
      </mesh>
      <mesh position={[WING.rightCenterX, WING.height / 2, WING.halfD]} receiveShadow>
        <boxGeometry args={[WING.width + 0.6, WING.height, HALL.wallThickness]} />
        <meshStandardMaterial map={wallTex} roughness={0.72} />
      </mesh>

      {/* Wainscoting baseboard strip along wing walls */}
      {[WING.leftCenterX, WING.rightCenterX].map((wx, idx) => (
        <group key={`wainscot-${idx}`}>
          <mesh position={[wx, 0.14, -WING.halfD + 0.34]}>
            <boxGeometry args={[WING.width - 0.6, 0.28, 0.08]} />
            <meshStandardMaterial color="#c8a45e" roughness={0.35} metalness={0.75} />
          </mesh>
          <mesh position={[wx, 0.14, WING.halfD - 0.34]}>
            <boxGeometry args={[WING.width - 0.6, 0.28, 0.08]} />
            <meshStandardMaterial color="#c8a45e" roughness={0.35} metalness={0.75} />
          </mesh>
        </group>
      ))}

      {/* CENTRAL STRAIGHT GRAND STAIRCASE (width = 8) */}
      <StraightStaircase
        x={0}
        zStart={STAIRCASE.centralZStart}
        zEnd={STAIRCASE.centralZEnd}
        width={STAIRCASE.centralWidth}
        yStart={0}
        yEnd={BALCONY.topY}
        steps={STAIRCASE.centralSteps}
      />

      {/* LEFT & RIGHT CURVED STAIRCASE PLACEHOLDERS */}
      <CurvedSideStaircase side="left" />
      <CurvedSideStaircase side="right" />

      {/* UPPER LANDING & BALCONY STRUCTURE (depth = 4, Z: -10..-6, top Y = 4.4) */}
      <group name="upper-balcony">
        {/* Balcony floor slab */}
        <mesh position={[0, BALCONY.topY - BALCONY.thickness / 2, BALCONY.centerZ]} receiveShadow castShadow>
          <boxGeometry args={[BALCONY.width - 0.4, BALCONY.thickness, BALCONY.depth]} />
          <meshStandardMaterial color="#ece5d8" roughness={0.48} />
        </mesh>

        {/* Left & Right balcony railing placeholders (leaving center X: -4..+4 open for grand staircase) */}
        {[-1, 1].map((side, sIdx) => {
          const innerEdge = STAIRCASE.centralHalfW + 0.1; // 4.1
          const outerEdge = HALL.halfW - 0.4; // 14.6
          const railW = outerEdge - innerEdge; // 10.5
          const railCenterX = side * (innerEdge + railW / 2);
          const postCount = 10;

          return (
            <group key={`balcony-rail-${sIdx}`}>
              {/* Top rail */}
              <mesh position={[railCenterX, BALCONY.topY + 1.0, BALCONY.frontZ + 0.08]}>
                <boxGeometry args={[railW, 0.16, 0.16]} />
                <meshStandardMaterial color="#c8a45e" roughness={0.28} metalness={0.85} />
              </mesh>
              {/* Baluster placeholder posts */}
              {Array.from({ length: postCount }).map((_, i) => (
                <mesh
                  key={`baluster-${sIdx}-${i}`}
                  position={[
                    side * (innerEdge + (i / (postCount - 1)) * railW),
                    BALCONY.topY + 0.5,
                    BALCONY.frontZ + 0.08,
                  ]}
                >
                  <cylinderGeometry args={[0.055, 0.055, 0.96, 8]} />
                  <meshStandardMaterial color="#d4b06a" roughness={0.32} metalness={0.78} />
                </mesh>
              ))}
            </group>
          );
        })}
      </group>

      {/* Warm brass wall sconces */}
      <WallSconce position={[-14.62, 3.8, 12.2]} rotation={[0, Math.PI / 2, 0]} />
      <WallSconce position={[14.62, 3.8, 12.2]} rotation={[0, -Math.PI / 2, 0]} />
      <WallSconce position={[-14.62, 3.8, 6.2]} rotation={[0, Math.PI / 2, 0]} />
      <WallSconce position={[14.62, 3.8, 6.2]} rotation={[0, -Math.PI / 2, 0]} />
      <WallSconce position={[-26.6, 3.8, -4.2]} rotation={[0, Math.PI / 2, 0]} />
      <WallSconce position={[-26.6, 3.8, 4.2]} rotation={[0, Math.PI / 2, 0]} />
      <WallSconce position={[26.6, 3.8, -4.2]} rotation={[0, -Math.PI / 2, 0]} />
      <WallSconce position={[26.6, 3.8, 4.2]} rotation={[0, -Math.PI / 2, 0]} />
    </group>
  );
}

import { useMemo } from 'react';
import * as THREE from 'three';
import { MeshReflectorMaterial } from '@react-three/drei';
import { BALCONY, HALL, PILLAR_POSITIONS, STAIRCASE, WING } from './galleryLayout';
import {
  getAOGradientTexture,
  getColumnMarblePBR,
  getDarkMarbleTexture,
  getMarbleFloorPBR,
  getRadialAOTexture,
  getSignTexture,
  getWallPlasterPBR,
} from './textures';

// Shared turned classical baluster geometry (urn silhouette via LatheGeometry)
function useBalusterGeometry() {
  return useMemo(() => {
    const pts = [
      new THREE.Vector2(0.085, 0.0),
      new THREE.Vector2(0.085, 0.09),
      new THREE.Vector2(0.055, 0.16),
      new THREE.Vector2(0.095, 0.3),  // urn belly
      new THREE.Vector2(0.075, 0.48),
      new THREE.Vector2(0.042, 0.66), // slender neck
      new THREE.Vector2(0.068, 0.78), // collar ring
      new THREE.Vector2(0.052, 0.85),
      new THREE.Vector2(0.082, 0.92), // top plinth
    ];
    return new THREE.LatheGeometry(pts, 12);
  }, []);
}

function OrnateNewelPost({ position, height = 1.18, darkMarbleTex }) {
  return (
    <group position={position}>
      {/* Dark marble pedestal base */}
      <mesh position={[0, 0.18, 0]} castShadow>
        <boxGeometry args={[0.32, 0.36, 0.32]} />
        <meshStandardMaterial map={darkMarbleTex} roughness={0.3} metalness={0.08} />
      </mesh>
      {/* Fluted/squared shaft */}
      <mesh position={[0, 0.36 + (height - 0.56) / 2, 0]} castShadow>
        <boxGeometry args={[0.24, height - 0.56, 0.24]} />
        <meshStandardMaterial color="#e8dfd0" roughness={0.34} />
      </mesh>
      {/* Gold cap collar */}
      <mesh position={[0, height - 0.18, 0]}>
        <boxGeometry args={[0.32, 0.08, 0.32]} />
        <meshStandardMaterial color="#cfa553" roughness={0.22} metalness={0.9} />
      </mesh>
      {/* Sculpted golden orb finial */}
      <mesh position={[0, height - 0.02, 0]}>
        <sphereGeometry args={[0.125, 16, 16]} />
        <meshStandardMaterial color="#ddb86b" roughness={0.18} metalness={0.92} />
      </mesh>
    </group>
  );
}

function GoldenPillar({ position, height = HALL.height - 0.5, colPbr, darkMarbleTex, aoDiscTex }) {
  return (
    <group position={position}>
      {/* Baked radial ambient occlusion contact shadow on the marble floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]}>
        <planeGeometry args={[3.4, 3.4]} />
        <meshBasicMaterial map={aoDiscTex} transparent depthWrite={false} opacity={0.78} />
      </mesh>
      {/* Honed dark Emperador marble plinth base */}
      <mesh position={[0, 0.34, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.28, 0.68, 1.28]} />
        <meshStandardMaterial map={darkMarbleTex} roughness={0.32} metalness={0.08} />
      </mesh>
      {/* Thin gold plinth cap trim */}
      <mesh position={[0, 0.71, 0]}>
        <boxGeometry args={[1.38, 0.08, 1.38]} />
        <meshStandardMaterial color="#c99f4f" roughness={0.24} metalness={0.88} />
      </mesh>
      {/* Gold torus base ring */}
      <mesh position={[0, 0.82, 0]}>
        <cylinderGeometry args={[0.56, 0.64, 0.16, 24]} />
        <meshStandardMaterial color="#d2ab5d" roughness={0.22} metalness={0.9} />
      </mesh>
      {/* Fluted Carrara ivory marble shaft */}
      <mesh position={[0, height / 2, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.45, 0.52, height - 1.55, 28]} />
        <meshStandardMaterial
          map={colPbr.map}
          roughnessMap={colPbr.roughnessMap}
          bumpMap={colPbr.bumpMap}
          bumpScale={0.035}
          roughness={0.42}
          metalness={0.05}
        />
      </mesh>
      {/* Gold necking & capital */}
      <mesh position={[0, height - 0.74, 0]}>
        <cylinderGeometry args={[0.64, 0.45, 0.48, 24]} />
        <meshStandardMaterial color="#c99f4f" roughness={0.22} metalness={0.9} />
      </mesh>
      <mesh position={[0, height - 0.38, 0]}>
        <boxGeometry args={[1.34, 0.24, 1.34]} />
        <meshStandardMaterial color="#d6b267" roughness={0.24} metalness={0.88} />
      </mesh>
    </group>
  );
}

// Reusable straight grand flight with protruding marble nosings, crimson velvet runner,
// brass stair rods, dark marble flanking stringers, turned balusters & golden handrails.
function StraightFlight({
  zStart,
  zEnd,
  yStart,
  yEnd,
  width,
  steps,
  balusterGeo,
  darkMarbleTex,
}) {
  const dz = (zEnd - zStart) / steps;
  const dy = (yEnd - yStart) / steps;
  const run = Math.abs(zEnd - zStart);
  const rise = yEnd - yStart;
  const slopeAngle = Math.atan2(rise, run);
  const railLength = Math.sqrt(run * run + rise * rise);

  return (
    <group>
      {Array.from({ length: steps }).map((_, i) => {
        const stepTop = yStart + (i + 1) * dy;
        const zCenter = zStart + (i + 0.5) * dz;
        const supportH = stepTop;
        return (
          <group key={`sstep-${i}`}>
            {/* Solid stone riser support */}
            <mesh position={[0, supportH / 2, zCenter]} castShadow receiveShadow>
              <boxGeometry args={[width, supportH, Math.abs(dz) + 0.02]} />
              <meshStandardMaterial color="#d9cfbf" roughness={0.46} />
            </mesh>
            {/* Polished ivory marble tread with subtle protruding nosing lip */}
            <mesh position={[0, stepTop - 0.028, zCenter + 0.025]} receiveShadow>
              <boxGeometry args={[width + 0.08, 0.056, Math.abs(dz) + 0.09]} />
              <meshStandardMaterial color="#f2ece0" roughness={0.22} metalness={0.08} />
            </mesh>
            {/* Deep crimson velvet central runner (horizontal tread + vertical riser face, zero Z-fighting) */}
            <mesh position={[0, stepTop + 0.018, zCenter + 0.025]} receiveShadow>
              <boxGeometry args={[width * 0.46, 0.032, Math.abs(dz) + 0.095]} />
              <meshStandardMaterial color="#681f24" roughness={0.92} />
            </mesh>
            <mesh position={[0, stepTop - dy / 2, zCenter + Math.abs(dz) / 2 + 0.02]} receiveShadow>
              <boxGeometry args={[width * 0.46, dy + 0.02, 0.032]} />
              <meshStandardMaterial color="#55191d" roughness={0.94} />
            </mesh>
            {/* Antique-gold stair rod tucked cleanly at each step crease */}
            <mesh
              position={[0, stepTop + 0.038, zCenter + Math.abs(dz) * 0.46]}
              rotation={[0, 0, Math.PI / 2]}
            >
              <cylinderGeometry args={[0.024, 0.024, width * 0.49, 8]} />
              <meshStandardMaterial color="#d6b060" roughness={0.2} metalness={0.92} />
            </mesh>
          </group>
        );
      })}

      {/* Dark Emperador marble flanking stringers */}
      {[-width / 2 - 0.16, width / 2 + 0.16].map((sx, sIdx) => (
        <group key={`stringer-${sIdx}`}>
          <mesh
            position={[sx, yStart + rise / 2 + 0.06, (zStart + zEnd) / 2]}
            rotation={[slopeAngle, 0, 0]}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[0.32, 0.38, railLength + 0.28]} />
            <meshStandardMaterial map={darkMarbleTex} roughness={0.3} metalness={0.08} />
          </mesh>
          {/* Thin gold trim capping each stringer */}
          <mesh
            position={[sx, yStart + rise / 2 + 0.27, (zStart + zEnd) / 2]}
            rotation={[slopeAngle, 0, 0]}
          >
            <boxGeometry args={[0.34, 0.05, railLength + 0.3]} />
            <meshStandardMaterial color="#cfa553" roughness={0.22} metalness={0.9} />
          </mesh>

          {/* Turned classical balusters along each flight */}
          {Array.from({ length: steps - 1 }).map((_, bi) => {
            const t = (bi + 1) / steps;
            const by = yStart + t * rise + 0.18;
            const bz = zStart + t * (zEnd - zStart);
            return (
              <mesh
                key={`bal-${sIdx}-${bi}`}
                geometry={balusterGeo}
                position={[sx, by, bz]}
              >
                <meshStandardMaterial color="#d4ab5b" roughness={0.26} metalness={0.86} />
              </mesh>
            );
          })}

          {/* Continuous polished antique-gold handrail */}
          <mesh
            position={[sx, yStart + rise / 2 + 1.08, (zStart + zEnd) / 2]}
            rotation={[slopeAngle, 0, 0]}
          >
            <boxGeometry args={[0.19, 0.12, railLength + 0.22]} />
            <meshStandardMaterial color="#d8b263" roughness={0.2} metalness={0.92} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

// Smoothly merged curved annular quarter-circle flight (sweeps seamlessly from mid-landing to balcony)
function MergedCurvedFlight({ side = 'left', balusterGeo, darkMarbleTex }) {
  const dir = side === 'left' ? -1 : 1;
  const cx = dir * STAIRCASE.landingHalfW;
  const cz = BALCONY.frontZ;
  const innerR = STAIRCASE.curveInnerR;
  const outerR = STAIRCASE.curveOuterR;
  const steps = STAIRCASE.curveSteps;
  const yStart = STAIRCASE.midY;
  const yEnd = BALCONY.topY;

  // Build smooth continuous curved TubeGeometry handrails for inner & outer arcs
  const { innerRailGeo, outerRailGeo, innerStringerGeo, outerStringerGeo } = useMemo(() => {
    const buildCurve = (radius, yOffset) => {
      const pts = [];
      for (let i = 0; i <= 20; i++) {
        const t = i / 20;
        const a = t * (Math.PI / 2);
        const px = cx + dir * Math.sin(a) * radius;
        const pz = cz + Math.cos(a) * radius;
        const py = yStart + t * (yEnd - yStart) + yOffset;
        pts.push(new THREE.Vector3(px, py, pz));
      }
      return new THREE.CatmullRomCurve3(pts);
    };

    const innerRail = buildCurve(innerR + 0.12, 1.04);
    const outerRail = buildCurve(outerR - 0.12, 1.04);
    const innerStr = buildCurve(innerR + 0.08, 0.12);
    const outerStr = buildCurve(outerR - 0.08, 0.12);

    return {
      innerRailGeo: new THREE.TubeGeometry(innerRail, 28, 0.08, 10, false),
      outerRailGeo: new THREE.TubeGeometry(outerRail, 28, 0.08, 10, false),
      innerStringerGeo: new THREE.TubeGeometry(innerStr, 28, 0.14, 8, false),
      outerStringerGeo: new THREE.TubeGeometry(outerStr, 28, 0.14, 8, false),
    };
  }, [cx, cz, dir, innerR, outerR, yStart, yEnd]);

  // Build exact wedge-shaped step geometries via ExtrudeGeometry so there are zero gaps or overlaps
  const wedgeSteps = useMemo(() => {
    const dAngle = (Math.PI / 2) / steps;
    return Array.from({ length: steps }).map((_, i) => {
      const a0 = i * dAngle;
      const a1 = (i + 1) * dAngle + 0.015; // tiny overlap closes hairline seams
      const stepTop = yStart + ((i + 1) / steps) * (yEnd - yStart);
      const shape = new THREE.Shape();
      // Shape in XZ mapped to XY then rotated onto ground plane (sweeps OUTWARD via cx + dir * sin)
      shape.moveTo(cx + dir * Math.sin(a0) * innerR, -(cz + Math.cos(a0) * innerR));
      shape.lineTo(cx + dir * Math.sin(a0) * outerR, -(cz + Math.cos(a0) * outerR));
      shape.lineTo(cx + dir * Math.sin(a1) * outerR, -(cz + Math.cos(a1) * outerR));
      shape.lineTo(cx + dir * Math.sin(a1) * innerR, -(cz + Math.cos(a1) * innerR));
      shape.closePath();

      const bodyGeo = new THREE.ExtrudeGeometry(shape, { depth: stepTop, bevelEnabled: false });
      bodyGeo.rotateX(-Math.PI / 2);

      const treadGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.055, bevelEnabled: false });
      treadGeo.rotateX(-Math.PI / 2);

      const aMid = (a0 + a1) / 2;
      return {
        bodyGeo,
        treadGeo,
        stepTop,
        innerPost: [
          cx + dir * Math.sin(aMid) * (innerR + 0.12),
          stepTop,
          cz + Math.cos(aMid) * (innerR + 0.12),
        ],
        outerPost: [
          cx + dir * Math.sin(aMid) * (outerR - 0.12),
          stepTop,
          cz + Math.cos(aMid) * (outerR - 0.12),
        ],
      };
    });
  }, [cx, cz, dir, innerR, outerR, steps, yStart, yEnd]);

  // Terminal newel post coordinates where each curved flight lands on the upper balcony
  const topInnerX = cx + dir * innerR;
  const topOuterX = cx + dir * outerR;

  return (
    <group name={`${side}-curved-staircase`}>
      {wedgeSteps.map((s, i) => (
        <group key={`${side}-wedge-${i}`}>
          {/* Solid wedge riser extending cleanly to floor */}
          <mesh geometry={s.bodyGeo} castShadow receiveShadow>
            <meshStandardMaterial color="#ddd3c2" roughness={0.44} />
          </mesh>
          {/* Polished ivory marble tread cap */}
          <mesh geometry={s.treadGeo} position={[0, s.stepTop - 0.03, 0]} receiveShadow>
            <meshStandardMaterial color="#f3ede1" roughness={0.2} metalness={0.08} />
          </mesh>
          {/* Turned classical balusters along both inner & outer swept edges */}
          <mesh geometry={balusterGeo} position={s.innerPost}>
            <meshStandardMaterial color="#d4ab5b" roughness={0.26} metalness={0.86} />
          </mesh>
          <mesh geometry={balusterGeo} position={s.outerPost}>
            <meshStandardMaterial color="#d4ab5b" roughness={0.26} metalness={0.86} />
          </mesh>
        </group>
      ))}

      {/* Smooth continuous swept dark-marble fascia stringers */}
      <mesh geometry={innerStringerGeo} castShadow>
        <meshStandardMaterial map={darkMarbleTex} roughness={0.32} />
      </mesh>
      <mesh geometry={outerStringerGeo} castShadow>
        <meshStandardMaterial map={darkMarbleTex} roughness={0.32} />
      </mesh>

      {/* Smooth continuous swept antique-gold handrails */}
      <mesh geometry={innerRailGeo}>
        <meshStandardMaterial color="#d8b263" roughness={0.18} metalness={0.92} />
      </mesh>
      <mesh geometry={outerRailGeo}>
        <meshStandardMaterial color="#d8b263" roughness={0.18} metalness={0.92} />
      </mesh>

      {/* Ornate newel posts framing the balcony arrival */}
      <OrnateNewelPost position={[topInnerX, BALCONY.topY, BALCONY.frontZ]} darkMarbleTex={darkMarbleTex} />
      <OrnateNewelPost position={[topOuterX, BALCONY.topY, BALCONY.frontZ]} darkMarbleTex={darkMarbleTex} />
    </group>
  );
}

// Unified bifurcated Imperial Grand Staircase centerpiece
function GrandImperialStaircase({ balusterGeo, darkMarbleTex }) {
  const landingW = STAIRCASE.landingHalfW * 2;
  const landingD = STAIRCASE.landingZSouth - STAIRCASE.landingZNorth;
  const landingCenterZ = (STAIRCASE.landingZSouth + STAIRCASE.landingZNorth) / 2;

  return (
    <group name="imperial-grand-staircase">
      {/* 1. Lower Central Flight (floor -> mid-landing) */}
      <StraightFlight
        zStart={STAIRCASE.lowerZStart}
        zEnd={STAIRCASE.lowerZEnd}
        yStart={0}
        yEnd={STAIRCASE.midY}
        width={STAIRCASE.centralWidth}
        steps={STAIRCASE.lowerSteps}
        balusterGeo={balusterGeo}
        darkMarbleTex={darkMarbleTex}
      />

      {/* Base newel posts welcoming visitors at the foot of the grand staircase */}
      <OrnateNewelPost position={[-STAIRCASE.centralHalfW - 0.16, 0, STAIRCASE.lowerZStart]} height={1.24} darkMarbleTex={darkMarbleTex} />
      <OrnateNewelPost position={[STAIRCASE.centralHalfW + 0.16, 0, STAIRCASE.lowerZStart]} height={1.24} darkMarbleTex={darkMarbleTex} />

      {/* 2. Sculpted Grand Mid-Landing Platform (Y = 2.2) */}
      <group name="staircase-mid-landing">
        {/* Solid plinth block */}
        <mesh position={[0, STAIRCASE.midY / 2, landingCenterZ]} castShadow receiveShadow>
          <boxGeometry args={[landingW, STAIRCASE.midY, landingD]} />
          <meshStandardMaterial color="#dfd6c6" roughness={0.42} />
        </mesh>
        {/* Polished top marble deck */}
        <mesh position={[0, STAIRCASE.midY - 0.025, landingCenterZ]} receiveShadow>
          <boxGeometry args={[landingW + 0.16, 0.05, landingD + 0.12]} />
          <meshStandardMaterial color="#f2ece0" roughness={0.22} metalness={0.08} />
        </mesh>
        {/* Dark Emperador marble inlaid border frame */}
        <mesh position={[0, STAIRCASE.midY + 0.005, landingCenterZ]} receiveShadow>
          <boxGeometry args={[landingW - 0.7, 0.015, landingD - 0.5]} />
          <meshStandardMaterial map={darkMarbleTex} roughness={0.28} />
        </mesh>
        {/* Center cream marble inset panel */}
        <mesh position={[0, STAIRCASE.midY + 0.012, landingCenterZ]} receiveShadow>
          <boxGeometry args={[landingW - 1.3, 0.015, landingD - 1.0]} />
          <meshStandardMaterial color="#ede5d8" roughness={0.24} />
        </mesh>
        {/* Crimson runner carpet bridge across mid-landing connecting lower & upper flights */}
        <mesh position={[0, STAIRCASE.midY + 0.028, landingCenterZ]} receiveShadow>
          <boxGeometry args={[STAIRCASE.centralWidth * 0.46, 0.032, landingD + 0.08]} />
          <meshStandardMaterial color="#681f24" roughness={0.92} />
        </mesh>
        {/* Golden edge fascia molding */}
        <mesh position={[0, STAIRCASE.midY - 0.08, STAIRCASE.landingZSouth + 0.05]}>
          <boxGeometry args={[landingW + 0.2, 0.1, 0.1]} />
          <meshStandardMaterial color="#cfa553" roughness={0.22} metalness={0.9} />
        </mesh>

        {/* Ornate corner newel posts framing the bifurcation into left/right curved & upper central flights */}
        <OrnateNewelPost position={[-STAIRCASE.landingHalfW, STAIRCASE.midY, STAIRCASE.landingZSouth]} darkMarbleTex={darkMarbleTex} />
        <OrnateNewelPost position={[STAIRCASE.landingHalfW, STAIRCASE.midY, STAIRCASE.landingZSouth]} darkMarbleTex={darkMarbleTex} />
        <OrnateNewelPost position={[-STAIRCASE.landingHalfW, STAIRCASE.midY, STAIRCASE.landingZNorth]} darkMarbleTex={darkMarbleTex} />
        <OrnateNewelPost position={[STAIRCASE.landingHalfW, STAIRCASE.midY, STAIRCASE.landingZNorth]} darkMarbleTex={darkMarbleTex} />
        {/* Inner short balustrade wing segments connecting central rail (X=±4.16) to landing outer corners (X=±5.2) */}
        {[-1, 1].map((side) => (
          <group key={`landing-wing-rail-${side}`}>
            <mesh position={[side * 4.68, STAIRCASE.midY + 1.02, STAIRCASE.landingZSouth]}>
              <boxGeometry args={[1.1, 0.12, 0.16]} />
              <meshStandardMaterial color="#d8b263" roughness={0.2} metalness={0.92} />
            </mesh>
            <mesh geometry={balusterGeo} position={[side * 4.68, STAIRCASE.midY + 0.06, STAIRCASE.landingZSouth]}>
              <meshStandardMaterial color="#d4ab5b" roughness={0.26} metalness={0.86} />
            </mesh>
          </group>
        ))}
      </group>

      {/* 3. Upper Central Flight (mid-landing -> upper balcony) */}
      <StraightFlight
        zStart={STAIRCASE.upperZStart}
        zEnd={STAIRCASE.upperZEnd}
        yStart={STAIRCASE.midY}
        yEnd={BALCONY.topY}
        width={STAIRCASE.centralWidth}
        steps={STAIRCASE.upperSteps}
        balusterGeo={balusterGeo}
        darkMarbleTex={darkMarbleTex}
      />

      {/* 4. Seamlessly Merged Left & Right Curved Flights (mid-landing -> upper balcony) */}
      <MergedCurvedFlight side="left" balusterGeo={balusterGeo} darkMarbleTex={darkMarbleTex} />
      <MergedCurvedFlight side="right" balusterGeo={balusterGeo} darkMarbleTex={darkMarbleTex} />
    </group>
  );
}

// Classical gold-bordered boiserie wall panel (adds architectural framing around paintings & empty walls)
function WallPanelFrame({ position, rotation = [0, 0, 0], width, height, recessed = true }) {
  const b = 0.065;
  const d = 0.05;
  return (
    <group position={position} rotation={rotation}>
      {recessed && (
        <mesh position={[0, 0, -0.004]}>
          <planeGeometry args={[width - b * 1.4, height - b * 1.4]} />
          <meshStandardMaterial color="#c0b29b" roughness={0.82} />
        </mesh>
      )}
      {/* Top gold border */}
      <mesh position={[0, height / 2 - b / 2, d / 2]}>
        <boxGeometry args={[width, b, d]} />
        <meshStandardMaterial color="#cca252" roughness={0.24} metalness={0.88} />
      </mesh>
      {/* Bottom gold border */}
      <mesh position={[0, -height / 2 + b / 2, d / 2]}>
        <boxGeometry args={[width, b, d]} />
        <meshStandardMaterial color="#cca252" roughness={0.24} metalness={0.88} />
      </mesh>
      {/* Left gold border */}
      <mesh position={[-width / 2 + b / 2, 0, d / 2]}>
        <boxGeometry args={[b, height, d]} />
        <meshStandardMaterial color="#cca252" roughness={0.24} metalness={0.88} />
      </mesh>
      {/* Right gold border */}
      <mesh position={[width / 2 - b / 2, 0, d / 2]}>
        <boxGeometry args={[b, height, d]} />
        <meshStandardMaterial color="#cca252" roughness={0.24} metalness={0.88} />
      </mesh>
    </group>
  );
}

// Soft vertical baked AO plane positioned along wall bases and ceiling coves
function WallAOBand({ position, rotation = [0, 0, 0], width, height = 1.6, flip = false, aoTex }) {
  return (
    <mesh position={position} rotation={[rotation[0], rotation[1], flip ? Math.PI : rotation[2]]}>
      <planeGeometry args={[width, height]} />
      <meshBasicMaterial map={aoTex} transparent depthWrite={false} opacity={0.7} />
    </mesh>
  );
}

function WallSconce({ position, rotation = [0, 0, 0] }) {
  return (
    <group position={position} rotation={rotation}>
      <mesh>
        <boxGeometry args={[0.2, 0.42, 0.1]} />
        <meshStandardMaterial color="#cca252" roughness={0.22} metalness={0.9} />
      </mesh>
      <mesh position={[0, 0.18, 0.17]}>
        <sphereGeometry args={[0.12, 12, 12]} />
        <meshStandardMaterial
          color="#fff4d6"
          emissive="#f6be5a"
          emissiveIntensity={1.65}
          roughness={0.18}
        />
      </mesh>
      <pointLight position={[0, 0.18, 0.6]} intensity={9} distance={10} decay={2} color="#ffd08a" />
    </group>
  );
}

// Milestone 02 + Visual Polish + Unified Imperial Grand Staircase
export function GalleryArchitecture() {
  const floorPbr = useMemo(() => getMarbleFloorPBR(7, 8), []);
  const wingFloorPbr = useMemo(() => getMarbleFloorPBR(4, 5), []);
  const wallPbr = useMemo(() => getWallPlasterPBR(4, 2), []);
  const colPbr = useMemo(() => getColumnMarblePBR(), []);
  const darkMarbleTex = useMemo(() => getDarkMarbleTexture(), []);
  const aoTex = useMemo(() => getAOGradientTexture(), []);
  const aoDiscTex = useMemo(() => getRadialAOTexture(), []);
  const balusterGeo = useBalusterGeometry();
  const leftSignTex = useMemo(
    () => getSignTexture('LEFT WING', 'Academic, Certifications & Awards', { fontSize: 44 }),
    []
  );
  const rightSignTex = useMemo(
    () => getSignTexture('RIGHT WING', 'Projects, Skills & Experience', { fontSize: 44 }),
    []
  );

  const dividerSideLen = HALL.halfD - WING.openingHalfZ;
  const dividerSideCenterZ = WING.openingHalfZ + dividerSideLen / 2;
  const dividerTopHeight = HALL.height - WING.openingHeight;
  const dividerTopCenterY = WING.openingHeight + dividerTopHeight / 2;

  // Segmented balcony balustrades leaving ALL 3 staircase arrival openings clear
  const balconyRailSpans = [
    [-14.6, STAIRCASE.leftArrivalOuterX],
    [STAIRCASE.leftArrivalInnerX, -STAIRCASE.centralHalfW - 0.1],
    [STAIRCASE.centralHalfW + 0.1, STAIRCASE.rightArrivalInnerX],
    [STAIRCASE.rightArrivalOuterX, 14.6],
  ];

  return (
    <group name="gallery-architecture">
      {/* Main Hall floor (30 × 32) with TRUE planar reflection & differentiated marble PBR */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[HALL.width, HALL.depth]} />
        <MeshReflectorMaterial
          resolution={512}
          blur={[320, 110]}
          mixBlur={0.85}
          mixStrength={0.34}
          mirror={0.26}
          minDepthThreshold={0.6}
          maxDepthThreshold={1.5}
          depthScale={0.18}
          color="#d9cebc"
          map={floorPbr.map}
          roughnessMap={floorPbr.roughnessMap}
          bumpMap={floorPbr.bumpMap}
          bumpScale={0.015}
          roughness={0.28}
          metalness={0.16}
        />
      </mesh>

      {/* Left & Right Gallery Wing floors (12 × 18) with matching differentiated PBR */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[WING.leftCenterX, 0, 0]} receiveShadow>
        <planeGeometry args={[WING.width, WING.depth]} />
        <meshStandardMaterial
          map={wingFloorPbr.map}
          roughnessMap={wingFloorPbr.roughnessMap}
          bumpMap={wingFloorPbr.bumpMap}
          bumpScale={0.014}
          roughness={0.26}
          metalness={0.12}
        />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[WING.rightCenterX, 0, 0]} receiveShadow>
        <planeGeometry args={[WING.width, WING.depth]} />
        <meshStandardMaterial
          map={wingFloorPbr.map}
          roughnessMap={wingFloorPbr.roughnessMap}
          bumpMap={wingFloorPbr.bumpMap}
          bumpScale={0.014}
          roughness={0.26}
          metalness={0.12}
        />
      </mesh>

      {/* Main Hall coffered ceiling */}
      <mesh position={[0, HALL.height + 0.25, 0]} receiveShadow>
        <boxGeometry args={[HALL.width + 0.6, 0.5, HALL.depth + 0.6]} />
        <meshStandardMaterial color="#dfd4c1" roughness={0.72} />
      </mesh>
      {[-12, -8, -4, 0, 4, 8, 12].map((z, idx) => (
        <group key={`beam-z-${idx}`} position={[0, HALL.height - 0.18, z]}>
          <mesh>
            <boxGeometry args={[HALL.width, 0.36, 0.54]} />
            <meshStandardMaterial color="#c9bda8" roughness={0.62} />
          </mesh>
          <mesh position={[0, -0.2, 0]}>
            <boxGeometry args={[HALL.width, 0.06, 0.2]} />
            <meshStandardMaterial color="#cca252" roughness={0.26} metalness={0.86} />
          </mesh>
        </group>
      ))}
      {[-HALL.halfW + 0.42, HALL.halfW - 0.42].map((x, idx) => (
        <mesh key={`crown-x-${idx}`} position={[x, HALL.height - 0.2, 0]}>
          <boxGeometry args={[0.26, 0.24, HALL.depth]} />
          <meshStandardMaterial color="#cca252" roughness={0.24} metalness={0.88} />
        </mesh>
      ))}
      <mesh position={[0, HALL.height - 0.04, 0]}>
        <boxGeometry args={[7.2, 0.08, HALL.depth - 6]} />
        <meshStandardMaterial
          color="#fdf9ef"
          emissive="#dceaff"
          emissiveIntensity={0.55}
          roughness={0.18}
        />
      </mesh>
      {[-3.65, 3.65].map((x, idx) => (
        <mesh key={`sky-trim-${idx}`} position={[x, HALL.height - 0.14, 0]}>
          <boxGeometry args={[0.2, 0.24, HALL.depth - 5.6]} />
          <meshStandardMaterial color="#cca252" roughness={0.24} metalness={0.88} />
        </mesh>
      ))}

      {/* Wing ceilings */}
      {[WING.leftCenterX, WING.rightCenterX].map((wx, idx) => (
        <group key={`wing-ceil-${idx}`}>
          <mesh position={[wx, WING.height + 0.22, 0]}>
            <boxGeometry args={[WING.width + 0.6, 0.45, WING.depth + 0.6]} />
            <meshStandardMaterial color="#dcd1be" roughness={0.7} />
          </mesh>
          <mesh position={[wx, WING.height - 0.04, 0]}>
            <boxGeometry args={[3.2, 0.08, 11]} />
            <meshStandardMaterial
              color="#fff9eb"
              emissive="#ffefd0"
              emissiveIntensity={0.48}
              roughness={0.2}
            />
          </mesh>
        </group>
      ))}

      {/* Main Hall fluted marble pillars with dark plinths & radial AO */}
      {PILLAR_POSITIONS.map((pos, idx) => (
        <GoldenPillar
          key={`pillar-${idx}`}
          position={pos}
          colPbr={colPbr}
          darkMarbleTex={darkMarbleTex}
          aoDiscTex={aoDiscTex}
        />
      ))}

      {/* LEFT & RIGHT MAIN HALL DIVIDER WALLS */}
      {[-HALL.halfW, HALL.halfW].map((xSide, sIdx) => {
        const innerDir = sIdx === 0 ? 1 : -1;
        const rotY = sIdx === 0 ? Math.PI / 2 : -Math.PI / 2;
        return (
          <group key={`divider-${sIdx}`}>
            <mesh position={[xSide, HALL.height / 2, -dividerSideCenterZ]} receiveShadow castShadow>
              <boxGeometry args={[HALL.wallThickness, HALL.height, dividerSideLen]} />
              <meshStandardMaterial
                map={wallPbr.map}
                roughnessMap={wallPbr.roughnessMap}
                bumpMap={wallPbr.bumpMap}
                bumpScale={0.025}
                roughness={0.78}
              />
            </mesh>
            <mesh position={[xSide, HALL.height / 2, dividerSideCenterZ]} receiveShadow castShadow>
              <boxGeometry args={[HALL.wallThickness, HALL.height, dividerSideLen]} />
              <meshStandardMaterial
                map={wallPbr.map}
                roughnessMap={wallPbr.roughnessMap}
                bumpMap={wallPbr.bumpMap}
                bumpScale={0.025}
                roughness={0.78}
              />
            </mesh>
            <mesh position={[xSide, dividerTopCenterY, 0]} receiveShadow>
              <boxGeometry args={[HALL.wallThickness, dividerTopHeight, WING.openingHalfZ * 2]} />
              <meshStandardMaterial
                map={wallPbr.map}
                roughnessMap={wallPbr.roughnessMap}
                bumpMap={wallPbr.bumpMap}
                bumpScale={0.025}
                roughness={0.78}
              />
            </mesh>
            {[-dividerSideCenterZ, dividerSideCenterZ].map((sz, i) => (
              <group key={`trim-seg-${sIdx}-${i}`}>
                <mesh position={[xSide + innerDir * 0.33, 0.24, sz]}>
                  <boxGeometry args={[0.1, 0.48, dividerSideLen]} />
                  <meshStandardMaterial map={darkMarbleTex} roughness={0.34} />
                </mesh>
                <mesh position={[xSide + innerDir * 0.36, 0.5, sz]}>
                  <boxGeometry args={[0.08, 0.06, dividerSideLen]} />
                  <meshStandardMaterial color="#cca252" roughness={0.24} metalness={0.88} />
                </mesh>
                <mesh position={[xSide + innerDir * 0.35, 1.35, sz]}>
                  <boxGeometry args={[0.08, 0.08, dividerSideLen]} />
                  <meshStandardMaterial color="#c89e4e" roughness={0.26} metalness={0.86} />
                </mesh>
                {/* Lower wainscoting boiserie panel */}
                <WallPanelFrame
                  position={[xSide + innerDir * 0.31, 0.92, sz]}
                  rotation={[0, rotY, 0]}
                  width={dividerSideLen - 1.4}
                  height={0.62}
                />
                {/* Main museum boiserie bay framing the hero wall paintings */}
                <WallPanelFrame
                  position={[xSide + innerDir * 0.31, 3.6, sz]}
                  rotation={[0, rotY, 0]}
                  width={dividerSideLen - 2.2}
                  height={3.9}
                />
                {/* Upper classical frieze panel filling the tall 12-unit wall */}
                <WallPanelFrame
                  position={[xSide + innerDir * 0.31, 8.2, sz]}
                  rotation={[0, rotY, 0]}
                  width={dividerSideLen - 2.2}
                  height={3.2}
                />
                <WallAOBand
                  position={[xSide + innerDir * 0.315, 0.85, sz]}
                  rotation={[0, rotY, 0]}
                  width={dividerSideLen}
                  height={1.7}
                  aoTex={aoTex}
                />
                <WallAOBand
                  position={[xSide + innerDir * 0.315, HALL.height - 0.8, sz]}
                  rotation={[0, rotY, 0]}
                  width={dividerSideLen}
                  height={1.6}
                  flip
                  aoTex={aoTex}
                />
              </group>
            ))}
            <mesh position={[xSide, WING.openingHeight + 0.14, 0]}>
              <boxGeometry args={[0.76, 0.28, WING.openingHalfZ * 2 + 0.4]} />
              <meshStandardMaterial color="#cca252" roughness={0.22} metalness={0.9} />
            </mesh>
            {[-WING.openingHalfZ, WING.openingHalfZ].map((az, aIdx) => (
              <mesh key={`arch-jamb-${sIdx}-${aIdx}`} position={[xSide, WING.openingHeight / 2, az]}>
                <boxGeometry args={[0.72, WING.openingHeight, 0.22]} />
                <meshStandardMaterial color="#c49a4c" roughness={0.24} metalness={0.88} />
              </mesh>
            ))}
            <mesh position={[xSide + innerDir * 0.36, 6.65, 0]} rotation={[0, rotY, 0]}>
              <planeGeometry args={[6.4, 1.32]} />
              <meshStandardMaterial
                map={sIdx === 0 ? leftSignTex : rightSignTex}
                roughness={0.34}
                metalness={0.18}
              />
            </mesh>
          </group>
        );
      })}

      {/* LEFT & RIGHT GALLERY WING OUTER WALLS */}
      {[
        { side: 'left', centerX: WING.leftCenterX, outerX: -(HALL.halfW + WING.width), innerDir: 1, rotY: Math.PI / 2 },
        { side: 'right', centerX: WING.rightCenterX, outerX: HALL.halfW + WING.width, innerDir: -1, rotY: -Math.PI / 2 },
      ].map(({ side, centerX, outerX, innerDir, rotY }) => (
        <group key={`wing-walls-${side}`}>
          <mesh position={[outerX, WING.height / 2, 0]} receiveShadow>
            <boxGeometry args={[HALL.wallThickness, WING.height, WING.depth + 0.6]} />
            <meshStandardMaterial
              map={wallPbr.map}
              roughnessMap={wallPbr.roughnessMap}
              bumpMap={wallPbr.bumpMap}
              bumpScale={0.025}
              roughness={0.78}
            />
          </mesh>
          <mesh position={[centerX, WING.height / 2, -WING.halfD]} receiveShadow>
            <boxGeometry args={[WING.width + 0.6, WING.height, HALL.wallThickness]} />
            <meshStandardMaterial
              map={wallPbr.map}
              roughnessMap={wallPbr.roughnessMap}
              bumpMap={wallPbr.bumpMap}
              bumpScale={0.025}
              roughness={0.78}
            />
          </mesh>
          <mesh position={[centerX, WING.height / 2, WING.halfD]} receiveShadow>
            <boxGeometry args={[WING.width + 0.6, WING.height, HALL.wallThickness]} />
            <meshStandardMaterial
              map={wallPbr.map}
              roughnessMap={wallPbr.roughnessMap}
              bumpMap={wallPbr.bumpMap}
              bumpScale={0.025}
              roughness={0.78}
            />
          </mesh>
          <mesh position={[centerX, 0.22, -WING.halfD + 0.34]}>
            <boxGeometry args={[WING.width - 0.4, 0.44, 0.08]} />
            <meshStandardMaterial map={darkMarbleTex} roughness={0.34} />
          </mesh>
          <mesh position={[centerX, 0.46, -WING.halfD + 0.36]}>
            <boxGeometry args={[WING.width - 0.4, 0.06, 0.08]} />
            <meshStandardMaterial color="#cca252" roughness={0.24} metalness={0.88} />
          </mesh>
          <mesh position={[centerX, 0.22, WING.halfD - 0.34]}>
            <boxGeometry args={[WING.width - 0.4, 0.44, 0.08]} />
            <meshStandardMaterial map={darkMarbleTex} roughness={0.34} />
          </mesh>
          <mesh position={[centerX, 0.46, WING.halfD - 0.36]}>
            <boxGeometry args={[WING.width - 0.4, 0.06, 0.08]} />
            <meshStandardMaterial color="#cca252" roughness={0.24} metalness={0.88} />
          </mesh>
          {/* Dado rails along wing walls */}
          <mesh position={[centerX, 1.32, -WING.halfD + 0.35]}>
            <boxGeometry args={[WING.width - 0.4, 0.07, 0.08]} />
            <meshStandardMaterial color="#c89e4e" roughness={0.26} metalness={0.86} />
          </mesh>
          <mesh position={[centerX, 1.32, WING.halfD - 0.35]}>
            <boxGeometry args={[WING.width - 0.4, 0.07, 0.08]} />
            <meshStandardMaterial color="#c89e4e" roughness={0.26} metalness={0.86} />
          </mesh>
          <mesh position={[outerX + innerDir * 0.35, 1.32, 0]}>
            <boxGeometry args={[0.08, 0.07, WING.depth - 0.4]} />
            <meshStandardMaterial color="#c89e4e" roughness={0.26} metalness={0.86} />
          </mesh>
          {/* Gold-bordered boiserie framing bays on wing North & South walls */}
          {[-2.4, 2.4].map((dx, bIdx) => (
            <group key={`wing-bay-${side}-${bIdx}`}>
              <WallPanelFrame
                position={[centerX + dx, 3.3, -WING.halfD + 0.31]}
                width={4.2}
                height={3.2}
              />
              <WallPanelFrame
                position={[centerX + dx, 0.88, -WING.halfD + 0.31]}
                width={4.2}
                height={0.58}
              />
              <WallPanelFrame
                position={[centerX + dx, 3.3, WING.halfD - 0.31]}
                rotation={[0, Math.PI, 0]}
                width={4.2}
                height={3.2}
              />
              <WallPanelFrame
                position={[centerX + dx, 0.88, WING.halfD - 0.31]}
                rotation={[0, Math.PI, 0]}
                width={4.2}
                height={0.58}
              />
            </group>
          ))}
          {/* Hero central bay + flanking tall panels on wing end wall */}
          <WallPanelFrame
            position={[outerX + innerDir * 0.31, 3.3, 0]}
            rotation={[0, rotY, 0]}
            width={5.6}
            height={3.4}
          />
          {[-5.6, 5.6].map((dz, eIdx) => (
            <WallPanelFrame
              key={`wing-end-${side}-${eIdx}`}
              position={[outerX + innerDir * 0.31, 3.3, dz]}
              rotation={[0, rotY, 0]}
              width={4.0}
              height={3.4}
            />
          ))}
          <WallPanelFrame
            position={[outerX + innerDir * 0.31, 0.88, 0]}
            rotation={[0, rotY, 0]}
            width={14.8}
            height={0.58}
          />
          <WallAOBand
            position={[centerX, 0.75, -WING.halfD + 0.315]}
            width={WING.width - 0.4}
            height={1.5}
            aoTex={aoTex}
          />
          <WallAOBand
            position={[centerX, 0.75, WING.halfD - 0.315]}
            rotation={[0, Math.PI, 0]}
            width={WING.width - 0.4}
            height={1.5}
            aoTex={aoTex}
          />
          <WallAOBand
            position={[outerX + innerDir * 0.315, 0.75, 0]}
            rotation={[0, rotY, 0]}
            width={WING.depth - 0.4}
            height={1.5}
            aoTex={aoTex}
          />
        </group>
      ))}

      {/* UNIFIED BIFURCATED IMPERIAL GRAND STAIRCASE (central + merged curved flights) */}
      <GrandImperialStaircase balusterGeo={balusterGeo} darkMarbleTex={darkMarbleTex} />

      {/* UPPER LANDING & BALCONY STRUCTURE (depth = 4) */}
      <group name="upper-balcony">
        {/* Balcony floor slab */}
        <mesh position={[0, BALCONY.topY - BALCONY.thickness / 2, BALCONY.centerZ]} receiveShadow castShadow>
          <boxGeometry args={[BALCONY.width - 0.4, BALCONY.thickness, BALCONY.depth]} />
          <meshStandardMaterial color="#e0d6c5" roughness={0.44} />
        </mesh>
        {/* Gold fascia trim along balcony front edge */}
        <mesh position={[0, BALCONY.topY - BALCONY.thickness / 2, BALCONY.frontZ + 0.04]}>
          <boxGeometry args={[BALCONY.width - 0.3, 0.14, 0.12]} />
          <meshStandardMaterial color="#cca252" roughness={0.22} metalness={0.9} />
        </mesh>

        {/* Segmented balcony balustrades with turned balusters leaving ALL 3 stair arrivals open */}
        {balconyRailSpans.map(([x0, x1], sIdx) => {
          const spanW = x1 - x0;
          const midX = (x0 + x1) / 2;
          const postCount = Math.max(2, Math.round(spanW / 0.85));

          return (
            <group key={`balcony-rail-${sIdx}`}>
              {/* Top molded handrail */}
              <mesh position={[midX, BALCONY.topY + 1.0, BALCONY.frontZ + 0.08]}>
                <boxGeometry args={[spanW, 0.14, 0.18]} />
                <meshStandardMaterial color="#d8b263" roughness={0.2} metalness={0.92} />
              </mesh>
              {/* Lower curb rail */}
              <mesh position={[midX, BALCONY.topY + 0.05, BALCONY.frontZ + 0.08]}>
                <boxGeometry args={[spanW, 0.1, 0.2]} />
                <meshStandardMaterial map={darkMarbleTex} roughness={0.32} />
              </mesh>
              {/* Turned classical balusters */}
              {Array.from({ length: postCount }).map((_, i) => (
                <mesh
                  key={`baluster-${sIdx}-${i}`}
                  geometry={balusterGeo}
                  position={[
                    x0 + ((i + 0.5) / postCount) * spanW,
                    BALCONY.topY + 0.06,
                    BALCONY.frontZ + 0.08,
                  ]}
                >
                  <meshStandardMaterial color="#d4ab5b" roughness={0.26} metalness={0.86} />
                </mesh>
              ))}
            </group>
          );
        })}

        {/* Newel posts framing the central upper flight arrival */}
        <OrnateNewelPost position={[-STAIRCASE.centralHalfW - 0.16, BALCONY.topY, BALCONY.frontZ]} darkMarbleTex={darkMarbleTex} />
        <OrnateNewelPost position={[STAIRCASE.centralHalfW + 0.16, BALCONY.topY, BALCONY.frontZ]} darkMarbleTex={darkMarbleTex} />
      </group>

      {/* Warm brass wall sconces framing paintings symmetrically */}
      <WallSconce position={[-14.62, 3.2, 13.0]} rotation={[0, Math.PI / 2, 0]} />
      <WallSconce position={[14.62, 3.2, 13.0]} rotation={[0, -Math.PI / 2, 0]} />
      <WallSconce position={[-14.62, 3.2, 7.2]} rotation={[0, Math.PI / 2, 0]} />
      <WallSconce position={[14.62, 3.2, 7.2]} rotation={[0, -Math.PI / 2, 0]} />
      <WallSconce position={[-13.6, 6.95, -15.6]} rotation={[0, 0, 0]} />
      <WallSconce position={[13.6, 6.95, -15.6]} rotation={[0, 0, 0]} />
      <WallSconce position={[-26.6, 3.2, -3.6]} rotation={[0, Math.PI / 2, 0]} />
      <WallSconce position={[-26.6, 3.2, 3.6]} rotation={[0, Math.PI / 2, 0]} />
      <WallSconce position={[26.6, 3.2, -3.6]} rotation={[0, -Math.PI / 2, 0]} />
      <WallSconce position={[26.6, 3.2, 3.6]} rotation={[0, -Math.PI / 2, 0]} />
    </group>
  );
}

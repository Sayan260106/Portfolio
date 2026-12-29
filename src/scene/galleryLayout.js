// Single source of truth for The Grand Gallery architecture, colliders, stairs, and key points.
// Aligned with Milestone 02 targets; hall depth 32 units for a grand entry vista
// and unified bifurcated Imperial Grand Staircase merging central + curved flights.

export const HALL = {
  width: 30,         // X: -15 to +15
  depth: 32,         // Z: -16 to +16
  halfW: 15,
  halfD: 16,
  height: 12,        // Ceiling height
  mezzanineY: 4.4,   // Upper-floor landing & balcony top surface
  wallThickness: 0.6,
};

export const ENTRANCE = {
  width: 6,          // Opening X: -3 to +3
  halfW: 3,
  height: 5,         // Opening Y: 0 to 5
  z: HALL.halfD,     // +16 (South wall)
};

export const WING = {
  width: 12,         // Left (West): -27..-15, Right (East): +15..+27
  depth: 18,         // Z: -9..+9
  halfD: 9,
  openingHalfZ: 4.2, // Wide archway opening from main hall into each side wing (Z: -4.2..+4.2)
  openingHeight: 5.4,
  height: 8.6,
  leftCenterX: -21,
  rightCenterX: 21,
};

export const REAR_WINDOW = {
  width: 12,         // Opening X: -6 to +6
  halfW: 6,
  height: 8,         // Opening Y: 2.0 to 10.0
  bottomY: 2.0,
  topY: 10.0,
  centerY: 6.0,
  z: -HALL.halfD,    // -16 (North wall)
};

export const BALCONY = {
  width: HALL.width,          // 30 (X: -15 to +15)
  depth: 4,                   // Z: -16 to -12
  frontZ: -HALL.halfD + 4,    // -12
  centerZ: -HALL.halfD + 2,   // -14
  thickness: 0.4,
  topY: HALL.mezzanineY,      // 4.4
};

// Unified Imperial Grand Staircase geometry:
//   Lower central flight -> Grand mid-landing (Y=2.2) ->
//     (a) Upper central flight straight up to balcony (X: -4..+4, Y=4.4)
//     (b) Left curved arc sweeping flush from mid-landing (-5.2) to balcony (-9.4..-12.0, Y=4.4)
//     (c) Right curved arc sweeping flush from mid-landing (+5.2) to balcony (+9.4..+12.0, Y=4.4)
export const STAIRCASE = {
  centralWidth: 8,
  centralHalfW: 4,
  midY: 2.2,
  // Lower central flight (floor Y=0 -> mid-landing Y=2.2)
  lowerZStart: -0.8,
  lowerZEnd: -5.2,
  lowerSteps: 11,
  // Grand central mid-landing platform (Y=2.2)
  landingHalfW: 5.2,      // X: -5.2..+5.2 (width 10.4)
  landingZSouth: -5.2,
  landingZNorth: -7.8,    // depth 2.6 (matches curved flight width exactly)
  // Upper central flight (mid-landing Y=2.2 -> balcony Y=4.4)
  upperZStart: -7.8,
  upperZEnd: BALCONY.frontZ, // -12.0
  upperSteps: 11,
  // Curved side flights (quarter-circle annular sectors centered at (dir*5.2, -12.0))
  curveInnerR: 4.2,       // -12.0 + 4.2 = -7.8 (landing north edge)
  curveOuterR: 6.8,       // -12.0 + 6.8 = -5.2 (landing south edge)
  curveSteps: 14,
  // Balcony arrival X ranges (kept open in railing & colliders)
  leftArrivalInnerX: -9.4,   // -(5.2 + 4.2)
  leftArrivalOuterX: -12.0,  // -(5.2 + 6.8)
  rightArrivalInnerX: 9.4,
  rightArrivalOuterX: 12.0,
};

export const PILLAR_POSITIONS = [
  [-7.5, 0, 10.6],
  [7.5, 0, 10.6],
  [-7.5, 0, 4.2],
  [7.5, 0, 4.2],
  [-7.5, 0, -2.4],
  [7.5, 0, -2.4],
];

export const PLAYER = {
  eyeHeight: 1.72,
  radius: 0.55,
  walkSpeed: 5.4,
  sprintSpeed: 9.2,
};

export const EXTERIOR_CAMERA = {
  position: [0, 3.8, HALL.halfD + 18.5],
  lookAt: [0, 4.6, HALL.halfD],
};

export const ENTRANCE_SPAWN = {
  position: [0, PLAYER.eyeHeight, HALL.halfD - 2.0], // Z = +14.0 (~7.85m clear vista before fountain)
  yaw: 0,
  pitch: 0.02,
};

export const FOUNTAIN_POS = [0, 0, 4.2];
export const FOUNTAIN_RADIUS = 1.95;

export const STATUE_POSITIONS = [
  { id: 'statue-west', name: 'Statue of Discovery', pos: [-11.5, 0, 10.2], rotY: Math.PI / 3, style: 'scholar' },
  { id: 'statue-east', name: 'Statue of Craft', pos: [11.5, 0, 10.2], rotY: -Math.PI / 3, style: 'artisan' },
  { id: 'statue-center', name: 'Statue of Vision', pos: [0, HALL.mezzanineY, BALCONY.centerZ], rotY: 0, style: 'muse' },
];

// Axis-aligned bounding boxes [minX, maxX, minZ, maxZ] for solid collision detection.
export const STATIC_COLLIDERS = [
  // Main Hall — South wall (with entrance opening X: -3..+3)
  [-15.3, -3.0, HALL.halfD - 0.3, HALL.halfD + 0.3],
  [3.0, 15.3, HALL.halfD - 0.3, HALL.halfD + 0.3],
  [-3.0, 3.0, HALL.halfD + 0.05, HALL.halfD + 0.6],

  // Main Hall — North rear window wall (Z = -16)
  [-15.3, 15.3, -HALL.halfD - 0.3, -HALL.halfD + 0.3],

  // Main Hall — Left (West) divider walls (leaving archway Z: -4.2..+4.2 open)
  [-15.3, -14.7, -HALL.halfD - 0.2, -WING.openingHalfZ],
  [-15.3, -14.7, WING.openingHalfZ, HALL.halfD + 0.2],

  // Main Hall — Right (East) divider walls (leaving archway Z: -4.2..+4.2 open)
  [14.7, 15.3, -HALL.halfD - 0.2, -WING.openingHalfZ],
  [14.7, 15.3, WING.openingHalfZ, HALL.halfD + 0.2],

  // Left (West) Wing outer walls (X: -27..-15, Z: -9..+9)
  [-27.4, -26.7, -9.3, 9.3],
  [-27.3, -15.0, -9.3, -8.7],
  [-27.3, -15.0, 8.7, 9.3],

  // Right (East) Wing outer walls (X: +15..+27, Z: -9..+9)
  [26.7, 27.4, -9.3, 9.3],
  [15.0, 27.3, -9.3, -8.7],
  [15.0, 27.3, 8.7, 9.3],

  // Segmented balcony guard colliders leaving all 3 stair arrivals open:
  //   Left curved (-12.0..-9.4), Central (-4.0..+4.0), Right curved (+9.4..+12.0)
  [-14.7, STAIRCASE.leftArrivalOuterX, BALCONY.frontZ - 0.22, BALCONY.frontZ + 0.14],
  [STAIRCASE.leftArrivalInnerX, -STAIRCASE.centralHalfW, BALCONY.frontZ - 0.22, BALCONY.frontZ + 0.14],
  [STAIRCASE.centralHalfW, STAIRCASE.rightArrivalInnerX, BALCONY.frontZ - 0.22, BALCONY.frontZ + 0.14],
  [STAIRCASE.rightArrivalOuterX, 14.7, BALCONY.frontZ - 0.22, BALCONY.frontZ + 0.14],

  // Side Statue Pedestals
  [-12.35, -10.65, 9.35, 11.05],
  [10.65, 12.35, 9.35, 11.05],
];

// Soft circular colliders for smooth sliding around the fountain, statues, and pillars
export const RADIAL_COLLIDERS = [
  { x: FOUNTAIN_POS[0], z: FOUNTAIN_POS[2], r: FOUNTAIN_RADIUS },
  { x: -11.5, z: 10.2, r: 0.92 },
  { x: 11.5, z: 10.2, r: 0.92 },
  ...PILLAR_POSITIONS.map(([x, , z]) => ({ x, z, r: 0.72 })),
];

// Exact closed-form height query matching every flight of the unified Imperial Grand Staircase:
// floor -> lower central flight -> mid-landing -> (upper central OR left/right curved flight) -> upper balcony.
export function getFloorHeight(x, z) {
  const {
    centralHalfW,
    midY,
    lowerZStart,
    lowerZEnd,
    landingHalfW,
    landingZSouth,
    landingZNorth,
    upperZStart,
    upperZEnd,
    curveInnerR,
    curveOuterR,
  } = STAIRCASE;

  // 1. Lower central straight flight: Y = 0 -> midY (2.2)
  if (Math.abs(x) <= centralHalfW && z <= lowerZStart && z >= lowerZEnd) {
    const t = Math.min(1, Math.max(0, (lowerZStart - z) / (lowerZStart - lowerZEnd)));
    return t * midY;
  }

  // 2. Grand central mid-landing platform: Y = midY (2.2)
  if (Math.abs(x) <= landingHalfW && z <= landingZSouth && z >= landingZNorth) {
    return midY;
  }

  // 3. Upper central straight flight: Y = midY (2.2) -> BALCONY.topY (4.4)
  if (Math.abs(x) <= centralHalfW && z <= upperZStart && z >= upperZEnd) {
    const t = Math.min(1, Math.max(0, (upperZStart - z) / (upperZStart - upperZEnd)));
    return midY + t * (BALCONY.topY - midY);
  }

  // 4. Left curved flight (annular quarter-circle centered at (-landingHalfW, BALCONY.frontZ))
  if (x <= -landingHalfW && z >= BALCONY.frontZ) {
    const dx = -landingHalfW - x; // >= 0
    const dz = z - BALCONY.frontZ; // >= 0
    const r = Math.hypot(dx, dz);
    if (r >= curveInnerR - 0.15 && r <= curveOuterR + 0.15) {
      const angle = Math.atan2(dx, dz); // 0 at mid-landing -> PI/2 at upper balcony
      const t = Math.min(1, Math.max(0, angle / (Math.PI / 2)));
      return midY + t * (BALCONY.topY - midY);
    }
  }

  // 5. Right curved flight (exact mirror centered at (+landingHalfW, BALCONY.frontZ))
  if (x >= landingHalfW && z >= BALCONY.frontZ) {
    const dx = x - landingHalfW; // >= 0
    const dz = z - BALCONY.frontZ; // >= 0
    const r = Math.hypot(dx, dz);
    if (r >= curveInnerR - 0.15 && r <= curveOuterR + 0.15) {
      const angle = Math.atan2(dx, dz); // 0 at mid-landing -> PI/2 at upper balcony
      const t = Math.min(1, Math.max(0, angle / (Math.PI / 2)));
      return midY + t * (BALCONY.topY - midY);
    }
  }

  // 6. Upper landing & balcony overlook
  if (Math.abs(x) <= 14.7 && z < BALCONY.frontZ && z >= -HALL.halfD + 0.3) {
    return BALCONY.topY;
  }

  return 0;
}

export function getAreaLabel(x, z) {
  if (z > HALL.halfD) return 'Exterior Courtyard';
  if (x < -HALL.halfW) return 'Left Wing — Academic, Certifications & Awards';
  if (x > HALL.halfW) return 'Right Wing — Projects, Technical Skills & Experience';
  if (z < BALCONY.frontZ) return 'Upper Balcony & Rear Window Overlook';
  if (Math.abs(x) <= STAIRCASE.landingHalfW && z <= STAIRCASE.landingZSouth && z >= STAIRCASE.landingZNorth) {
    return 'Grand Staircase Mid-Landing';
  }
  if (x < -STAIRCASE.landingHalfW && z <= STAIRCASE.landingZSouth && z >= BALCONY.frontZ) {
    return 'Left Curved Staircase';
  }
  if (x > STAIRCASE.landingHalfW && z <= STAIRCASE.landingZSouth && z >= BALCONY.frontZ) {
    return 'Right Curved Staircase';
  }
  if (z <= STAIRCASE.lowerZStart && Math.abs(x) <= STAIRCASE.centralHalfW + 0.5) {
    return 'Grand Staircase';
  }
  return 'Main Central Hall';
}

// Quick navigation presets
export const QUICK_LOCATIONS = [
  { id: 'main', label: 'Main Hall', pos: [0, PLAYER.eyeHeight, HALL.halfD - 2.0], yaw: 0, pitch: 0.02 },
  { id: 'west', label: 'Left Wing', pos: [-19.5, PLAYER.eyeHeight, 0], yaw: Math.PI / 2, pitch: 0 },
  { id: 'east', label: 'Right Wing', pos: [19.5, PLAYER.eyeHeight, 0], yaw: -Math.PI / 2, pitch: 0 },
  { id: 'window', label: 'Balcony Window', pos: [0, HALL.mezzanineY + PLAYER.eyeHeight, BALCONY.frontZ - 1.2], yaw: 0, pitch: 0.02 },
];

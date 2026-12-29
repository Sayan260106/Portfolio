// Single source of truth for The Grand Gallery architecture, colliders, stairs, and key points.
// Aligned with Milestone 02 targets; hall depth lengthened to 32 units for a grand entry vista
// before encountering the central fountain. (All units in meters, Y = 0 is the main marble floor.)

export const HALL = {
  width: 30,         // X: -15 to +15
  depth: 32,         // Z: -16 to +16 (lengthened for spacious entrance approach)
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

export const STAIRCASE = {
  centralWidth: 8,                 // X: -4 to +4
  centralHalfW: 4,
  centralZStart: BALCONY.frontZ + 6.8, // -5.2 (north of wing archways)
  centralZEnd: BALCONY.frontZ,     // -12.0
  centralSteps: 16,
  sideWidth: 2.2,
  sideSteps: 12,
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
  yaw: 0, // Looking toward -Z (long marble nave, fountain, grand staircase, rear window)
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
// Kept tight and aligned with walls, fountain, statues, pillars, and exterior bounds.
export const STATIC_COLLIDERS = [
  // Main Hall — South wall (with entrance opening X: -3..+3)
  [-15.3, -3.0, HALL.halfD - 0.3, HALL.halfD + 0.3],
  [3.0, 15.3, HALL.halfD - 0.3, HALL.halfD + 0.3],
  // Entrance door barrier keeps player inside once entered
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

  // Balcony side drop-off guards along balcony front edge (keep central 8m stairs open)
  [-14.7, -STAIRCASE.centralHalfW, BALCONY.frontZ - 0.25, BALCONY.frontZ + 0.15],
  [STAIRCASE.centralHalfW, 14.7, BALCONY.frontZ - 0.25, BALCONY.frontZ + 0.15],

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

// Smooth staircase height query so visitors can walk up the central grand staircase
// onto the upper balcony overlook.
export function getFloorHeight(x, z) {
  // Central straight staircase: X [-4, 4], rises from centralZStart (-5.2) to centralZEnd (-12.0)
  if (Math.abs(x) <= STAIRCASE.centralHalfW && z <= STAIRCASE.centralZStart && z >= STAIRCASE.centralZEnd) {
    const run = STAIRCASE.centralZStart - STAIRCASE.centralZEnd;
    const t = Math.min(1, Math.max(0, (STAIRCASE.centralZStart - z) / run));
    return t * BALCONY.topY;
  }
  // Upper landing & balcony overlook: X [-14.7, 14.7], Z [-15.7, -12.0]
  if (Math.abs(x) <= 14.7 && z < STAIRCASE.centralZEnd && z >= -HALL.halfD + 0.3) {
    return BALCONY.topY;
  }
  return 0;
}

export function getAreaLabel(x, z) {
  if (z > HALL.halfD) return 'Exterior Courtyard';
  if (x < -HALL.halfW) return 'Left Wing — Academic, Certifications & Awards';
  if (x > HALL.halfW) return 'Right Wing — Projects, Technical Skills & Experience';
  if (z < BALCONY.frontZ) return 'Upper Balcony & Rear Window Overlook';
  if (z <= STAIRCASE.centralZStart && Math.abs(x) <= STAIRCASE.centralHalfW + 0.5) return 'Grand Staircase';
  return 'Main Central Hall';
}

// Quick navigation presets so visitors can always return to the main hall or wings
export const QUICK_LOCATIONS = [
  { id: 'main', label: 'Main Hall', pos: [0, PLAYER.eyeHeight, HALL.halfD - 2.0], yaw: 0, pitch: 0.02 },
  { id: 'west', label: 'Left Wing', pos: [-19.5, PLAYER.eyeHeight, 0], yaw: Math.PI / 2, pitch: 0 },
  { id: 'east', label: 'Right Wing', pos: [19.5, PLAYER.eyeHeight, 0], yaw: -Math.PI / 2, pitch: 0 },
  { id: 'window', label: 'Balcony Window', pos: [0, HALL.mezzanineY + PLAYER.eyeHeight, BALCONY.frontZ - 1.2], yaw: 0, pitch: 0.02 },
];

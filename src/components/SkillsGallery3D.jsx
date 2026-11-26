import { useState, useEffect, useRef, useMemo, useCallback, Suspense, useLayoutEffect } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { SKILL_CATEGORIES } from '../constants/skillsData';
import { createPanelTexture, createTrophyPlaqueTexture } from '../lib/createPanelTexture';
import {
  IccWorldCupTrophy,
  IplTrophy,
  T20WorldCupTrophy,
  ChampionsTrophy,
  TrophyStation
} from './ThreeTrophies';
import { X, ArrowLeft, Trophy, Award, Medal } from 'lucide-react';

/**
 * ============================================================================
 * TWO-LEVEL LOFT ARCHITECTURE CONSTANTS (Meters)
 * ============================================================================
 */
// 1. Main Hall Dimensions (Smaller Room: 21m W x 14m D x 6.5m H)
export const ROOM_WIDTH = 21;       // X: -10.5 to +10.5 (West to East)
export const ROOM_DEPTH = 14;       // Z: -7.0 to +7.0 (North to South)
export const ROOM_HEIGHT = 6.5;     // Y: 0 to 6.5 (Floor to Ceiling)
export const WALL_CLEARANCE = 0.4;  // 0.4m clearance from outer walls

// 2. Mezzanine Dimensions (Upper Floor)
export const MEZZANINE_WIDTH = 21;     // X: -10.5 to +10.5 (Spans full width)
export const MEZZANINE_DEPTH = 4.5;    // Z: -7.0 to -2.5 (along North wall)
export const MEZZANINE_HEIGHT = 3.0;   // Top surface Y = 3.0m
export const MEZZANINE_THICKNESS = 0.25; // Slab thickness 0.25m (ceiling under it is 2.8m, clear at eye height 1.65m)
export const MEZZANINE_RAIL_H = 1.1;   // Railing height = 1.1m (Y = 3.0 to 4.1)
export const MEZZANINE_Z_FRONT = -2.5; // Front edge of mezzanine slab
export const MEZZANINE_Z_BACK = -7.0;  // Back edge against North wall

// 3. Staircase Dimensions (East Wall - Single Straight Flight, All White)
export const STAIR_WIDTH = 1.4;        // Width across X: 9.05 to 10.45
export const STAIR_RUN = 7.14;         // Run along Z: +4.64 (bottom) to -2.5 (top landing)
export const STAIR_RISE = 3.0;         // Rise Y: 0 to 3.0m
export const STAIR_STEPS_COUNT = 17;   // 17 steps (0.176m rise, 0.42m run)
export const STAIR_X_MIN = 9.05;       // Open side stringer
export const STAIR_X_MAX = 10.45;      // Wall side stringer
export const STAIR_Z_START = 4.64;     // Foot of stairs on ground floor
export const STAIR_Z_END = -2.5;       // Top landing onto mezzanine

// 4. The ONLY Column / Pillar (Single Slim Square Column, 0.4m x 0.4m, White)
export const PILLAR_X = 0.0;
export const PILLAR_Z = -2.5;          // At center of mezzanine front edge
export const PILLAR_SIZE = 0.4;

// 5. Central Plinth Location (Ground Floor, Scaled Down by 25%)
export const PLINTH_X = 0.0;
export const PLINTH_Z = 1.6;           // Centered in ground hall, clear of stairs

// 6. Player & Movement Constants
export const EYE_HEIGHT_OFFSET = 1.65; // Eye height above floor level (1.65m)
export const WALK_SPEED = 2.6;         // Normal walking speed on flat (2.6 m/s)
export const STAIR_SPEED = 1.5;        // Speed on stairs (1.5 m/s)
export const SPAWN_POS = [0, EYE_HEIGHT_OFFSET, 5.0]; // Near South entrance facing North

// 7. Preview Camera Constants (Smaller Room Interior View)
export const PREVIEW_CAM_POS = [-7.2, EYE_HEIGHT_OFFSET, 5.0];
export const PREVIEW_CAM_TARGET = [2.4, 2.4, -2.5];
export const PREVIEW_DRIFT_AMP = 0.16;
export const PREVIEW_DRIFT_PERIOD = 20;
export const PREVIEW_PARALLAX_MAX_DEG = 1.8;

/**
 * ============================================================================
 * WALKING WITH TWO LEVELS: groundHeightAt & checkCollision
 * ============================================================================
 */

/**
 * Returns ground floor height under player at coordinates (x, z):
 * - 0 on ground floor
 * - linear ramp from 0 to 3.0 along stair run [Z: 4.64 to -2.5, X: 8.95 to 10.55]
 * - 3.0 on mezzanine slab [Z: -7.0 to -2.5]
 * - null if outside room bounds
 */
export function groundHeightAt(x, z, currentY = 0) {
  // 1. Outer room bounds with 0.4m clearance
  const minX = -ROOM_WIDTH / 2 + WALL_CLEARANCE;
  const maxX = ROOM_WIDTH / 2 - WALL_CLEARANCE;
  const minZ = -ROOM_DEPTH / 2 + WALL_CLEARANCE;
  const maxZ = ROOM_DEPTH / 2 - WALL_CLEARANCE;

  if (x < minX || x > maxX || z < minZ || z > maxZ) {
    return null; // Out of bounds
  }

  // 2. Stairway flight: X in [STAIR_X_MIN - 0.1, STAIR_X_MAX + 0.1], Z in [STAIR_Z_END, STAIR_Z_START]
  if (x >= STAIR_X_MIN - 0.1 && x <= STAIR_X_MAX + 0.1 && z >= STAIR_Z_END && z <= STAIR_Z_START) {
    const t = (STAIR_Z_START - z) / STAIR_RUN;
    return THREE.MathUtils.clamp(t * STAIR_RISE, 0, STAIR_RISE);
  }

  // 3. Mezzanine slab (North side): Z in [-7.0, -2.5]
  if (z <= MEZZANINE_Z_FRONT) {
    if (currentY >= 1.8) {
      return MEZZANINE_HEIGHT; // Upper floor (3.0m)
    }
    return 0.0; // Ground floor under mezzanine (ceiling is 2.8m)
  }

  // 4. Ground floor main hall
  return 0.0;
}

/**
 * Two-level collision check with AABB blockers:
 * - Mezzanine front railing (blocks falling off front edge)
 * - Stair stringers & open-side railing (blocks entering/falling from sides)
 * - The ONE white pillar at [0, -2.5]
 * - Ground floor central plinth at [0, 1.6]
 */
export function checkCollision(x, z, currentY) {
  // Check room bounds and ground height
  const gh = groundHeightAt(x, z, currentY);
  if (gh === null) return true;

  const isUpper = currentY >= 1.8;

  if (isUpper) {
    // On Upper floor:
    // Front railing blocks crossing Z > -2.9 unless inside the stair entrance [STAIR_X_MIN - 0.2, STAIR_X_MAX + 0.2]
    if (z > MEZZANINE_Z_FRONT - WALL_CLEARANCE && (x < STAIR_X_MIN - 0.2 || x > STAIR_X_MAX + 0.2)) {
      return true; // Blocked by mezzanine railing
    }
  } else {
    // On Ground floor:
    // 1. Cannot walk through side of stairs (open side stringer at X = 9.05, Z from -2.5 to 4.44)
    if (x >= STAIR_X_MIN - WALL_CLEARANCE && x <= STAIR_X_MIN + 0.15 && z >= STAIR_Z_END && z <= STAIR_Z_START - 0.2) {
      return true; // Blocked by stair stringer/railing
    }

    // 2. The ONE white pillar (0.4m x 0.4m at X = 0, Z = -2.5) with 0.4m clearance
    if (
      Math.abs(x - PILLAR_X) < PILLAR_SIZE / 2 + WALL_CLEARANCE &&
      Math.abs(z - PILLAR_Z) < PILLAR_SIZE / 2 + WALL_CLEARANCE
    ) {
      return true; // Blocked by the one pillar
    }

    // 3. Ground floor central World Cup trophy plinth at [0, 1.6]
    if (Math.hypot(x - PLINTH_X, z - PLINTH_Z) < 0.57 + WALL_CLEARANCE) {
      return true; // Blocked by central plinth
    }

    // 4. Left and Right trophy pedestals at [-3.6, 1.6] and [3.6, 1.6]
    if (Math.hypot(x - (-3.6), z - 1.6) < 0.42 + WALL_CLEARANCE) {
      return true;
    }
    if (Math.hypot(x - 3.6, z - 1.6) < 0.42 + WALL_CLEARANCE) {
      return true;
    }
  }

  return false;
}

/**
 * Original SVG Icon: 4 Arrow Keys outlined cluster
 */
export function ArrowKeysIcon({ className = 'w-10 h-7' }) {
  return (
    <svg
      className={className}
      viewBox="0 0 46 32"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
    >
      <rect x="16" y="1" width="14" height="14" rx="1.5" />
      <path d="M23 11V5M20 8l3-3 3 3" />
      <rect x="1" y="17" width="14" height="14" rx="1.5" />
      <path d="M11 24H5M8 21l-3 3 3 3" />
      <rect x="16" y="17" width="14" height="14" rx="1.5" />
      <path d="M23 21v6M20 24l3 3 3-3" />
      <rect x="31" y="17" width="14" height="14" rx="1.5" />
      <path d="M35 24h6M38 21l3 3-3 3" />
    </svg>
  );
}

/**
 * Original SVG Icon: Minimalist Mouse outlined
 */
export function MouseIcon({ className = 'w-6 h-8' }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 32"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      aria-hidden="true"
    >
      <rect x="3" y="2" width="18" height="28" rx="9" />
      <path d="M12 7v6" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Original SVG Icon: Touch drag hand gesture
 */
export function TouchDragIcon({ className = 'w-8 h-8' }) {
  return (
    <svg
      className={className}
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M16 6v10M12 9v7M8 13v4M20 10v6" />
      <path d="M8 17a8 8 0 0 0 16 0v-7a3 3 0 0 0-6 0v7" />
      <path d="M4 16h3M25 16h3M3 16l3-3M29 16l-3-3" />
    </svg>
  );
}

/**
 * Instanced Staircase Steps & Open-Side Railing along East Wall (ALL WHITE)
 * Features:
 * - Clean white treads (#ffffff, roughness 0.85) and risers/stringers/railings (#f4f4f2, roughness 0.85)
 * - Faint darker edge line (#dcdcd8) on each tread's front edge for definition
 * - Soft contact-shadow decal under the stair flight and along the East wall
 */
function Staircase() {
  const stepsMeshRef = useRef();
  const edgeLinesMeshRef = useRef();
  const balustersMeshRef = useRef();

  // Create steps using InstancedMesh (17 steps)
  useLayoutEffect(() => {
    if (!stepsMeshRef.current || !edgeLinesMeshRef.current) return;
    const tempMatrix = new THREE.Matrix4();
    const tempPos = new THREE.Vector3();
    const tempRot = new THREE.Euler(0, 0, 0);
    const tempScale = new THREE.Vector3(1, 1, 1);

    for (let i = 0; i < STAIR_STEPS_COUNT; i++) {
      const z = STAIR_Z_START - (i + 0.5) * (STAIR_RUN / STAIR_STEPS_COUNT);
      const y = (i + 1) * (STAIR_RISE / STAIR_STEPS_COUNT);
      const x = (STAIR_X_MIN + STAIR_X_MAX) / 2; // Center X = 9.75

      // Main White Step Tread
      tempPos.set(x, y - 0.02, z);
      tempMatrix.compose(tempPos, new THREE.Quaternion().setFromEuler(tempRot), tempScale);
      stepsMeshRef.current.setMatrixAt(i, tempMatrix);

      // Faint Darker Nosing Edge Line on front edge of each tread
      tempPos.set(x, y - 0.019, z + 0.44 / 2 - 0.008);
      tempMatrix.compose(tempPos, new THREE.Quaternion().setFromEuler(tempRot), tempScale);
      edgeLinesMeshRef.current.setMatrixAt(i, tempMatrix);
    }
    stepsMeshRef.current.instanceMatrix.needsUpdate = true;
    edgeLinesMeshRef.current.instanceMatrix.needsUpdate = true;
  }, []);

  // Instanced balusters on the open side of stairs (X = STAIR_X_MIN = 9.05)
  useLayoutEffect(() => {
    if (!balustersMeshRef.current) return;
    const tempMatrix = new THREE.Matrix4();
    const tempPos = new THREE.Vector3();
    const tempRot = new THREE.Euler(0, 0, 0);
    const tempScale = new THREE.Vector3(1, 1, 1);
    const count = 26;

    for (let i = 0; i < count; i++) {
      const t = i / (count - 1);
      const z = THREE.MathUtils.lerp(STAIR_Z_START, STAIR_Z_END, t);
      const baseY = THREE.MathUtils.lerp(0, STAIR_RISE, t);
      const y = baseY + 0.5;

      tempPos.set(STAIR_X_MIN, y, z);
      tempMatrix.compose(tempPos, new THREE.Quaternion().setFromEuler(tempRot), tempScale);
      balustersMeshRef.current.setMatrixAt(i, tempMatrix);
    }
    balustersMeshRef.current.instanceMatrix.needsUpdate = true;
  }, []);

  // Slope angle for stringers and handrail
  const slopeAngle = useMemo(() => Math.atan2(STAIR_RISE, STAIR_RUN), []);
  const stringerLength = useMemo(() => Math.hypot(STAIR_RISE, STAIR_RUN), []);

  return (
    <group>
      {/* 17 Instanced White Step Treads (#ffffff) */}
      <instancedMesh
        ref={stepsMeshRef}
        args={[null, null, STAIR_STEPS_COUNT]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[STAIR_WIDTH, 0.04, 0.44]} />
        <meshStandardMaterial color="#ffffff" roughness={0.85} metalness={0.0} />
      </instancedMesh>

      {/* 17 Instanced Subtle Darker Front Edge Lines (#dcdcd8, ~1-2px equivalent) */}
      <instancedMesh
        ref={edgeLinesMeshRef}
        args={[null, null, STAIR_STEPS_COUNT]}
      >
        <boxGeometry args={[STAIR_WIDTH, 0.042, 0.016]} />
        <meshStandardMaterial color="#dcdcd8" roughness={0.85} metalness={0.0} />
      </instancedMesh>

      {/* Slim Clean White Stringer on Wall Side (X = 10.45) */}
      <mesh
        position={[STAIR_X_MAX, STAIR_RISE / 2, (STAIR_Z_START + STAIR_Z_END) / 2]}
        rotation={[slopeAngle, 0, 0]}
        castShadow
      >
        <boxGeometry args={[0.05, 0.22, stringerLength]} />
        <meshStandardMaterial color="#f4f4f2" roughness={0.85} metalness={0.0} />
      </mesh>

      {/* Slim Clean White Stringer on Open Side (X = 9.05) */}
      <mesh
        position={[STAIR_X_MIN, STAIR_RISE / 2, (STAIR_Z_START + STAIR_Z_END) / 2]}
        rotation={[slopeAngle, 0, 0]}
        castShadow
      >
        <boxGeometry args={[0.05, 0.22, stringerLength]} />
        <meshStandardMaterial color="#f4f4f2" roughness={0.85} metalness={0.0} />
      </mesh>

      {/* Handrail on Open Side (Clean White, Height 1.05m above stair slope) */}
      <mesh
        position={[STAIR_X_MIN, STAIR_RISE / 2 + 1.05, (STAIR_Z_START + STAIR_Z_END) / 2]}
        rotation={[slopeAngle, 0, 0]}
      >
        <boxGeometry args={[0.04, 0.04, stringerLength + 0.15]} />
        <meshStandardMaterial color="#f4f4f2" roughness={0.85} metalness={0.0} />
      </mesh>

      {/* Instanced Balusters on Open Side (Clean White) */}
      <instancedMesh ref={balustersMeshRef} args={[null, null, 26]}>
        <cylinderGeometry args={[0.01, 0.01, 0.95, 8]} />
        <meshStandardMaterial color="#f4f4f2" roughness={0.85} metalness={0.0} />
      </instancedMesh>

      {/* Stair Starting Post & Landing Post (Clean White) */}
      <mesh position={[STAIR_X_MIN, 0.55, STAIR_Z_START]}>
        <boxGeometry args={[0.05, 1.1, 0.05]} />
        <meshStandardMaterial color="#f4f4f2" roughness={0.85} metalness={0.0} />
      </mesh>
      <mesh position={[STAIR_X_MIN, STAIR_RISE + 0.55, STAIR_Z_END]}>
        <boxGeometry args={[0.05, 1.1, 0.05]} />
        <meshStandardMaterial color="#f4f4f2" roughness={0.85} metalness={0.0} />
      </mesh>

      {/* Soft Contact Shadow Decal Under Stair Flight */}
      <mesh
        position={[(STAIR_X_MIN + STAIR_X_MAX) / 2, 0.01, (STAIR_Z_START + STAIR_Z_END) / 2]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <planeGeometry args={[STAIR_WIDTH + 0.25, STAIR_RUN]} />
        <meshBasicMaterial color="#000000" opacity={0.16} transparent />
      </mesh>

      {/* Subtle Shadow Gradient Decal Along East Wall Beside Stairs */}
      <mesh
        position={[STAIR_X_MAX - 0.01, STAIR_RISE / 2, (STAIR_Z_START + STAIR_Z_END) / 2]}
        rotation={[0, -Math.PI / 2, slopeAngle]}
      >
        <planeGeometry args={[stringerLength, 0.45]} />
        <meshBasicMaterial color="#000000" opacity={0.12} transparent />
      </mesh>
    </group>
  );
}

/**
 * Mezzanine Front Railing with Instanced Balusters (Along Z = -2.5, All Clean White)
 */
function MezzanineRailing() {
  const balustersRef = useRef();
  // Rail runs from West wall (X = -10.3) to Stair opening (X = 8.85)
  const railStart = -ROOM_WIDTH / 2 + 0.2; // -10.3
  const railEnd = STAIR_X_MIN - 0.2;       // 8.85
  const railLength = railEnd - railStart;  // 19.15m
  const railCenterX = (railStart + railEnd) / 2; // -0.725m
  const count = 110;

  useLayoutEffect(() => {
    if (!balustersRef.current) return;
    const tempMatrix = new THREE.Matrix4();
    const tempPos = new THREE.Vector3();
    const tempRot = new THREE.Euler(0, 0, 0);
    const tempScale = new THREE.Vector3(1, 1, 1);

    for (let i = 0; i < count; i++) {
      const t = i / (count - 1);
      const x = THREE.MathUtils.lerp(railStart + 0.1, railEnd - 0.1, t);
      tempPos.set(x, MEZZANINE_HEIGHT + 0.55, MEZZANINE_Z_FRONT);
      tempMatrix.compose(tempPos, new THREE.Quaternion().setFromEuler(tempRot), tempScale);
      balustersRef.current.setMatrixAt(i, tempMatrix);
    }
    balustersRef.current.instanceMatrix.needsUpdate = true;
  }, [railStart, railEnd]);

  return (
    <group>
      {/* Top Handrail (Clean White #f4f4f2) */}
      <mesh position={[railCenterX, MEZZANINE_HEIGHT + MEZZANINE_RAIL_H - 0.02, MEZZANINE_Z_FRONT]}>
        <boxGeometry args={[railLength, 0.04, 0.04]} />
        <meshStandardMaterial color="#f4f4f2" roughness={0.85} metalness={0.0} />
      </mesh>

      {/* Bottom Base Rail (Clean White #f4f4f2) */}
      <mesh position={[railCenterX, MEZZANINE_HEIGHT + 0.05, MEZZANINE_Z_FRONT]}>
        <boxGeometry args={[railLength, 0.04, 0.04]} />
        <meshStandardMaterial color="#f4f4f2" roughness={0.85} metalness={0.0} />
      </mesh>

      {/* Instanced Balusters (Clean White #f4f4f2) */}
      <instancedMesh ref={balustersRef} args={[null, null, count]}>
        <cylinderGeometry args={[0.01, 0.01, 1.0, 8]} />
        <meshStandardMaterial color="#f4f4f2" roughness={0.85} metalness={0.0} />
      </instancedMesh>

      {/* Structural Posts spaced along railing (Clean White #f4f4f2) */}
      {[-10.3, -6.8, -3.4, 0.0, 3.4, 6.8, 8.85].map((px) => (
        <mesh key={px} position={[px, MEZZANINE_HEIGHT + 0.55, MEZZANINE_Z_FRONT]}>
          <boxGeometry args={[0.05, 1.1, 0.05]} />
          <meshStandardMaterial color="#f4f4f2" roughness={0.85} metalness={0.0} />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Exposed Steel Roof Trusses Spanning Hall at Y = 6.0m (Reduced to 3 trusses)
 */
function RoofTrusses() {
  const trussZPositions = useMemo(() => [-4.5, 0.0, 4.0], []);

  return (
    <group>
      {/* 3 Steel Trusses across Hall Width (21m) */}
      {trussZPositions.map((tz, idx) => (
        <group key={idx} position={[0, 6.0, tz]}>
          {/* Top Chord */}
          <mesh position={[0, 0.28, 0]}>
            <boxGeometry args={[ROOM_WIDTH, 0.08, 0.08]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.4} metalness={0.4} />
          </mesh>
          {/* Bottom Chord */}
          <mesh position={[0, -0.28, 0]}>
            <boxGeometry args={[ROOM_WIDTH, 0.08, 0.08]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.4} metalness={0.4} />
          </mesh>
          {/* Vertical and Diagonal Struts */}
          {[-8, -6, -4, -2, 0, 2, 4, 6, 8].map((sx) => (
            <group key={sx}>
              {/* Vertical Web */}
              <mesh position={[sx, 0, 0]}>
                <boxGeometry args={[0.05, 0.56, 0.05]} />
                <meshStandardMaterial color="#cbd5e1" roughness={0.4} metalness={0.4} />
              </mesh>
              {/* Diagonal Web */}
              {sx < 8 && (
                <mesh position={[sx + 1.0, 0, 0]} rotation={[0, 0, 0.44]}>
                  <boxGeometry args={[0.04, 0.68, 0.04]} />
                  <meshStandardMaterial color="#e2e8f0" roughness={0.4} metalness={0.3} />
                </mesh>
              )}
            </group>
          ))}
        </group>
      ))}

      {/* 2 Longitudinal Steel Cross Beams along Z at X = -5.0 and X = +5.0 */}
      {[-5.0, 5.0].map((bx) => (
        <mesh key={bx} position={[bx, 5.72, 0]}>
          <boxGeometry args={[0.08, 0.08, ROOM_DEPTH]} />
          <meshStandardMaterial color="#94a3b8" roughness={0.4} metalness={0.5} />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Large Industrial Grid Windows with 6x4 Bright Emissive Panes & Thin Mullions
 */
function WindowGrid({ width, height, cols = 6, rows = 4 }) {
  const cellW = width / cols;
  const cellH = height / rows;

  return (
    <group>
      {/* Emissive Daylight Glass Surface */}
      <mesh position={[0, 0, 0]}>
        <planeGeometry args={[width, height]} />
        <meshStandardMaterial
          color="#f8fafc"
          emissive="#ffffff"
          emissiveIntensity={0.8}
          roughness={0.1}
        />
      </mesh>

      {/* Outer Window Frame */}
      <mesh position={[0, 0, 0.02]}>
        <boxGeometry args={[width + 0.1, height + 0.1, 0.04]} />
        <meshStandardMaterial color="#334155" roughness={0.4} metalness={0.5} />
      </mesh>

      {/* Vertical Mullions */}
      {Array.from({ length: cols - 1 }).map((_, i) => (
        <mesh key={`vm-${i}`} position={[-width / 2 + (i + 1) * cellW, 0, 0.025]}>
          <boxGeometry args={[0.035, height, 0.03]} />
          <meshStandardMaterial color="#1e293b" roughness={0.4} metalness={0.5} />
        </mesh>
      ))}

      {/* Horizontal Mullions */}
      {Array.from({ length: rows - 1 }).map((_, i) => (
        <mesh key={`hm-${i}`} position={[0, -height / 2 + (i + 1) * cellH, 0.025]}>
          <boxGeometry args={[width, 0.035, 0.03]} />
          <meshStandardMaterial color="#1e293b" roughness={0.4} metalness={0.5} />
        </mesh>
      ))}
    </group>
  );
}

/**
 * 3D Two-Level Loft Room Architecture (Ground Floor, Mezzanine, Single Pillar & Windows)
 */
function LoftArchitecture({ onWallClick }) {
  return (
    <group>
      {/* 1. Ground Floor (Y = 0): Light concrete-gray floor (#deded9, 21m x 14m) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow onClick={onWallClick}>
        <planeGeometry args={[ROOM_WIDTH, ROOM_DEPTH]} />
        <meshStandardMaterial color="#deded9" roughness={0.45} metalness={0.05} />
      </mesh>

      {/* 2. Main Ceiling (Y = 6.5): Crisp matte white (#f8fafc) */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, ROOM_HEIGHT, 0]}>
        <planeGeometry args={[ROOM_WIDTH, ROOM_DEPTH]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.9} />
      </mesh>

      {/* 3. North / Back Wall (Z = -7.0): White (#f5f5f2) */}
      <mesh position={[0, ROOM_HEIGHT / 2, -ROOM_DEPTH / 2]} rotation={[0, 0, 0]} receiveShadow onClick={onWallClick}>
        <planeGeometry args={[ROOM_WIDTH, ROOM_HEIGHT]} />
        <meshStandardMaterial color="#f5f5f2" roughness={0.85} />
      </mesh>

      {/* 4. South / Front Wall (Z = +7.0): White (#f5f5f2) */}
      <mesh position={[0, ROOM_HEIGHT / 2, ROOM_DEPTH / 2]} rotation={[0, Math.PI, 0]} receiveShadow onClick={onWallClick}>
        <planeGeometry args={[ROOM_WIDTH, ROOM_HEIGHT]} />
        <meshStandardMaterial color="#f5f5f2" roughness={0.85} />
      </mesh>

      {/* 5. West Wall (X = -10.5): White (#f5f5f2) */}
      <mesh position={[-ROOM_WIDTH / 2, ROOM_HEIGHT / 2, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow onClick={onWallClick}>
        <planeGeometry args={[ROOM_DEPTH, ROOM_HEIGHT]} />
        <meshStandardMaterial color="#f5f5f2" roughness={0.85} />
      </mesh>

      {/* 6. East Wall (X = +10.5): White (#f5f5f2) */}
      <mesh position={[ROOM_WIDTH / 2, ROOM_HEIGHT / 2, 0]} rotation={[0, -Math.PI / 2, 0]} receiveShadow onClick={onWallClick}>
        <planeGeometry args={[ROOM_DEPTH, ROOM_HEIGHT]} />
        <meshStandardMaterial color="#f5f5f2" roughness={0.85} />
      </mesh>

      {/* 7. Perimeter Baseboard Trims (Skirting Boards) */}
      <mesh position={[0, 0.05, -ROOM_DEPTH / 2 + 0.02]}>
        <boxGeometry args={[ROOM_WIDTH, 0.1, 0.02]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.05, ROOM_DEPTH / 2 - 0.02]}>
        <boxGeometry args={[ROOM_WIDTH, 0.1, 0.02]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.4} />
      </mesh>
      <mesh position={[-ROOM_WIDTH / 2 + 0.02, 0.05, 0]}>
        <boxGeometry args={[0.02, 0.1, ROOM_DEPTH]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.4} />
      </mesh>
      <mesh position={[ROOM_WIDTH / 2 - 0.02, 0.05, 0]}>
        <boxGeometry args={[0.02, 0.1, ROOM_DEPTH]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.4} />
      </mesh>

      {/* 8. MEZZANINE SLAB: 21m wide x 4.5m deep (Top Y = 3.0m, Slab Thickness = 0.25m, Ceiling Underneath = 2.75m) */}
      <group position={[0, MEZZANINE_HEIGHT - MEZZANINE_THICKNESS / 2, (MEZZANINE_Z_FRONT + MEZZANINE_Z_BACK) / 2]}>
        {/* Slab Solid Box */}
        <mesh castShadow receiveShadow onClick={onWallClick}>
          <boxGeometry args={[MEZZANINE_WIDTH, MEZZANINE_THICKNESS, MEZZANINE_DEPTH]} />
          <meshStandardMaterial color="#deded9" roughness={0.45} metalness={0.05} />
        </mesh>
      </group>

      {/* Mezzanine Slightly Thicker Front Fascia Beam (0.4m high, gives robust architectural support profile) */}
      <mesh position={[0, MEZZANINE_HEIGHT - 0.2, MEZZANINE_Z_FRONT + 0.025]}>
        <boxGeometry args={[MEZZANINE_WIDTH, 0.4, 0.05]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.6} metalness={0.0} />
      </mesh>

      {/* 9. THE ONLY PILLAR: Single slim square column (0.4m x 0.4m, white) under front edge center (X = 0, Z = -2.5) */}
      <mesh
        position={[PILLAR_X, (MEZZANINE_HEIGHT - MEZZANINE_THICKNESS) / 2, PILLAR_Z]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[PILLAR_SIZE, MEZZANINE_HEIGHT - MEZZANINE_THICKNESS, PILLAR_SIZE]} />
        <meshStandardMaterial color="#ffffff" roughness={0.85} metalness={0.0} />
      </mesh>

      {/* 10. Mezzanine Front Railing (All White) */}
      <MezzanineRailing />

      {/* 11. Open Staircase along East Wall (All White) */}
      <Staircase />

      {/* 12. Steel Roof Trusses (3 trusses) */}
      <RoofTrusses />

      {/* 13. Windows: Exactly ONE on East Wall and ONE on North Wall */}
      {/* East Window (Centered high on East wall, 6x4 panes) */}
      <group position={[10.46, 4.2, 0.5]} rotation={[0, -Math.PI / 2, 0]}>
        <WindowGrid width={4.5} height={2.4} cols={6} rows={4} />
      </group>
      {/* North Window (Centered high above mezzanine, 6x4 panes) */}
      <group position={[0.0, 5.0, -6.96]} rotation={[0, 0, 0]}>
        <WindowGrid width={6.0} height={1.8} cols={6} rows={4} />
      </group>

      {/* 14. Ceiling Central Skylight Strip */}
      <mesh position={[0, ROOM_HEIGHT - 0.02, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.2, 10.0]} />
        <meshStandardMaterial
          color="#ffffff"
          emissive="#ffffff"
          emissiveIntensity={0.65}
          roughness={0.1}
        />
      </mesh>

      {/* 15. Fake Ambient Occlusion Gradient Decals (Soft contact shadow ribbons) */}
      {/* Soft contact shadow ribbon under Mezzanine front edge */}
      <mesh position={[0, 0.01, -2.35]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[ROOM_WIDTH, 0.7]} />
        <meshBasicMaterial color="#000000" opacity={0.14} transparent />
      </mesh>
    </group>
  );
}

/**
 * Centerpiece: Museum Pedestal with Slowly Rotating 3D ICC Cricket World Cup Trophy
 * Placed near middle of ground hall [0, 0, 1.6], clear of stairs
 */
function Centerpiece({ onInspectCenter }) {
  const plaqueTexture = useMemo(
    () => createTrophyPlaqueTexture('2011 ICC WORLD CUP', 'CHAMPIONS · TEAM INDIA'),
    []
  );

  useEffect(() => {
    return () => {
      if (plaqueTexture) plaqueTexture.dispose();
    };
  }, [plaqueTexture]);

  return (
    <group position={[PLINTH_X, 0, PLINTH_Z]}>
      {/* Plinth Base Cylinder in dark charcoal marble */}
      <mesh position={[0, 0.32, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.55, 0.65, 0.64, 36]} />
        <meshStandardMaterial color="#18181b" roughness={0.3} metalness={0.2} />
      </mesh>

      {/* Plinth Collar Accent - Gold */}
      <mesh position={[0, 0.645, 0]}>
        <cylinderGeometry args={[0.57, 0.57, 0.03, 36]} />
        <meshStandardMaterial
          color="#facc15"
          roughness={0.15}
          metalness={0.9}
          emissive="#eab308"
          emissiveIntensity={0.25}
        />
      </mesh>

      {/* Rotating Gold-Rimmed Turntable Disc */}
      <mesh position={[0, 0.67, 0]} receiveShadow>
        <cylinderGeometry args={[0.52, 0.52, 0.02, 36]} />
        <meshStandardMaterial color="#09090b" roughness={0.8} />
      </mesh>

      {/* Front Dedication Plaque on Plinth */}
      <group position={[0, 0.32, 0.59]} rotation={[-0.12, 0, 0]}>
        <mesh>
          <planeGeometry args={[0.52, 0.26]} />
          <meshBasicMaterial map={plaqueTexture} />
        </mesh>
      </group>

      {/* Procedural 3D ICC Cricket World Cup Trophy atop turntable */}
      <group position={[0, 0.68, 0]}>
        <IccWorldCupTrophy scale={1.12} rotationSpeed={0.35} />
      </group>

      {/* Focused Top Downward Spotlight on World Cup Trophy */}
      <pointLight
        position={[0, 3.2, 0]}
        color="#fef08a"
        intensity={1.8}
        distance={5.0}
        decay={2}
      />
    </group>
  );
}

/**
 * Individual Framed Exhibit Board featuring MS Dhoni's Photograph & Typographic Plaque
 * Rescaled to 2.6m wide by 1.65m high
 */
function ExhibitPanel({ category, onSelect, isHovered, onHover, onUnhover }) {
  const panelRef = useRef();
  const plaqueTexture = useMemo(() => createPanelTexture(category), [category]);

  // Load MS Dhoni's photograph as texture
  const photoTexture = useMemo(() => {
    const loader = new THREE.TextureLoader();
    const tex = loader.load(category.image || '/ms_dhoni.jpg');
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.generateMipmaps = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    return tex;
  }, [category.image]);

  useEffect(() => {
    return () => {
      if (plaqueTexture) plaqueTexture.dispose();
      if (photoTexture) photoTexture.dispose();
    };
  }, [plaqueTexture, photoTexture]);

  useFrame(() => {
    if (!panelRef.current) return;
    const targetLift = isHovered ? 0.06 : 0;
    panelRef.current.position.y = THREE.MathUtils.lerp(
      panelRef.current.position.y,
      targetLift,
      0.15
    );
  });

  return (
    <group position={category.position} rotation={category.rotation}>
      <group
        ref={panelRef}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(category);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          onHover(category.id);
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          onUnhover(category.id);
        }}
      >
        {/* Outer Frame (Box - 2.64m x 1.69m) */}
        <mesh castShadow receiveShadow position={[0, 0, -0.015]}>
          <boxGeometry args={[2.64, 1.69, 0.06]} />
          <meshStandardMaterial
            color="#09090b"
            roughness={0.3}
            metalness={0.4}
            emissive={isHovered ? category.color : '#000000'}
            emissiveIntensity={isHovered ? 0.25 : 0}
          />
        </mesh>

        {/* Left Section: MS Dhoni's Photograph in Gold-Matted Bevel Frame (1.05m x 1.45m) */}
        <group position={[-0.64, 0, 0.02]}>
          {/* Gold inner matting bevel */}
          <mesh position={[0, 0, -0.005]}>
            <boxGeometry args={[1.14, 1.51, 0.02]} />
            <meshStandardMaterial color="#d4af37" roughness={0.3} metalness={0.75} />
          </mesh>
          {/* Photograph Canvas with authentic MS Dhoni image */}
          <mesh position={[0, 0, 0.01]}>
            <planeGeometry args={[1.08, 1.45]} />
            <meshStandardMaterial map={photoTexture} roughness={0.2} metalness={0.05} />
          </mesh>
        </group>

        {/* Right Section: Museum Typographic Plaque (1.26m x 1.45m) */}
        <mesh position={[0.59, 0, 0.02]}>
          <planeGeometry args={[1.26, 1.45]} />
          <meshBasicMaterial map={plaqueTexture} />
        </mesh>

        {/* Small Museum Label Plaque Beside Panel */}
        <group position={[1.52, -0.35, 0]}>
          <mesh position={[0, 0, 0.015]}>
            <boxGeometry args={[0.26, 0.36, 0.02]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.3} metalness={0.1} />
          </mesh>
          <mesh position={[-0.09, 0.09, 0.03]}>
            <planeGeometry args={[0.03, 0.09]} />
            <meshBasicMaterial color={category.color} />
          </mesh>
        </group>

        {/* Gallery Focused Spotlight Glow above panel */}
        <pointLight
          position={[0, 1.15, 0.5]}
          color="#ffffff"
          intensity={0.9}
            distance={4.0}
          decay={2}
        />
      </group>
    </group>
  );
}

/**
 * Controller: Handles Preview Parallax, Multi-Waypoint Spline Fly-To, and Walk Physics
 */
function LoftController({
  mode,
  setMode,
  selectedCategory,
  setSelectedCategory,
  onExit,
  onFloorChange
}) {
  const { camera, gl } = useThree();

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.__threeCamera = camera;
    }
    return () => {
      if (typeof window !== 'undefined' && window.__threeCamera === camera) {
        delete window.__threeCamera;
      }
    };
  }, [camera]);

  const euler = useRef(new THREE.Euler(0, 0, 0, 'YXZ'));
  const isPointerLocked = useRef(false);
  const isDragging = useRef(false);
  const lastMousePos = useRef({ x: 0, y: 0 });

  // Movement physics state
  const keysPressed = useRef({
    w: false,
    a: false,
    s: false,
    d: false,
    arrowup: false,
    arrowleft: false,
    arrowdown: false,
    arrowright: false
  });
  const velocity = useRef(new THREE.Vector3());

  // Spline Fly-to animation state
  const flyPathRef = useRef(null);

  // Synchronize camera Euler when entering walk mode
  useEffect(() => {
    if (mode === 'walk') {
      euler.current.setFromQuaternion(camera.quaternion, 'YXZ');
    }
  }, [mode, camera]);

  // Key listeners
  useEffect(() => {
    const handleKeyDown = (e) => {
      const key = e.key.toLowerCase();
      if (keysPressed.current[key] !== undefined) {
        keysPressed.current[key] = true;
      }
      if (e.key === 'Escape') {
        if (selectedCategory) {
          setSelectedCategory(null);
          setMode('walk');
        } else if (mode === 'walk') {
          if (document.pointerLockElement) {
            document.exitPointerLock?.();
          }
          onExit?.();
        }
      }
    };

    const handleKeyUp = (e) => {
      const key = e.key.toLowerCase();
      if (keysPressed.current[key] !== undefined) {
        keysPressed.current[key] = false;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [mode, selectedCategory, setMode, setSelectedCategory, onExit]);

  // Mouse & Touch Look Listeners
  useEffect(() => {
    const dom = gl?.domElement;
    if (!dom) return;

    const onPointerLockChange = () => {
      isPointerLocked.current = document.pointerLockElement === dom;
    };

    const onMouseMove = (e) => {
      if (mode !== 'walk') return;

      if (document.pointerLockElement === dom) {
        const movementX = e.movementX || e.mozMovementX || e.webkitMovementX || 0;
        const movementY = e.movementY || e.mozMovementY || e.webkitMovementY || 0;

        euler.current.y -= movementX * 0.0022;
        euler.current.x -= movementY * 0.0022;
        euler.current.x = Math.max(-1.45, Math.min(1.45, euler.current.x));
        camera.quaternion.setFromEuler(euler.current);
      } else if (isDragging.current) {
        const deltaX = e.clientX - lastMousePos.current.x;
        const deltaY = e.clientY - lastMousePos.current.y;
        lastMousePos.current = { x: e.clientX, y: e.clientY };

        euler.current.y -= deltaX * 0.003;
        euler.current.x -= deltaY * 0.003;
        euler.current.x = Math.max(-1.45, Math.min(1.45, euler.current.x));
        camera.quaternion.setFromEuler(euler.current);
      }
    };

    const onMouseDown = (e) => {
      if (mode !== 'walk') return;
      isDragging.current = true;
      lastMousePos.current = { x: e.clientX, y: e.clientY };

      if (document.pointerLockElement !== dom) {
        try {
          dom.requestPointerLock?.();
        } catch (err) {}
      }
    };

    const onMouseUp = () => {
      isDragging.current = false;
    };

    let prevTouch = { x: 0, y: 0 };
    const onTouchStart = (e) => {
      if (mode !== 'walk' || e.touches.length === 0) return;
      prevTouch = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    };

    const onTouchMove = (e) => {
      if (mode !== 'walk' || e.touches.length === 0) return;
      const deltaX = e.touches[0].clientX - prevTouch.x;
      const deltaY = e.touches[0].clientY - prevTouch.y;
      prevTouch = { x: e.touches[0].clientX, y: e.touches[0].clientY };

      euler.current.y -= deltaX * 0.004;
      euler.current.x -= deltaY * 0.004;
      euler.current.x = Math.max(-1.45, Math.min(1.45, euler.current.x));
      camera.quaternion.setFromEuler(euler.current);
    };

    document.addEventListener('pointerlockchange', onPointerLockChange);
    window.addEventListener('mousemove', onMouseMove);
    dom.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mouseup', onMouseUp);
    dom.addEventListener('touchstart', onTouchStart, { passive: true });
    dom.addEventListener('touchmove', onTouchMove, { passive: true });

    return () => {
      document.removeEventListener('pointerlockchange', onPointerLockChange);
      window.removeEventListener('mousemove', onMouseMove);
      dom.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
      dom.removeEventListener('touchstart', onTouchStart);
      dom.removeEventListener('touchmove', onTouchMove);
    };
  }, [mode, gl, camera]);

  // Handle panel fly-to setup when selectedCategory changes
  useEffect(() => {
    if (!selectedCategory) {
      flyPathRef.current = null;
      return;
    }

    const startPos = camera.position.clone();
    const targetPos = new THREE.Vector3(...selectedCategory.inspectCam);
    const targetLook = new THREE.Vector3(...selectedCategory.inspectTarget);

    const isCurrentlyGround = startPos.y < 2.5;
    const isTargetUpper = selectedCategory.floor === 1;

    if (isCurrentlyGround && isTargetUpper) {
      // Ascend stairs via CatmullRomCurve3 so camera never cuts through mezzanine slab
      const waypoints = [
        startPos,
        new THREE.Vector3(9.75, 1.65, 5.2),   // Foot of stairs approach
        new THREE.Vector3(9.75, 1.65, 4.4),   // Step onto first tread
        new THREE.Vector3(9.75, 3.15, 1.07),  // Mid-flight
        new THREE.Vector3(9.75, 4.65, -2.4),  // Top stair landing
        new THREE.Vector3(7.5, 4.65, -3.8),   // Mezzanine slab arrival
        targetPos                             // Panel inspect spot
      ];
      flyPathRef.current = {
        curve: new THREE.CatmullRomCurve3(waypoints, false, 'centripetal'),
        targetLook,
        duration: 1800,
        startTime: performance.now(),
        returnPos: startPos
      };
    } else {
      // Direct fly-to
      const waypoints = [startPos, targetPos];
      flyPathRef.current = {
        curve: new THREE.CatmullRomCurve3(waypoints),
        targetLook,
        duration: 900,
        startTime: performance.now(),
        returnPos: startPos
      };
    }
  }, [selectedCategory, camera]);

  // Frame Loop (Preview Parallax, Inspect Spline Fly-To, and Walk Physics)
  useFrame((state, delta) => {
    // 1. INSPECT MODE: Fly along CatmullRomCurve3
    if (mode === 'inspect' && flyPathRef.current) {
      const elapsed = performance.now() - flyPathRef.current.startTime;
      const progress = THREE.MathUtils.clamp(elapsed / flyPathRef.current.duration, 0, 1);
      // Ease-in-out curve
      const ease = progress < 0.5 ? 2 * progress * progress : 1 - Math.pow(-2 * progress + 2, 2) / 2;

      const currentPos = flyPathRef.current.curve.getPoint(ease);
      camera.position.copy(currentPos);

      // Smooth look rotation
      const currentDir = new THREE.Vector3();
      camera.getWorldDirection(currentDir);
      const desiredDir = flyPathRef.current.targetLook.clone().sub(camera.position).normalize();
      const nextDir = currentDir.lerp(desiredDir, 0.12);
      camera.lookAt(camera.position.clone().add(nextDir));

      euler.current.setFromQuaternion(camera.quaternion, 'YXZ');

      // Update floor indicator
      onFloorChange?.(camera.position.y >= 2.5 ? 1 : 0);
      return;
    }

    // 2. PREVIEW MODE: Wide architectural loft shot with subtle lateral drift & mouse parallax
    if (mode === 'preview') {
      const time = state.clock.getElapsedTime();
      const drift = Math.sin((time / PREVIEW_DRIFT_PERIOD) * Math.PI * 2) * PREVIEW_DRIFT_AMP;

      const targetX = PREVIEW_CAM_POS[0] + drift;
      const targetY = PREVIEW_CAM_POS[1];
      const targetZ = PREVIEW_CAM_POS[2];
      camera.position.lerp(new THREE.Vector3(targetX, targetY, targetZ), 0.05);

      const maxRad = (PREVIEW_PARALLAX_MAX_DEG * Math.PI) / 180;
      const lookX = PREVIEW_CAM_TARGET[0] + (state.pointer?.x || 0) * maxRad * 6.0;
      const lookY = PREVIEW_CAM_TARGET[1] - (state.pointer?.y || 0) * maxRad * 3.5;
      const lookZ = PREVIEW_CAM_TARGET[2];

      const currentLook = new THREE.Vector3();
      camera.getWorldDirection(currentLook);
      const desiredLook = new THREE.Vector3(lookX, lookY, lookZ).sub(camera.position).normalize();
      const nextLook = currentLook.lerp(desiredLook, 0.08);
      camera.lookAt(camera.position.clone().add(nextLook));
      return;
    }

    // 3. WALK MODE: First-person physics with two-level groundHeightAt & sliding collision
    if (mode === 'walk') {
      const yaw = euler.current.y;
      const forward = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw)).normalize();
      const right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw)).normalize();

      // Check whether player is currently on stairs
      const onStairs =
        camera.position.x >= STAIR_X_MIN - 0.2 &&
        camera.position.x <= STAIR_X_MAX + 0.2 &&
        camera.position.z >= STAIR_Z_END &&
        camera.position.z <= STAIR_Z_START;

      const currentSpeed = onStairs ? STAIR_SPEED : WALK_SPEED;
      const damping = 8.0;

      // Friction
      velocity.current.x -= velocity.current.x * damping * delta;
      velocity.current.z -= velocity.current.z * damping * delta;

      // Movement keys
      const moveForward = keysPressed.current.w || keysPressed.current.arrowup;
      const moveBackward = keysPressed.current.s || keysPressed.current.arrowdown;
      const moveLeft = keysPressed.current.a || keysPressed.current.arrowleft;
      const moveRight = keysPressed.current.d || keysPressed.current.arrowright;

      const moveDir = new THREE.Vector3();
      if (moveForward) moveDir.add(forward);
      if (moveBackward) moveDir.sub(forward);
      if (moveRight) moveDir.add(right);
      if (moveLeft) moveDir.sub(right);

      if (moveDir.lengthSq() > 0) {
        moveDir.normalize();
        velocity.current.x += moveDir.x * currentSpeed * delta * damping;
        velocity.current.z += moveDir.z * currentSpeed * delta * damping;
      }

      // Candidate new position
      const deltaX = velocity.current.x * delta;
      const deltaZ = velocity.current.z * delta;

      const candidateX = camera.position.x + deltaX;
      const candidateZ = camera.position.z + deltaZ;

      // Two-level collision with sliding:
      if (!checkCollision(candidateX, candidateZ, camera.position.y)) {
        camera.position.x = candidateX;
        camera.position.z = candidateZ;
      } else if (!checkCollision(candidateX, camera.position.z, camera.position.y)) {
        camera.position.x = candidateX; // Slide along X
      } else if (!checkCollision(camera.position.x, candidateZ, camera.position.y)) {
        camera.position.z = candidateZ; // Slide along Z
      }

      // Continuous eye height smoothing across ground, stairs, and mezzanine
      const groundY = groundHeightAt(camera.position.x, camera.position.z, camera.position.y) ?? 0;
      const targetEyeY = groundY + EYE_HEIGHT_OFFSET;
      camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetEyeY, 0.2);

      // Floor indicator state callback
      onFloorChange?.(camera.position.y >= 2.5 ? 1 : 0);
    }
  });

  return null;
}

/**
 * Main Exported 3D Skills Gallery Component (Two-Level Loft)
 */
export default function SkillsGallery3D({
  isVisible = true,
  isExpanded = false,
  onEnter,
  onExit,
  isTablet = false
}) {
  const [mode, setMode] = useState('preview'); // 'preview' | 'walk' | 'inspect'
  const [isEnteringOrEntered, setIsEnteringOrEntered] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [hoveredPanelId, setHoveredPanelId] = useState(null);
  const [currentFloor, setCurrentFloor] = useState(0); // 0 = Ground Floor, 1 = Upper Floor

  const containerRef = useRef(null);
  const closeButtonRef = useRef(null);

  // Sync external expansion prop with internal mode
  useEffect(() => {
    if (!isExpanded && (mode === 'walk' || isEnteringOrEntered)) {
      setMode('preview');
      setIsEnteringOrEntered(false);
      setSelectedCategory(null);
    }
  }, [isExpanded, mode, isEnteringOrEntered]);

  // Auto-focus close button when inspect card opens
  useEffect(() => {
    if (selectedCategory && closeButtonRef.current) {
      closeButtonRef.current.focus();
    }
  }, [selectedCategory]);

  // Performance auto-tuning safeguard
  const [dpr, setDpr] = useState([1, 1.5]);
  const [enableShadows, setEnableShadows] = useState(true);

  const isTouchDevice =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(pointer: coarse)')?.matches;

  // Frame rate monitor: Downgrade dpr and shadows if frametime exceeds 20ms for 2s (100 frames)
  useEffect(() => {
    let slowFramesCount = 0;
    let lastTime = performance.now();
    let frameId;

    const checkFPS = (now) => {
      const delta = now - lastTime;
      lastTime = now;

      if (delta > 20) {
        slowFramesCount++;
        if (slowFramesCount > 100) {
          setDpr([1, 1]);
          setEnableShadows(false);
          return;
        }
      } else {
        slowFramesCount = Math.max(0, slowFramesCount - 1);
      }
      frameId = requestAnimationFrame(checkFPS);
    };

    if (isVisible) {
      frameId = requestAnimationFrame(checkFPS);
    }
    return () => cancelAnimationFrame(frameId);
  }, [isVisible]);

  const handleHover = useCallback((id) => {
    setHoveredPanelId(id);
    document.body.style.cursor = 'pointer';
  }, []);

  const handleUnhover = useCallback(() => {
    setHoveredPanelId(null);
    document.body.style.cursor = 'auto';
  }, []);

  const handleSelectPanel = useCallback((category) => {
    setSelectedCategory(category);
    setMode('inspect');
  }, []);

  const handleCloseInspect = useCallback(() => {
    setSelectedCategory(null);
    setMode('walk');
  }, []);

  // Enter gallery transition
  const handleEnterGallery = () => {
    setIsEnteringOrEntered(true);
    setMode('walk');
    onEnter?.();

    try {
      const canvas = containerRef.current?.querySelector('canvas');
      if (canvas?.requestPointerLock) {
        canvas.requestPointerLock();
      }
    } catch (e) {}

    try {
      const sectionEl = document.getElementById('skills');
      if (sectionEl?.requestFullscreen) {
        sectionEl.requestFullscreen().catch(() => {});
      } else if (sectionEl?.webkitRequestFullscreen) {
        sectionEl.webkitRequestFullscreen().catch?.(() => {});
      }
    } catch (e) {}
  };

  // Exit gallery transition back to 50/50 preview
  const handleExitGallery = () => {
    setMode('preview');
    setIsEnteringOrEntered(false);
    setSelectedCategory(null);
    onExit?.();

    try {
      if (document.pointerLockElement) {
        document.exitPointerLock?.();
      }
      if (document.fullscreenElement) {
        document.exitFullscreen().catch?.(() => {});
      }
    } catch (e) {}
  };

  // Synchronize fullscreen exit
  useEffect(() => {
    const handleFullscreenChange = () => {
      if (!document.fullscreenElement && mode === 'walk') {
        handleExitGallery();
      }
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, [mode]);

  return (
    <div
      ref={containerRef}
      role="region"
      aria-label="Interactive 3D Virtual Loft Art Gallery displaying skills categories across two floors with walkable WASD navigation and staircase."
      className="absolute inset-0 w-full h-full overflow-hidden m-0 p-0 select-none bg-[#f5f5f2]"
    >
      {/* 1. THREE.JS HIGH-KEY LOFT CANVAS */}
      <Canvas
        shadows={enableShadows}
        dpr={dpr}
        frameloop={isVisible ? 'always' : 'never'}
        camera={{
          fov: 56,
          position: PREVIEW_CAM_POS,
          near: 0.1,
          far: 45
        }}
        className="w-full h-full touch-none pointer-events-auto cursor-crosshair"
        gl={{
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.2,
          powerPreference: 'high-performance'
        }}
      >
        <Suspense fallback={null}>
          <fog attach="fog" args={['#f5f5f2', 20, 48]} />

          {/* High-Key Bright Loft Lighting */}
          <ambientLight intensity={1.3} />
          <hemisphereLight skyColor="#ffffff" groundColor="#deded9" intensity={1.0} />
          <directionalLight
            position={[9, 8, 5]}
            intensity={1.3}
            castShadow={enableShadows}
            shadow-mapSize-width={1024}
            shadow-mapSize-height={1024}
            shadow-bias={-0.0001}
            shadow-camera-near={1}
            shadow-camera-far={32}
            shadow-camera-left={-11.5}
            shadow-camera-right={11.5}
            shadow-camera-top={8.5}
            shadow-camera-bottom={-8.5}
          />
          {/* Main Hall Ambient Fill */}
          <pointLight position={[0, 5.8, 0]} intensity={0.4} distance={18} color="#ffffff" />

          {/* Soft Fill Light under the Mezzanine (prevents dark under-slab shadowing) */}
          <pointLight position={[0, 2.0, -4.75]} intensity={0.7} distance={12} color="#ffffff" />

          {/* Two-Level Loft Room Architecture */}
          <LoftArchitecture
            onWallClick={() => {
              if (selectedCategory) handleCloseInspect();
            }}
          />

          {/* Centerpiece Plinth on Ground Floor [0, 0, 1.6]: Rotating ICC Cricket World Cup 2011 Trophy */}
          <Centerpiece onInspectCenter={() => {}} />

          {/* Left Trophy Station on Ground Floor [-3.6, 0, 1.6]: 2007 ICC T20 World Cup Trophy */}
          <TrophyStation
            position={[-3.6, 0, 1.6]}
            rotation={[0, 0.15, 0]}
            title="2007 ICC T20 WORLD CUP"
            subtitle="INAUGURAL CHAMPIONS · SOUTH AFRICA"
            accentColor="#06b6d4"
          >
            <T20WorldCupTrophy scale={0.95} rotationSpeed={0.3} />
          </TrophyStation>

          {/* Right Trophy Station on Ground Floor [3.6, 0, 1.6]: 2013 ICC Champions Trophy */}
          <TrophyStation
            position={[3.6, 0, 1.6]}
            rotation={[0, -0.15, 0]}
            title="2013 CHAMPIONS TROPHY"
            subtitle="TRIPLE CROWN WINNERS · ENGLAND"
            accentColor="#10b981"
          >
            <ChampionsTrophy scale={0.95} rotationSpeed={0.3} />
          </TrophyStation>

          {/* Mezzanine Center Trophy Station [0, 3.0, -4.6]: 5x IPL Championship Trophy (CSK) */}
          <TrophyStation
            position={[0, 3.0, -4.6]}
            rotation={[0, 0, 0]}
            title="5× IPL CHAMPIONSHIPS"
            subtitle="CHENNAI SUPER KINGS DYNASTY"
            accentColor="#eab308"
          >
            <IplTrophy scale={1.05} rotationSpeed={0.3} />
          </TrophyStation>

          {/* 6 Exhibit Boards with MS Dhoni's Photograph & Milestones across Ground Floor and Mezzanine */}
          {SKILL_CATEGORIES.map((category) => (
            <ExhibitPanel
              key={category.id}
              category={category}
              onSelect={handleSelectPanel}
              isHovered={hoveredPanelId === category.id}
              onHover={handleHover}
              onUnhover={handleUnhover}
            />
          ))}

          {/* Controller for Movement, Look, Stair Navigation & Spline Fly-To */}
          <LoftController
            mode={mode}
            setMode={setMode}
            selectedCategory={selectedCategory}
            setSelectedCategory={setSelectedCategory}
            onExit={handleExitGallery}
            onFloorChange={setCurrentFloor}
          />
        </Suspense>
      </Canvas>

      {/* 2. OVERLAY: SOLID BLACK ENTRY BAR (Preview state) */}
      <div
        className={`absolute z-20 pointer-events-none transition-all duration-250 ease-out ${
          isEnteringOrEntered || mode === 'walk' || mode === 'inspect'
            ? 'opacity-0 scale-95 pointer-events-none'
            : 'opacity-100 scale-100'
        } ${
          isTablet
            ? 'top-[60%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90%] max-w-[480px]'
            : 'top-[62%] -translate-y-1/2 left-0 max-w-[66%] w-auto'
        }`}
      >
        <button
          type="button"
          onClick={handleEnterGallery}
          className="pointer-events-auto block w-full text-left bg-black text-white hover:bg-white hover:text-black hover:border-black border border-black rounded-none py-[28px] px-[40px] shadow-2xl transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-black focus-visible:outline-offset-2"
          style={{ fontSize: 'clamp(22px, 2.6vw, 52px)', fontWeight: 400 }}
          aria-label="Enter interactive two-level 3D loft gallery"
        >
          <span className="tracking-tight leading-tight block">
            {isTouchDevice ? 'Tap to enter the gallery' : 'Click to enter the gallery'}
          </span>
        </button>
      </div>

      {/* 3. OVERLAY: NAVIGATION HINTS UNDER ENTRY BAR (Preview state) */}
      <div
        className={`absolute z-20 pointer-events-none transition-opacity duration-250 ease-out ${
          isEnteringOrEntered || mode === 'walk' || mode === 'inspect'
            ? 'opacity-0 pointer-events-none'
            : 'opacity-100'
        } ${
          isTablet
            ? 'top-[84%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90%]'
            : 'top-[84%] -translate-y-1/2 left-0 pl-[40px] max-w-[85%]'
        }`}
      >
        {!isTouchDevice ? (
          <div
            className="flex items-center gap-6 sm:gap-8 text-neutral-900 font-mono"
            style={{ fontSize: 'clamp(11px, 0.85vw, 14px)' }}
          >
            <div className="flex items-center gap-2.5">
              <ArrowKeysIcon className="w-9 h-6 text-black shrink-0" />
              <span className="leading-snug max-w-[190px] font-medium">
                Use these keys on your keyboard to move around
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <MouseIcon className="w-5 h-7 text-black shrink-0" />
              <span className="leading-snug max-w-[170px] font-medium">
                Move your mouse to look around
              </span>
            </div>
          </div>
        ) : (
          <div
            className="flex items-center gap-3 text-neutral-900 font-mono"
            style={{ fontSize: 'clamp(11px, 0.85vw, 14px)' }}
          >
            <TouchDragIcon className="w-8 h-8 text-black shrink-0" />
            <span className="leading-snug font-medium">
              Drag to look around · Tap an exhibit to visit it
            </span>
          </div>
        )}
      </div>

      {/* 4. OVERLAY: WALK MODE ACTIVE STATUS PILL WITH DYNAMIC FLOOR LEVEL INDICATOR */}
      {mode === 'walk' && (
        <>
          <div
            className="absolute left-1/2 -translate-x-1/2 z-20 flex items-center gap-3 px-4 py-2 rounded-full bg-neutral-950/85 backdrop-blur-md border border-white/15 text-white text-xs sm:text-sm font-mono shadow-2xl pointer-events-auto animate-in fade-in duration-200"
            style={{ top: 'calc(clamp(60px, 7.5vh, 80px) + 2vh)' }}
          >
            {/* Dynamic Floor Level Pill */}
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="font-bold tracking-wider text-emerald-300">
                {currentFloor === 1 ? 'UPPER FLOOR' : 'GROUND FLOOR'}
              </span>
            </div>
            <span className="text-neutral-500">|</span>
            <span className="text-neutral-300 hidden sm:inline">WASD Move · Drag/Mouse Look</span>
            <button
              type="button"
              onClick={handleExitGallery}
              className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>ESC to leave</span>
            </button>
          </div>

          {/* Thin sightline crosshair dot at screen center */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full border border-white/80 bg-white/40 pointer-events-none z-20 shadow-xs" />
        </>
      )}

      {/* 5. OVERLAY: INSPECT MODE DETAIL SIDE CARD */}
      {selectedCategory && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${selectedCategory.title} Tournament Archive`}
          className="absolute right-4 z-30 w-[min(380px,calc(100vw-32px))] bg-neutral-950/95 backdrop-blur-xl border border-white/15 rounded-2xl p-6 flex flex-col justify-between shadow-2xl text-white animate-in slide-in-from-right duration-300 pointer-events-auto"
          style={{
            top: 'calc(clamp(60px, 7.5vh, 80px) + 2vh)',
            bottom: 'clamp(16px, 3vh, 32px)'
          }}
        >
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <div className="flex items-center gap-2">
                <span
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: selectedCategory.color }}
                />
                <span className="font-mono text-xs uppercase tracking-wider text-neutral-400">
                  Exhibit // {selectedCategory.id} ({selectedCategory.floor === 1 ? 'Upper Floor' : 'Ground Floor'})
                </span>
              </div>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={handleCloseInspect}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-neutral-300 hover:text-white transition-colors cursor-pointer"
                aria-label="Close tournament archive"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-4">
              <h4 className="text-2xl font-black tracking-tight text-white">
                {selectedCategory.title}
              </h4>
              <p className="text-xs sm:text-sm text-neutral-400 mt-1 leading-relaxed">
                {selectedCategory.description}
              </p>
            </div>

            {/* Dhoni Milestone Highlights (No skill percentages) */}
            <div className="mt-5 flex flex-col gap-2.5 font-mono overflow-y-auto max-h-[46vh] pr-1">
              {selectedCategory.highlights?.map((item) => (
                <div
                  key={item.label}
                  className="flex flex-col gap-1 p-2.5 rounded-xl bg-white/5 border border-white/10"
                >
                  <span className="text-[11px] font-semibold text-amber-400 uppercase tracking-wider">
                    {item.label}
                  </span>
                  <span className="text-xs sm:text-sm font-sans font-medium text-white leading-snug">
                    {item.value}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-white/10 flex items-center justify-between">
            <button
              type="button"
              onClick={handleCloseInspect}
              className="flex items-center gap-1.5 text-xs text-neutral-400 hover:text-white transition-colors font-mono cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to room (ESC)</span>
            </button>
            <div className="flex items-center gap-1.5 text-[11px] text-amber-400 font-mono">
              <Trophy className="w-3.5 h-3.5 text-amber-400" />
              <span>ICC Legend & Champion</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
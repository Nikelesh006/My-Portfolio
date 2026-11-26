import { useRef, useMemo } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';

/**
 * 1. ICC Cricket World Cup Trophy (2011)
 * Authentic design:
 * - Octagonal dark hardwood base with bevelled gold inscription band
 * - Three curved silver/platinum columns (batting, bowling, fielding) tapering up and inward
 * - Golden globe (cricket ball with angled seam ring) supported at the crown
 */
export function IccWorldCupTrophy({ scale = 1, rotationSpeed = 0.35 }) {
  const trophyRef = useRef();

  // Create smooth CatmullRom curves for the 3 curved silver columns
  const columnGeometries = useMemo(() => {
    const geometries = [];
    const count = 3;
    const baseRadius = 0.16;
    const bulgeRadius = 0.22;
    const topRadius = 0.11;

    for (let i = 0; i < count; i++) {
      const angle = (i * 2 * Math.PI) / count;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);

      const p0 = new THREE.Vector3(baseRadius * cos, 0.08, baseRadius * sin);
      const p1 = new THREE.Vector3(bulgeRadius * cos, 0.38, bulgeRadius * sin);
      const p2 = new THREE.Vector3(bulgeRadius * 0.9 * cos, 0.65, bulgeRadius * 0.9 * sin);
      const p3 = new THREE.Vector3(topRadius * cos, 0.88, topRadius * sin);

      const curve = new THREE.CatmullRomCurve3([p0, p1, p2, p3], false, 'centripetal');
      geometries.push(new THREE.TubeGeometry(curve, 32, 0.024, 12, false));
    }
    return geometries;
  }, []);

  useFrame((_, delta) => {
    if (trophyRef.current && rotationSpeed > 0) {
      trophyRef.current.rotation.y += delta * rotationSpeed;
    }
  });

  return (
    <group ref={trophyRef} scale={scale}>
      {/* Octagonal Stepped Hardwood Base */}
      <mesh position={[0, 0.04, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.26, 0.3, 0.08, 8]} />
        <meshStandardMaterial color="#1c1917" roughness={0.35} metalness={0.1} />
      </mesh>

      {/* Gold Inscription Ring on Base */}
      <mesh position={[0, 0.09, 0]}>
        <cylinderGeometry args={[0.25, 0.25, 0.035, 32]} />
        <meshStandardMaterial
          color="#facc15"
          metalness={0.96}
          roughness={0.15}
          emissive="#eab308"
          emissiveIntensity={0.15}
        />
      </mesh>

      {/* Upper Pedestal Cap */}
      <mesh position={[0, 0.12, 0]}>
        <cylinderGeometry args={[0.21, 0.24, 0.03, 32]} />
        <meshStandardMaterial color="#1c1917" roughness={0.35} metalness={0.1} />
      </mesh>

      {/* 3 Curved Silver Columns */}
      {columnGeometries.map((geom, idx) => (
        <mesh key={idx} geometry={geom} castShadow receiveShadow>
          <meshStandardMaterial
            color="#f1f5f9"
            metalness={0.97}
            roughness={0.1}
            envMapIntensity={1.5}
          />
        </mesh>
      ))}

      {/* Column Collar Under Sphere */}
      <mesh position={[0, 0.89, 0]}>
        <cylinderGeometry args={[0.13, 0.1, 0.025, 32]} />
        <meshStandardMaterial color="#facc15" metalness={0.96} roughness={0.15} />
      </mesh>

      {/* Golden Globe (Cricket Ball) at Crown */}
      <group position={[0, 1.05, 0]}>
        {/* Main Golden Sphere */}
        <mesh castShadow receiveShadow>
          <sphereGeometry args={[0.18, 48, 48]} />
          <meshStandardMaterial
            color="#f59e0b"
            metalness={0.98}
            roughness={0.14}
            emissive="#d97706"
            emissiveIntensity={0.2}
          />
        </mesh>

        {/* Tilted Seam Ring (Cricket Ball Seam) */}
        <mesh rotation={[Math.PI / 4, Math.PI / 5, 0]}>
          <torusGeometry args={[0.182, 0.009, 16, 64]} />
          <meshStandardMaterial color="#fef08a" metalness={0.95} roughness={0.2} />
        </mesh>
      </group>

      {/* Localized Warm Golden Gleam Light */}
      <pointLight position={[0, 1.15, 0]} color="#fef08a" intensity={0.9} distance={2.5} />
    </group>
  );
}

/**
 * 2. IPL Championship Trophy (5× Titles - CSK)
 * Authentic design:
 * - Rich 24k polished gold urn / flared chalice
 * - Stepped dark mahogany base with gold rim
 * - Twin ornate swept side handles
 * - Golden star / crest relief on front
 */
export function IplTrophy({ scale = 1, rotationSpeed = 0.3 }) {
  const trophyRef = useRef();

  useFrame((_, delta) => {
    if (trophyRef.current && rotationSpeed > 0) {
      trophyRef.current.rotation.y += delta * rotationSpeed;
    }
  });

  return (
    <group ref={trophyRef} scale={scale}>
      {/* Stepped Round Mahogany Base */}
      <mesh position={[0, 0.05, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.22, 0.26, 0.1, 36]} />
        <meshStandardMaterial color="#1e1b18" roughness={0.3} metalness={0.1} />
      </mesh>

      {/* Base Golden Title Band */}
      <mesh position={[0, 0.11, 0]}>
        <cylinderGeometry args={[0.21, 0.21, 0.03, 36]} />
        <meshStandardMaterial color="#f59e0b" metalness={0.96} roughness={0.15} />
      </mesh>

      {/* Lower Gold Pedestal Spindle */}
      <mesh position={[0, 0.2, 0]}>
        <cylinderGeometry args={[0.1, 0.18, 0.16, 32]} />
        <meshStandardMaterial color="#f59e0b" metalness={0.96} roughness={0.16} />
      </mesh>

      {/* Mid Collar */}
      <mesh position={[0, 0.29, 0]}>
        <torusGeometry args={[0.11, 0.02, 16, 36]} rotation={[Math.PI / 2, 0, 0]} />
        <meshStandardMaterial color="#f59e0b" metalness={0.96} roughness={0.15} />
      </mesh>

      {/* Chalice Body (Flared Golden Urn) */}
      <mesh position={[0, 0.52, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.25, 0.11, 0.44, 36]} />
        <meshStandardMaterial
          color="#f59e0b"
          metalness={0.97}
          roughness={0.15}
          emissive="#b45309"
          emissiveIntensity={0.18}
        />
      </mesh>

      {/* Flared Lip Rim */}
      <mesh position={[0, 0.74, 0]}>
        <torusGeometry args={[0.255, 0.02, 16, 48]} rotation={[Math.PI / 2, 0, 0]} />
        <meshStandardMaterial color="#f59e0b" metalness={0.96} roughness={0.15} />
      </mesh>

      {/* Chalice Domed Lid & Finial */}
      <mesh position={[0, 0.77, 0]}>
        <sphereGeometry args={[0.24, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2.8]} />
        <meshStandardMaterial color="#f59e0b" metalness={0.96} roughness={0.15} />
      </mesh>
      <mesh position={[0, 0.94, 0]}>
        <sphereGeometry args={[0.045, 24, 24]} />
        <meshStandardMaterial color="#facc15" metalness={0.98} roughness={0.12} />
      </mesh>

      {/* Left Handle (Sweeping Ornate Ear) */}
      <mesh position={[-0.26, 0.56, 0]} rotation={[0, 0, Math.PI / 6]}>
        <torusGeometry args={[0.14, 0.024, 16, 32, Math.PI * 1.2]} />
        <meshStandardMaterial color="#f59e0b" metalness={0.96} roughness={0.15} />
      </mesh>

      {/* Right Handle (Mirrored Sweeping Ear) */}
      <mesh position={[0.26, 0.56, 0]} rotation={[0, 0, -Math.PI / 6]}>
        <torusGeometry args={[0.14, 0.024, 16, 32, Math.PI * 1.2]} />
        <meshStandardMaterial color="#f59e0b" metalness={0.96} roughness={0.15} />
      </mesh>

      {/* Front Crest Badge */}
      <mesh position={[0, 0.54, 0.24]}>
        <boxGeometry args={[0.08, 0.08, 0.02]} />
        <meshStandardMaterial color="#fef08a" metalness={0.98} roughness={0.1} />
      </mesh>

      <pointLight position={[0, 0.65, 0.3]} color="#fef08a" intensity={0.7} distance={2} />
    </group>
  );
}

/**
 * 3. ICC Men's T20 World Cup Trophy (2007)
 * Authentic design:
 * - Sleek modern sterling silver base and 4 upright flared silver pylons
 * - Central golden cricket core nestled between the pylons
 */
export function T20WorldCupTrophy({ scale = 1, rotationSpeed = 0.3 }) {
  const trophyRef = useRef();

  useFrame((_, delta) => {
    if (trophyRef.current && rotationSpeed > 0) {
      trophyRef.current.rotation.y += delta * rotationSpeed;
    }
  });

  return (
    <group ref={trophyRef} scale={scale}>
      {/* Octagonal Heavy Base */}
      <mesh position={[0, 0.05, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.22, 0.25, 0.1, 8]} />
        <meshStandardMaterial color="#1e293b" roughness={0.3} metalness={0.3} />
      </mesh>

      {/* Brushed Silver Rim */}
      <mesh position={[0, 0.11, 0]}>
        <cylinderGeometry args={[0.21, 0.21, 0.03, 32]} />
        <meshStandardMaterial color="#e2e8f0" metalness={0.95} roughness={0.15} />
      </mesh>

      {/* 4 Swept Silver Pylons */}
      {[0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].map((angle, idx) => {
        const x = Math.cos(angle) * 0.11;
        const z = Math.sin(angle) * 0.11;
        return (
          <group key={idx} position={[x, 0.52, z]} rotation={[0, -angle, 0.07]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[0.04, 0.78, 0.05]} />
              <meshStandardMaterial color="#f1f5f9" metalness={0.96} roughness={0.12} />
            </mesh>
            <mesh position={[0, 0.38, 0]}>
              <cylinderGeometry args={[0.035, 0.02, 0.08, 16]} />
              <meshStandardMaterial color="#f1f5f9" metalness={0.96} roughness={0.12} />
            </mesh>
          </group>
        );
      })}

      {/* Central Golden Sphere */}
      <mesh position={[0, 0.52, 0]} castShadow>
        <sphereGeometry args={[0.13, 36, 36]} />
        <meshStandardMaterial
          color="#facc15"
          metalness={0.98}
          roughness={0.12}
          emissive="#d97706"
          emissiveIntensity={0.2}
        />
      </mesh>

      {/* Top Silver Crown Cap */}
      <mesh position={[0, 0.88, 0]}>
        <torusGeometry args={[0.13, 0.018, 16, 32]} rotation={[Math.PI / 2, 0, 0]} />
        <meshStandardMaterial color="#f1f5f9" metalness={0.96} roughness={0.12} />
      </mesh>

      <pointLight position={[0, 0.6, 0]} color="#fef08a" intensity={0.6} distance={2} />
    </group>
  );
}

/**
 * 4. ICC Champions Trophy (2013)
 * Authentic design:
 * - Sleek platinum/silver winged chalice with golden equator band
 */
export function ChampionsTrophy({ scale = 1, rotationSpeed = 0.3 }) {
  const trophyRef = useRef();

  useFrame((_, delta) => {
    if (trophyRef.current && rotationSpeed > 0) {
      trophyRef.current.rotation.y += delta * rotationSpeed;
    }
  });

  return (
    <group ref={trophyRef} scale={scale}>
      {/* Base */}
      <mesh position={[0, 0.05, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.2, 0.24, 0.1, 32]} />
        <meshStandardMaterial color="#0f172a" roughness={0.3} metalness={0.2} />
      </mesh>

      {/* Inscription Ring */}
      <mesh position={[0, 0.11, 0]}>
        <cylinderGeometry args={[0.19, 0.19, 0.03, 32]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.96} roughness={0.15} />
      </mesh>

      {/* Fluted Silver Stem */}
      <mesh position={[0, 0.32, 0]} castShadow>
        <cylinderGeometry args={[0.11, 0.07, 0.4, 32]} />
        <meshStandardMaterial color="#f1f5f9" metalness={0.97} roughness={0.1} />
      </mesh>

      {/* Sculpted Wing Ribbons */}
      {[-0.14, 0.14].map((xOffset, idx) => (
        <mesh key={idx} position={[xOffset, 0.52, 0]} rotation={[0, 0, idx === 0 ? 0.22 : -0.22]}>
          <boxGeometry args={[0.035, 0.45, 0.08]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.96} roughness={0.12} />
        </mesh>
      ))}

      {/* Silver Crown Bowl */}
      <mesh position={[0, 0.66, 0]}>
        <cylinderGeometry args={[0.2, 0.12, 0.26, 32]} />
        <meshStandardMaterial color="#f8fafc" metalness={0.97} roughness={0.1} />
      </mesh>

      {/* Golden Globe Center */}
      <mesh position={[0, 0.74, 0]} castShadow>
        <sphereGeometry args={[0.11, 32, 32]} />
        <meshStandardMaterial
          color="#f59e0b"
          metalness={0.98}
          roughness={0.14}
          emissive="#d97706"
          emissiveIntensity={0.2}
        />
      </mesh>

      <pointLight position={[0, 0.75, 0]} color="#fef08a" intensity={0.6} distance={2} />
    </group>
  );
}

/**
 * Trophy Pedestal Station:
 * - Architectural white or dark museum plinth
 * - Polished brass/gold plaque with engraved title and year
 * - Overhead gallery spot illumination
 */
export function TrophyStation({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  title = 'ICC WORLD CUP 2011',
  subtitle = 'CHAMPIONS · TEAM INDIA',
  accentColor = '#f59e0b',
  children
}) {
  return (
    <group position={position} rotation={rotation}>
      {/* Plinth Base Box */}
      <mesh position={[0, 0.42, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.72, 0.84, 0.72]} />
        <meshStandardMaterial color="#18181b" roughness={0.4} metalness={0.15} />
      </mesh>

      {/* Plinth Golden Top Trim Collar */}
      <mesh position={[0, 0.845, 0]}>
        <boxGeometry args={[0.74, 0.02, 0.74]} />
        <meshStandardMaterial
          color={accentColor}
          metalness={0.95}
          roughness={0.2}
          emissive={accentColor}
          emissiveIntensity={0.25}
        />
      </mesh>

      {/* Plinth Top Velvet Mount Disc */}
      <mesh position={[0, 0.86, 0]} receiveShadow>
        <cylinderGeometry args={[0.32, 0.32, 0.015, 36]} />
        <meshStandardMaterial color="#09090b" roughness={0.9} />
      </mesh>

      {/* Front Museum Brass Plaque */}
      <group position={[0, 0.45, 0.365]}>
        <mesh>
          <planeGeometry args={[0.48, 0.22]} />
          <meshStandardMaterial
            color="#d4af37"
            metalness={0.92}
            roughness={0.25}
          />
        </mesh>
      </group>

      {/* The 3D Trophy on Top of Pedestal */}
      <group position={[0, 0.87, 0]}>
        {children}
      </group>

      {/* Warm Downward Spotlight */}
      <pointLight
        position={[0, 2.6, 0]}
        color="#ffffff"
        intensity={1.2}
        distance={4.5}
        decay={2}
      />
    </group>
  );
}

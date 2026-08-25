import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { scrollData } from "./scroll-data";

interface DataSphereProps {
  mouseX: number;
  mouseY: number;
}

/**
 * Central analytical data structure — glass sphere + wireframe + icosahedron core.
 * Represents business intelligence / data / decision-making.
 */
export function DataSphere({ mouseX, mouseY }: DataSphereProps) {
  const groupRef = useRef<THREE.Group>(null);
  const innerRef = useRef<THREE.Mesh>(null);
  const outerRef = useRef<THREE.Mesh>(null);
  const wireRef = useRef<THREE.LineSegments>(null);

  const outerGeo = useMemo(() => new THREE.SphereGeometry(1.15, 32, 32), []);
  const innerGeo = useMemo(() => new THREE.IcosahedronGeometry(0.6, 1), []);
  const wireGeo = useMemo(() => {
    const geo = new THREE.IcosahedronGeometry(1.0, 1);
    return new THREE.WireframeGeometry(geo);
  }, []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const s = scrollData.progress;
    const v = scrollData.velocity;
    const scrollAngle = s * Math.PI * 2;
    const velFactor = 1 + Math.abs(v) * 0.15;

    if (groupRef.current) {
      groupRef.current.position.x =
        Math.sin(scrollAngle * 0.5) * 0.3 + mouseX * 0.15;
      groupRef.current.position.y =
        -s * 0.8 + mouseY * 0.1;
      groupRef.current.position.z =
        -s * 1.2;

      const scale = Math.max(0.4, 1 - s * 0.35);
      groupRef.current.scale.setScalar(scale);
    }

    if (innerRef.current) {
      innerRef.current.rotation.x = t * 0.12 * velFactor + scrollAngle * 0.3;
      innerRef.current.rotation.y = t * 0.08 * velFactor + mouseX * 0.2;
    }

    if (outerRef.current) {
      outerRef.current.rotation.y = t * 0.04 + scrollAngle * 0.15;
    }

    if (wireRef.current) {
      wireRef.current.rotation.x = t * 0.06;
      wireRef.current.rotation.z = t * 0.03 + mouseY * 0.1;
    }
  });

  return (
    <group ref={groupRef}>
      <mesh ref={outerRef} geometry={outerGeo}>
        <meshPhysicalMaterial
          color="#24364d"
          transparent
          opacity={0.12}
          roughness={0.05}
          metalness={0.1}
          transmission={0.6}
          thickness={0.5}
          clearcoat={1}
          clearcoatRoughness={0.1}
          ior={1.5}
          side={THREE.DoubleSide}
        />
      </mesh>

      <lineSegments ref={wireRef} geometry={wireGeo}>
        <lineBasicMaterial color="#8a6a3f" transparent opacity={0.15} />
      </lineSegments>

      <mesh ref={innerRef} geometry={innerGeo}>
        <meshStandardMaterial
          color="#24364d"
          roughness={0.3}
          metalness={0.6}
          transparent
          opacity={0.7}
        />
      </mesh>

      <mesh>
        <sphereGeometry args={[0.08, 16, 16]} />
        <meshBasicMaterial color="#8a6a3f" transparent opacity={0.8} />
      </mesh>
    </group>
  );
}

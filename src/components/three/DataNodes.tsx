import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { scrollData } from "./scroll-data";

const NODE_COUNT = 12;

/**
 * Small floating data nodes connected by thin lines.
 * Represent business metrics, financial indicators, research data points.
 */
export function DataNodes({
  mouse,
}: {
  mouse: React.RefObject<{ x: number; y: number; sx: number; sy: number }>;
}) {
  const groupRef = useRef<THREE.Group>(null!);
  const nodesRef = useRef<THREE.Mesh[]>([]);
  const linesRef = useRef<THREE.LineSegments>(null!);

  const nodeData = useMemo(() => {
    const arr: { x: number; y: number; z: number; speed: number }[] = [];
    for (let i = 0; i < NODE_COUNT; i++) {
      const angle = (i / NODE_COUNT) * Math.PI * 2;
      const r = 1.8 + Math.sin(i * 2.3) * 0.6;
      arr.push({
        x: Math.cos(angle) * r,
        y: (Math.sin(i * 1.7) * 0.8),
        z: Math.sin(angle) * r,
        speed: 0.5 + (i % 3) * 0.3,
      });
    }
    return arr;
  }, []);

  const lineMat = useMemo(
    () =>
      new THREE.LineBasicMaterial({
        color: new THREE.Color("#b08d57"),
        transparent: true,
        opacity: 0.1,
      }),
    [],
  );

  const nodeMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: new THREE.Color("#8a8a9a"),
        transparent: true,
        opacity: 0.45,
      }),
    [],
  );

  // Build line geometry positions for connecting nearby nodes
  const linePositions = useMemo(() => {
    const positions: number[] = [];
    for (let i = 0; i < NODE_COUNT; i++) {
      for (let j = i + 1; j < NODE_COUNT; j++) {
        const a = nodeData[i];
        const b = nodeData[j];
        const dist = Math.sqrt(
          (a.x - b.x) ** 2 + (a.y - b.y) ** 2 + (a.z - b.z) ** 2,
        );
        if (dist < 2.5) {
          positions.push(a.x, a.y, a.z, b.x, b.y, b.z);
        }
      }
    }
    return new Float32Array(positions);
  }, [nodeData]);

  useFrame(() => {
    if (!groupRef.current) return;
    const p = scrollData.progress;
    const sv = scrollData.smoothVelocity;
    const mx = mouse.current.sx;
    const my = mouse.current.sy;

    // Overall group scale
    const s = THREE.MathUtils.lerp(1, 0.25, p);
    groupRef.current.scale.setScalar(s);
    groupRef.current.position.y = -p * 1.2;
    groupRef.current.position.x = Math.sin(p * Math.PI) * 0.5 + mx * 0.15;

    // Update individual node positions
    for (let i = 0; i < NODE_COUNT; i++) {
      const node = nodesRef.current[i];
      if (!node) continue;
      const nd = nodeData[i];
      const drift = Math.sin(p * Math.PI * 2 * nd.speed + i * 0.8) * 0.3;
      node.position.set(
        nd.x + mx * 0.2 + Math.sin(p * 2 + i) * 0.15,
        nd.y + drift + sv * 0.8,
        nd.z + Math.cos(p * 1.5 + i * 0.5) * 0.2,
      );
    }

    // Fade out near end
    nodeMat.opacity = THREE.MathUtils.lerp(0.45, 0, Math.max(0, (p - 0.7) / 0.3));
    lineMat.opacity = THREE.MathUtils.lerp(0.1, 0, Math.max(0, (p - 0.7) / 0.3));
  });

  return (
    <group ref={groupRef}>
      {nodeData.map((nd, i) => (
        <mesh
          key={i}
          ref={(el) => { if (el) nodesRef.current[i] = el; }}
          position={[nd.x, nd.y, nd.z]}
          material={nodeMat}
        >
          <sphereGeometry args={[0.04, 8, 8]} />
        </mesh>
      ))}
      <lineSegments ref={linesRef} material={lineMat}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[linePositions, 3]}
          />
        </bufferGeometry>
      </lineSegments>
    </group>
  );
}

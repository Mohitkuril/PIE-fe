import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

/**
 * 3D animated hero background.
 *
 * - Distorted icosahedron core driven by a custom GLSL-lite shader-free
 *   approach using per-vertex sinusoidal noise updated on every frame.
 * - A rotating ring of "candidate nodes" orbiting the core, each connected
 *   to the core by a translucent line — visualising PIE Hire's six
 *   intelligence dimensions.
 * - Floating particles in the background for depth.
 *
 * Theme-aware: colors are read from CSS variables at mount.
 */

function readCssVar(name: string, fallback: string): string {
  if (typeof window === "undefined") return fallback;
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return value ? `hsl(${value})` : fallback;
}

function Core() {
  const meshRef = useRef<THREE.Mesh>(null!);
  const basePositions = useRef<Float32Array | null>(null);

  const geometry = useMemo(() => new THREE.IcosahedronGeometry(1.35, 6), []);

  useEffect(() => {
    const pos = geometry.attributes.position.array as Float32Array;
    basePositions.current = new Float32Array(pos);
    return () => geometry.dispose();
  }, [geometry]);

  useFrame(({ clock }) => {
    if (!meshRef.current || !basePositions.current) return;
    const t = clock.getElapsedTime();
    const pos = geometry.attributes.position.array as Float32Array;
    const base = basePositions.current;
    for (let i = 0; i < pos.length; i += 3) {
      const x = base[i];
      const y = base[i + 1];
      const z = base[i + 2];
      const n =
        Math.sin(x * 2.1 + t * 0.9) * 0.05 +
        Math.sin(y * 2.7 + t * 1.1) * 0.05 +
        Math.sin(z * 1.8 + t * 0.7) * 0.05;
      const len = Math.sqrt(x * x + y * y + z * z) || 1;
      const scale = 1 + n;
      pos[i] = (x / len) * 1.35 * scale;
      pos[i + 1] = (y / len) * 1.35 * scale;
      pos[i + 2] = (z / len) * 1.35 * scale;
    }
    geometry.attributes.position.needsUpdate = true;
    geometry.computeVertexNormals();
    meshRef.current.rotation.y = t * 0.18;
    meshRef.current.rotation.x = Math.sin(t * 0.3) * 0.18;
  });

  return (
    <group>
      {/* Wireframe outer shell */}
      <mesh geometry={geometry}>
        <meshBasicMaterial
          color="#60a5fa"
          wireframe
          transparent
          opacity={0.35}
        />
      </mesh>
      {/* Solid inner shell */}
      <mesh ref={meshRef} geometry={geometry}>
        <meshStandardMaterial
          color="#1e293b"
          metalness={0.6}
          roughness={0.25}
          emissive="#2563eb"
          emissiveIntensity={0.25}
          flatShading
        />
      </mesh>
    </group>
  );
}

function OrbitNodes() {
  const groupRef = useRef<THREE.Group>(null!);
  const nodes = useMemo(
    () => [
      { color: "#60a5fa", angle: 0,           radius: 2.6, speed: 0.32 },
      { color: "#22c55e", angle: Math.PI/3,   radius: 2.9, speed: 0.28 },
      { color: "#f59e0b", angle: 2*Math.PI/3, radius: 2.7, speed: 0.30 },
      { color: "#a855f7", angle: Math.PI,     radius: 3.0, speed: 0.26 },
      { color: "#ec4899", angle: 4*Math.PI/3, radius: 2.65, speed: 0.34 },
      { color: "#14b8a6", angle: 5*Math.PI/3, radius: 2.85, speed: 0.29 },
    ],
    [],
  );

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime();
    groupRef.current.children.forEach((child, i) => {
      const n = nodes[i];
      const a = n.angle + t * n.speed;
      const x = Math.cos(a) * n.radius;
      const z = Math.sin(a) * n.radius;
      const y = Math.sin(t * 0.7 + i) * 0.35;
      child.position.set(x, y, z);
    });
    groupRef.current.rotation.x = Math.sin(t * 0.15) * 0.25;
    groupRef.current.rotation.z = Math.cos(t * 0.12) * 0.15;
  });

  return (
    <group ref={groupRef}>
      {nodes.map((n, i) => (
        <mesh key={i}>
          <sphereGeometry args={[0.11, 24, 24]} />
          <meshStandardMaterial
            color={n.color}
            emissive={n.color}
            emissiveIntensity={1.2}
            roughness={0.3}
          />
        </mesh>
      ))}
    </group>
  );
}

function Particles({ count = 220 }: { count?: number }) {
  const ref = useRef<THREE.Points>(null!);
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 4 + Math.random() * 6;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      arr[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      arr[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      arr[i * 3 + 2] = r * Math.cos(phi);
    }
    return arr;
  }, [count]);

  useFrame(({ clock }) => {
    if (ref.current) ref.current.rotation.y = clock.getElapsedTime() * 0.04;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.035}
        color="#94a3b8"
        transparent
        opacity={0.7}
        sizeAttenuation
      />
    </points>
  );
}

export default function HeroBackground3D() {
  return (
    <div className="absolute inset-0 -z-10">
      <Canvas
        camera={{ position: [0, 0.6, 6], fov: 50 }}
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={0.55} />
        <directionalLight position={[3, 4, 5]} intensity={1.1} />
        <pointLight position={[-4, -2, -2]} intensity={0.6} color="#60a5fa" />
        <Core />
        <OrbitNodes />
        <Particles />
      </Canvas>
      {/* Soft vignette + theme-tinted overlay */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[hsl(var(--background))]" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_30%,hsl(var(--background))_85%)]" />
    </div>
  );
}

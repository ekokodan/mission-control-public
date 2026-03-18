/**
 * OrbVisualization.tsx
 *
 * 3D animated orb for Mission Control's Classroom.
 * Themed to MC palette: #E8440A accent, #0a0a0a dark bg, warm metallic tones.
 */

import { useRef, useMemo } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Environment } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbState } from './types';

// ---------------------------------------------------------------------------
// State → Color map (MC palette)
// ---------------------------------------------------------------------------

const STATE_COLORS: Record<OrbState, THREE.Color> = {
  idle:       new THREE.Color('#E8440A'),   // MC accent — warm ember
  connecting: new THREE.Color('#f6ad55'),   // orange (tailwind orange)
  listening:  new THREE.Color('#E8440A'),   // MC accent — active listening
  processing: new THREE.Color('#ff6b35'),   // warm accent blend
  speaking:   new THREE.Color('#48bb78'),   // green — confirmed speaking
  error:      new THREE.Color('#f56565'),   // red
};

// ---------------------------------------------------------------------------
// OrbMesh — the animated icosahedron
// ---------------------------------------------------------------------------

interface OrbMeshProps {
  state: OrbState;
  inputLevel: number;
  outputLevel: number;
}

function OrbMesh({ state, inputLevel, outputLevel }: OrbMeshProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const matRef  = useRef<THREE.MeshStandardMaterial>(null);

  const geometry = useMemo(() => new THREE.IcosahedronGeometry(1, 32), []);

  const originalPositions = useMemo(() => {
    const arr = geometry.getAttribute('position').array as Float32Array;
    return new Float32Array(arr);
  }, [geometry]);

  const currentColor = useRef(new THREE.Color(STATE_COLORS.idle));
  const scaleTarget = useRef(new THREE.Vector3(1, 1, 1));

  useFrame((_, delta) => {
    if (!meshRef.current || !matRef.current) return;

    const time = performance.now() / 1000;

    // Color transition
    currentColor.current.lerp(STATE_COLORS[state], delta * 3);
    matRef.current.color.copy(currentColor.current);

    // Emissive glow based on state
    const emissiveIntensity = state === 'speaking' ? 0.3 : state === 'listening' ? 0.2 : 0.08;
    matRef.current.emissive.copy(currentColor.current);
    matRef.current.emissiveIntensity = THREE.MathUtils.lerp(
      matRef.current.emissiveIntensity,
      emissiveIntensity,
      delta * 3
    );

    // Scale pulse from audio
    const targetS = 1 + inputLevel * 0.15 + outputLevel * 0.2;
    scaleTarget.current.set(targetS, targetS, targetS);
    meshRef.current.scale.lerp(scaleTarget.current, delta * 5);

    // Gentle auto-rotation
    meshRef.current.rotation.y += delta * 0.2;
    meshRef.current.rotation.x += delta * 0.1 * (inputLevel + 0.1);

    // Per-vertex deformation
    const positions = geometry.getAttribute('position');
    const posArr = positions.array as Float32Array;

    for (let i = 0; i < posArr.length; i += 3) {
      const ox = originalPositions[i];
      const oy = originalPositions[i + 1];
      const oz = originalPositions[i + 2];

      const inputWave  = inputLevel  * 0.08 * Math.sin(ox * 3 + time * 2)   * Math.cos(oy * 2 + time * 1.5);
      const outputWave = outputLevel * 0.12 * Math.sin(oy * 4 + time * 1.8) * Math.cos(oz * 3 + time * 2.2);
      const noise      = 0.02 * Math.sin(ox * 5 + oy * 5 + oz * 5 + time * 0.5);

      const displacement = inputWave + outputWave + noise;
      const len = Math.sqrt(ox * ox + oy * oy + oz * oz);

      if (len > 0) {
        posArr[i]     = ox + (ox / len) * displacement;
        posArr[i + 1] = oy + (oy / len) * displacement;
        posArr[i + 2] = oz + (oz / len) * displacement;
      }
    }

    positions.needsUpdate = true;
    geometry.computeVertexNormals();
  });

  return (
    <mesh ref={meshRef} geometry={geometry}>
      <meshStandardMaterial
        ref={matRef}
        color={currentColor.current}
        emissive={currentColor.current}
        emissiveIntensity={0.08}
        metalness={0.85}
        roughness={0.15}
        envMapIntensity={1.8}
      />
    </mesh>
  );
}

// ---------------------------------------------------------------------------
// Background
// ---------------------------------------------------------------------------

function Background() {
  const { viewport } = useThree();
  return (
    <mesh position={[0, 0, -5]} scale={[viewport.width * 2, viewport.height * 2, 1]}>
      <planeGeometry args={[1, 1]} />
      <meshBasicMaterial color="#0a0a0a" />
    </mesh>
  );
}

// ---------------------------------------------------------------------------
// Scene
// ---------------------------------------------------------------------------

function Scene({ state, inputLevel, outputLevel }: OrbMeshProps) {
  return (
    <>
      <Background />

      <ambientLight intensity={0.15} />
      <pointLight position={[10, 10, 10]}  intensity={1}   color="#ffffff" />
      <pointLight position={[-10, -5, 5]}  intensity={0.4} color="#E8440A" />
      <pointLight position={[0, -10, -5]}  intensity={0.25} color="#ff6b35" />

      <Environment preset="night" />

      <OrbMesh state={state} inputLevel={inputLevel} outputLevel={outputLevel} />

      <OrbitControls
        enableZoom={false}
        enablePan={false}
        maxPolarAngle={Math.PI / 1.5}
        minPolarAngle={Math.PI / 3}
        autoRotate
        autoRotateSpeed={0.5}
      />
    </>
  );
}

// ---------------------------------------------------------------------------
// Status text
// ---------------------------------------------------------------------------

const STATUS_LABELS: Record<OrbState, string> = {
  idle:       'Ready to help',
  connecting: 'Connecting...',
  listening:  'Listening...',
  processing: 'Thinking...',
  speaking:   'Speaking...',
  error:      'Something went wrong',
};

function StatusText({ state }: { state: OrbState }) {
  return (
    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-center pointer-events-none">
      <span
        className={[
          'px-4 py-2 rounded-full text-[11px] font-learn-mono tracking-[0.1em] uppercase',
          'backdrop-blur-md transition-colors duration-300',
          state === 'error'
            ? 'bg-red/10 text-red border border-red/20'
            : 'bg-white/[0.05] text-white/50 border border-white/[0.06]',
        ].join(' ')}
      >
        {STATUS_LABELS[state]}
      </span>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Public component
// ---------------------------------------------------------------------------

export interface OrbVisualizationProps {
  state: OrbState;
  inputLevel: number;
  outputLevel: number;
  className?: string;
}

function OrbVisualization({ state, inputLevel, outputLevel, className = '' }: OrbVisualizationProps) {
  return (
    <div className={`relative w-full h-full min-h-[200px] ${className}`}>
      <Canvas
        camera={{ position: [0, 0, 3], fov: 60 }}
        gl={{ antialias: true, alpha: true }}
        dpr={[1, 2]}
      >
        <Scene state={state} inputLevel={inputLevel} outputLevel={outputLevel} />
      </Canvas>

      <StatusText state={state} />
    </div>
  );
}

export default OrbVisualization;

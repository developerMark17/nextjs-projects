'use client';

import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Billboard, OrbitControls, useTexture } from '@react-three/drei';
import * as THREE from 'three';

// Icons that already exist on the site (same files the skills grid uses).
const ICONS = [
  ['HTML', '/asset/tech/html.png'],
  ['CSS', '/asset/tech/css.png'],
  ['JavaScript', '/asset/tech/javascript.png'],
  ['TypeScript', '/asset/tech/typescript.png'],
  ['Python', '/images/api-programming.png'],
  ['React', '/asset/tech/react.png'],
  ['Angular', '/images/angular.png'],
  ['Tailwind', '/asset/tech/tailwind.png'],
  ['Redux', '/asset/tech/redux.png'],
  ['Material UI', '/asset/tech/material.svg'],
  ['Node.js', '/asset/tech/nodejs.png'],
  ['Express', '/asset/tech/expresss.webp'],
  ['MongoDB', '/asset/tech/mongodb.png'],
  ['Socket.io', '/asset/tech/socket.png'],
  ['Framer', '/asset/tech/framer.png'],
  ['Git', '/asset/tech/git.png'],
  ['GitHub', '/asset/tech/github-2.png'],
  ['VS Code', '/asset/tech/vscode.png'],
];

function fibonacciSphere(n, radius) {
  const pts = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i += 1) {
    const y = 1 - (i / (n - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const t = golden * i;
    pts.push(new THREE.Vector3(Math.cos(t) * r * radius, y * radius, Math.sin(t) * r * radius));
  }
  return pts;
}

function Icon({ name, url, position, onHover }) {
  const tex = useTexture(url);
  const mesh = useRef();
  const [hot, setHot] = useState(false);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;

  useFrame((_, dt) => {
    const target = hot ? 1.45 : 1;
    mesh.current.scale.x += (target - mesh.current.scale.x) * Math.min(1, dt * 8);
    mesh.current.scale.y = mesh.current.scale.x;
  });

  return (
    <Billboard position={position}>
      <mesh
        ref={mesh}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHot(true);
          onHover(name);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHot(false);
          onHover(null);
          document.body.style.cursor = '';
        }}
      >
        <circleGeometry args={[0.78, 40]} />
        <meshBasicMaterial color="#0f172a" depthWrite={false} />
      </mesh>
      <mesh position={[0, 0, 0.01]} scale={0.95} renderOrder={2}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial map={tex} transparent alphaTest={0.05} depthWrite={false} />
      </mesh>
      <mesh position={[0, 0, -0.01]}>
        <ringGeometry args={[0.78, 0.83, 40]} />
        <meshBasicMaterial color={hot ? '#22d3ee' : '#334155'} depthWrite={false} />
      </mesh>
    </Billboard>
  );
}

function Globe({ onHover }) {
  const points = useMemo(() => fibonacciSphere(ICONS.length, 4.2), []);
  return (
    <group>
      {ICONS.map(([name, url], i) => (
        <Icon key={name} name={name} url={url} position={points[i]} onHover={onHover} />
      ))}
    </group>
  );
}

export default function SkillsOrbit() {
  const [enabled, setEnabled] = useState(false);
  const [hovered, setHovered] = useState(null);

  useEffect(() => {
    const wide = window.matchMedia('(min-width: 900px)').matches;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let gl = false;
    try {
      gl = !!document.createElement('canvas').getContext('webgl2');
    } catch (e) {
      gl = false;
    }
    setEnabled(wide && !calm && gl);
  }, []);

  if (!enabled) return null;

  return (
    <div className="skills-orbit surface-panel">
      <Canvas dpr={[1, 1.75]} camera={{ position: [0, 0, 16], fov: 36 }}>
        <Suspense fallback={null}>
          <Globe onHover={setHovered} />
        </Suspense>
        <OrbitControls enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={1.1} rotateSpeed={0.6} />
      </Canvas>
      <div className="skills-orbit-label">{hovered || 'Drag to spin'}</div>
    </div>
  );
}

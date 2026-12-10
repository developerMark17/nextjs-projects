'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

// Section id -> accent colour the route and pins glow in while that section is on screen.
const SECTION_COLORS = {
  home: '#22d3ee',
  about: '#22d3ee',
  experience: '#a3e635',
  skills: '#f472b6',
  project: '#f59e0b',
  contact: '#34d399',
};
const SECTION_ORDER = ['home', 'about', 'experience', 'skills', 'project', 'contact'];

function rng(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

// A closed loop of road the truck drives along (looks like a city ring road).
function makeRoute() {
  const pts = [
    [-26, 0, -18], [-8, 0, -24], [14, 0, -20], [28, 0, -4], [22, 0, 14],
    [4, 0, 22], [-16, 0, 18], [-28, 0, 2],
  ].map(([x, y, z]) => new THREE.Vector3(x, y, z));
  return new THREE.CatmullRomCurve3(pts, true, 'catmullrom', 0.35);
}

function Buildings({ route }) {
  const ref = useRef();
  const data = useMemo(() => {
    const r = rng(42);
    const items = [];
    const samples = route.getSpacedPoints(160);
    for (let gx = -48; gx <= 48; gx += 6) {
      for (let gz = -40; gz <= 40; gz += 6) {
        const x = gx + (r() - 0.5) * 2;
        const z = gz + (r() - 0.5) * 2;
        let near = Infinity;
        for (const p of samples) near = Math.min(near, Math.hypot(p.x - x, p.z - z));
        if (near < 4.2) continue; // keep the road clear
        const h = 1.5 + r() * r() * 11;
        items.push({ x, z, h, w: 2 + r() * 2.2, d: 2 + r() * 2.2 });
      }
    }
    return items;
  }, [route]);

  useEffect(() => {
    const m = new THREE.Object3D();
    const c = new THREE.Color();
    data.forEach((b, i) => {
      m.position.set(b.x, b.h / 2, b.z);
      m.scale.set(b.w, b.h, b.d);
      m.updateMatrix();
      ref.current.setMatrixAt(i, m.matrix);
      c.setHSL(0.58 + (i % 5) * 0.01, 0.35, 0.1 + (b.h / 14) * 0.1);
      ref.current.setColorAt(i, c);
    });
    ref.current.instanceMatrix.needsUpdate = true;
    if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true;
  }, [data]);

  return (
    <instancedMesh ref={ref} args={[null, null, data.length]}>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial roughness={0.85} metalness={0.1} />
    </instancedMesh>
  );
}

function Rig({ route, scrollRef, colorRef }) {
  const truck = useRef();
  const camTarget = useRef(new THREE.Vector3());
  const routeMat = useRef();
  const pinMats = useRef([]);
  const color = useMemo(() => new THREE.Color('#22d3ee'), []);
  const tube = useMemo(() => new THREE.TubeGeometry(route, 240, 0.22, 6, true), [route]);
  const pins = useMemo(
    () => SECTION_ORDER.map((_, i) => route.getPointAt(i / SECTION_ORDER.length)),
    [route]
  );
  const smooth = useRef(0);

  useFrame((state, dt) => {
    // Smooth the page scroll so the camera glides instead of jumping.
    smooth.current += (scrollRef.current - smooth.current) * Math.min(1, dt * 3);
    const p = smooth.current;

    const here = route.getPointAt(p % 1);
    const ahead = route.getPointAt((p + 0.01) % 1);
    truck.current.position.copy(here).setY(0.5);
    truck.current.lookAt(ahead.x, 0.5, ahead.z);

    // Camera orbits high above the truck, slowly turning as you scroll.
    const ang = p * Math.PI * 2 * 1.5 + 0.6;
    const r = 30;
    camTarget.current.set(here.x + Math.cos(ang) * r, 20 + Math.sin(p * 9) * 1.5, here.z + Math.sin(ang) * r);
    state.camera.position.lerp(camTarget.current, Math.min(1, dt * 2));
    state.camera.lookAt(here.x, 1, here.z);

    // Re-tint the route and pins to the current section's accent colour.
    color.lerp(new THREE.Color(colorRef.current), Math.min(1, dt * 3));
    if (routeMat.current) routeMat.current.color.copy(color);
    pinMats.current.forEach((m) => m && m.color.copy(color));
  });

  return (
    <>
      <mesh geometry={tube} position={[0, 0.05, 0]}>
        <meshBasicMaterial ref={routeMat} color="#22d3ee" transparent opacity={0.75} />
      </mesh>

      {pins.map((p, i) => (
        <mesh key={i} position={[p.x, 3, p.z]}>
          <coneGeometry args={[0.8, 2.4, 4]} />
          <meshBasicMaterial ref={(el) => (pinMats.current[i] = el)} color="#22d3ee" />
        </mesh>
      ))}

      <group ref={truck}>
        <mesh position={[0, 0.5, 0]}>
          <boxGeometry args={[1.5, 1.2, 3.4]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.4, 2.1]}>
          <boxGeometry args={[1.5, 0.9, 1.0]} />
          <meshStandardMaterial color="#f59e0b" roughness={0.4} />
        </mesh>
        <pointLight position={[0, 3, 0]} intensity={40} distance={22} color="#ffffff" />
      </group>
    </>
  );
}

function Scene({ scrollRef, colorRef }) {
  const route = useMemo(makeRoute, []);
  return (
    <>
      <color attach="background" args={['#050505']} />
      <fog attach="fog" args={['#050505', 28, 85]} />
      <ambientLight intensity={0.55} />
      <directionalLight position={[20, 30, 10]} intensity={1.1} />
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[220, 220]} />
        <meshStandardMaterial color="#0a0d12" roughness={1} />
      </mesh>
      <gridHelper args={[220, 110, '#164e63', '#0f2a35']} position={[0, 0.02, 0]} />
      <Buildings route={route} />
      <Rig route={route} scrollRef={scrollRef} colorRef={colorRef} />
    </>
  );
}

export default function FleetCityScene() {
  const scrollRef = useRef(0);
  const colorRef = useRef(SECTION_COLORS.home);
  const [enabled, setEnabled] = useState(false);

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

  useEffect(() => {
    if (!enabled) return undefined;
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      scrollRef.current = max > 0 ? window.scrollY / max : 0;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting && SECTION_COLORS[e.target.id]) colorRef.current = SECTION_COLORS[e.target.id];
        });
      },
      { rootMargin: '-45% 0px -45% 0px' }
    );
    SECTION_ORDER.forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });

    return () => {
      window.removeEventListener('scroll', onScroll);
      io.disconnect();
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div className="fleet-city-bg" aria-hidden="true">
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 16, 30], fov: 50, near: 0.5, far: 200 }}
        gl={{ antialias: false, powerPreference: 'high-performance' }}
      >
        <Scene scrollRef={scrollRef} colorRef={colorRef} />
      </Canvas>
    </div>
  );
}

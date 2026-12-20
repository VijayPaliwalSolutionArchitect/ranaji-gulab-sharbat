"use client";

import React, { Component, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { RotateCcw, RotateCw, Info, X } from "lucide-react";
import { BottleFallback } from "@/components/BottleFallback";

interface HotspotItem {
  id: string;
  label: string;
  detail: string;
  top: string;
  left: string;
}

const HOTSPOTS: HotspotItem[] = [
  {
    id: "cap",
    label: "Antique Gold Cap & Seal",
    detail: "Tamper-evident collar seal verified prior to batch release.",
    top: "14%",
    left: "56%",
  },
  {
    id: "liquid",
    label: "Chaitri Rose Concentrate",
    detail: "Luminous rose-red sharbat from Nathdwara (contains added sugar).",
    top: "42%",
    left: "34%",
  },
  {
    id: "label",
    label: "Multi-Market Label Engine",
    detail: "Renders FSSAI (IN), FDA (US), EU 14-allergen, GCC EN/AR, SG Nutri-Grade & MX NOM-051 seals.",
    top: "58%",
    left: "60%",
  },
  {
    id: "base",
    label: "Opaque / GS1 Digital Link QR",
    detail: "Scan on /trace or /transparency for full EPCIS-lite batch journey.",
    top: "78%",
    left: "41%",
  },
];

class WebGLErrorBoundary extends Component<{ children: React.ReactNode }, { hasError: boolean }> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return <BottleFallback variant="gulab" size="lg" />;
    return this.props.children;
  }
}

/** High-resolution rose-red parchment label with botanical rose & green leaves */
function createLabelTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 680;
  const ctx = canvas.getContext("2d");
  if (!ctx) return new THREE.CanvasTexture(canvas);

  const bg = ctx.createLinearGradient(0, 0, 1024, 680);
  bg.addColorStop(0, "#fffaf9");
  bg.addColorStop(0.55, "#fbecef");
  bg.addColorStop(1, "#f2d8de");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 680);

  // Antique gold & rose double border
  ctx.strokeStyle = "#c49347";
  ctx.lineWidth = 10;
  ctx.strokeRect(30, 30, 964, 620);
  ctx.strokeStyle = "#d95b7a";
  ctx.lineWidth = 3;
  ctx.strokeRect(54, 54, 916, 572);

  // Origin eyebrow
  ctx.fillStyle = "#9d2147";
  ctx.font = "600 27px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("NATHDWARA  ·  MEWAR", 512, 144);

  // Botanical green leaves behind rose crest
  ctx.save();
  ctx.translate(512, 232);
  ctx.fillStyle = "#36724e";
  ctx.beginPath();
  ctx.ellipse(-48, 12, 34, 15, -0.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#4b8c64";
  ctx.beginPath();
  ctx.ellipse(48, 12, 34, 15, 0.45, 0, Math.PI * 2);
  ctx.fill();

  // Multi-layered Chaitri Gulab Rose emblem
  for (let i = 0; i < 8; i++) {
    ctx.rotate((Math.PI * 2) / 8);
    ctx.fillStyle = i % 2 === 0 ? "#cf325e" : "#f0688c";
    ctx.beginPath();
    ctx.ellipse(0, -24, 18, 25, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "#ff9bb5";
  ctx.beginPath();
  ctx.arc(0, 0, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#e8be6b";
  ctx.beginPath();
  ctx.arc(0, 0, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Brand name in vibrant Chaitri Rose Red
  ctx.fillStyle = "#9a1d43";
  ctx.font = "400 112px Georgia, serif";
  ctx.fillText("RANAJI", 512, 378);

  ctx.strokeStyle = "#c49347";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(270, 416);
  ctx.lineTo(754, 416);
  ctx.stroke();

  ctx.fillStyle = "#b82952";
  ctx.font = "600 42px Georgia, serif";
  ctx.fillText("CHAITRI GULAB", 512, 480);

  ctx.fillStyle = "#6c4852";
  ctx.font = "400 24px Georgia, serif";
  ctx.fillText("ROSE SHARBAT CONCENTRATE  ·  500 ML", 512, 534);

  ctx.fillStyle = "#8a5a66";
  ctx.font = "400 19px Georgia, serif";
  ctx.fillText("GLOBAL EDITION · SMALL-BATCH MEWAR", 512, 588);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/** Custom cupped curved 3D rose petal geometry */
function createCuppedPetalGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(0.18, 12, 10, 0, Math.PI * 0.9, 0, Math.PI * 0.85);
  geo.scale(1.15, 1.35, 0.24);
  geo.center();
  return geo;
}

/** Custom pointed botanical rose leaf geometry */
function createRoseLeafGeometry(): THREE.ShapeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(0.24, 0.14, 0.26, 0.42, 0, 0.62);
  shape.bezierCurveTo(-0.26, 0.42, -0.24, 0.14, 0, 0);
  const geo = new THREE.ShapeGeometry(shape, 14);
  return geo;
}

/** Multi-layered blooming 3D Chaitri Gulab Rose Flower */
function RoseBloom3D({
  position,
  rotation,
  scale = 1,
}: {
  position: [number, number, number];
  rotation: [number, number, number];
  scale?: number;
}) {
  const petalGeo = useMemo(() => createCuppedPetalGeometry(), []);
  useEffect(() => () => petalGeo.dispose(), [petalGeo]);

  const layers = [
    { count: 7, radius: 0.24, tilt: 0.95, y: 0.0, s: 1.15, color: "#be244f" },
    { count: 6, radius: 0.16, tilt: 0.62, y: 0.06, s: 0.92, color: "#e64a76" },
    { count: 5, radius: 0.08, tilt: 0.34, y: 0.1, s: 0.68, color: "#ff8fab" },
  ];

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {layers.map((layer, li) =>
        Array.from({ length: layer.count }).map((_, i) => {
          const angle = (i / layer.count) * Math.PI * 2 + li * 0.45;
          return (
            <mesh
              key={`${li}-${i}`}
              geometry={petalGeo}
              position={[Math.cos(angle) * layer.radius, layer.y, Math.sin(angle) * layer.radius]}
              rotation={[-layer.tilt, -angle + Math.PI / 2, 0.18]}
              scale={layer.s}
            >
              <meshStandardMaterial
                color={layer.color}
                roughness={0.42}
                metalness={0.04}
                side={THREE.DoubleSide}
                emissive={layer.color}
                emissiveIntensity={0.12}
              />
            </mesh>
          );
        })
      )}
      <mesh position={[0, 0.1, 0]}>
        <sphereGeometry args={[0.055, 12, 10]} />
        <meshStandardMaterial color="#e8be66" roughness={0.35} metalness={0.35} />
      </mesh>
    </group>
  );
}

/** 3D Flying Rose Petals, Blooming Roses & Sculpted Botanical Green Leaves */
function FlyingRosesAndLeaves({ reducedMotion }: { reducedMotion: boolean }) {
  const petalGroupRef = useRef<THREE.Group>(null);
  const bloomGroupRef = useRef<THREE.Group>(null);

  const petalGeo = useMemo(() => createCuppedPetalGeometry(), []);
  const leafGeo = useMemo(() => createRoseLeafGeometry(), []);

  useEffect(() => {
    return () => {
      petalGeo.dispose();
      leafGeo.dispose();
    };
  }, [petalGeo, leafGeo]);

  // 18 gracefully spiraling 3D flying rose petals
  const flyingPetals = useMemo(
    () =>
      Array.from({ length: 18 }).map((_, i) => {
        const angle = (i / 18) * Math.PI * 2;
        const radius = 1.15 + (i % 3) * 0.42;
        const y = -1.35 + ((i * 0.37) % 3.1);
        const colors = ["#d83360", "#f06288", "#ff9ab3", "#c4234e", "#ff7c9d"];
        return {
          basePos: [Math.cos(angle) * radius, y, Math.sin(angle) * radius] as [number, number, number],
          rot: [i * 0.7, angle, i * 0.4] as [number, number, number],
          speed: 0.35 + (i % 5) * 0.11,
          phase: i * 1.15,
          scale: 0.65 + (i % 3) * 0.24,
          color: colors[i % colors.length],
        };
      }),
    []
  );

  // Botanical green rose leaves around blooms & spiraling mid-air
  const leaves = useMemo(
    () => [
      { pos: [-1.15, -1.65, 0.35] as [number, number, number], rot: [-1.15, 0.3, 0.85] as [number, number, number], s: 1.05, c: "#2f6745" },
      { pos: [-0.82, -1.7, 0.62] as [number, number, number], rot: [-1.2, 0.8, 1.4] as [number, number, number], s: 0.85, c: "#43855c" },
      { pos: [1.18, -1.62, 0.28] as [number, number, number], rot: [-1.1, -0.4, -0.95] as [number, number, number], s: 1.1, c: "#2b5e40" },
      { pos: [0.95, -1.68, 0.65] as [number, number, number], rot: [-1.25, -0.7, -1.5] as [number, number, number], s: 0.82, c: "#4c9268" },
      { pos: [-1.52, 0.92, -0.25] as [number, number, number], rot: [0.4, 0.6, 0.95] as [number, number, number], s: 0.92, c: "#3a7852" },
      { pos: [1.62, 0.55, 0.18] as [number, number, number], rot: [-0.35, -0.7, -1.1] as [number, number, number], s: 0.95, c: "#4a8e64" },
      { pos: [0.95, 1.55, -0.55] as [number, number, number], rot: [0.55, -0.3, 0.7] as [number, number, number], s: 0.78, c: "#2e6443" },
      { pos: [-1.35, -0.45, 0.72] as [number, number, number], rot: [0.25, 0.5, 1.3] as [number, number, number], s: 0.74, c: "#549b70" },
    ],
    []
  );

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.getElapsedTime();

    if (petalGroupRef.current) {
      petalGroupRef.current.rotation.y = t * 0.14;
      petalGroupRef.current.children.forEach((child, idx) => {
        const p = flyingPetals[idx];
        if (!p) return;
        child.position.y = p.basePos[1] + Math.sin(t * p.speed * 2 + p.phase) * 0.28;
        child.rotation.x = p.rot[0] + Math.sin(t * p.speed + p.phase) * 0.55;
        child.rotation.z = p.rot[2] + t * p.speed * 0.45;
      });
    }

    if (bloomGroupRef.current) {
      bloomGroupRef.current.children.forEach((child, idx) => {
        child.position.y += Math.sin(t * 0.8 + idx * 1.9) * 0.0007;
      });
    }
  });

  return (
    <>
      {/* Flying 3D Rose Petals */}
      <group ref={petalGroupRef}>
        {flyingPetals.map((p, idx) => (
          <mesh key={idx} geometry={petalGeo} position={p.basePos} rotation={p.rot} scale={p.scale}>
            <meshStandardMaterial
              color={p.color}
              roughness={0.44}
              metalness={0.03}
              side={THREE.DoubleSide}
              emissive={p.color}
              emissiveIntensity={0.14}
            />
          </mesh>
        ))}
      </group>

      {/* Multi-layered Blooming 3D Chaitri Roses + Floating Botanical Leaves */}
      <group ref={bloomGroupRef}>
        <RoseBloom3D position={[-0.95, -1.52, 0.52]} rotation={[0.55, 0.4, 0.25]} scale={1.15} />
        <RoseBloom3D position={[0.98, -1.48, 0.42]} rotation={[0.5, -0.5, -0.2]} scale={1.0} />
        <RoseBloom3D position={[1.48, 0.88, -0.22]} rotation={[0.35, -0.8, 0.25]} scale={0.78} />

        {leaves.map((l, idx) => (
          <mesh key={idx} geometry={leafGeo} position={l.pos} rotation={l.rot} scale={l.s}>
            <meshStandardMaterial
              color={l.c}
              roughness={0.5}
              metalness={0.06}
              side={THREE.DoubleSide}
            />
          </mesh>
        ))}
      </group>
    </>
  );
}

function ProceduralSharbatBottle({
  reducedMotion,
  targetYaw,
}: {
  reducedMotion: boolean;
  targetYaw: number;
}) {
  const bottleRef = useRef<THREE.Group>(null);
  const labelTexture = useMemo(() => createLabelTexture(), []);

  const glassGeometry = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.0, -1.78),
      new THREE.Vector2(0.58, -1.78),
      new THREE.Vector2(0.72, -1.7),
      new THREE.Vector2(0.76, -1.52),
      new THREE.Vector2(0.76, 0.18),
      new THREE.Vector2(0.73, 0.44),
      new THREE.Vector2(0.54, 0.72),
      new THREE.Vector2(0.32, 0.96),
      new THREE.Vector2(0.27, 1.18),
      new THREE.Vector2(0.27, 1.56),
      new THREE.Vector2(0.31, 1.62),
      new THREE.Vector2(0.27, 1.68),
      new THREE.Vector2(0.21, 1.68),
    ];
    return new THREE.LatheGeometry(pts, 64);
  }, []);

  const liquidGeometry = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.0, -1.62),
      new THREE.Vector2(0.66, -1.62),
      new THREE.Vector2(0.69, -1.48),
      new THREE.Vector2(0.69, 0.16),
      new THREE.Vector2(0.66, 0.38),
      new THREE.Vector2(0.46, 0.65),
      new THREE.Vector2(0.24, 0.88),
      new THREE.Vector2(0.0, 0.88),
    ];
    return new THREE.LatheGeometry(pts, 48);
  }, []);

  useEffect(() => {
    return () => {
      glassGeometry.dispose();
      liquidGeometry.dispose();
      labelTexture.dispose();
    };
  }, [glassGeometry, liquidGeometry, labelTexture]);

  useFrame((state, delta) => {
    if (!bottleRef.current) return;
    if (!reducedMotion) {
      const t = state.clock.getElapsedTime();
      bottleRef.current.position.y = Math.sin(t * 1.1) * 0.055;
      const desiredY = targetYaw + Math.sin(t * 0.45) * 0.15;
      bottleRef.current.rotation.y = THREE.MathUtils.lerp(
        bottleRef.current.rotation.y,
        desiredY,
        Math.min(1, delta * 3.5)
      );
    } else {
      bottleRef.current.rotation.y = THREE.MathUtils.lerp(
        bottleRef.current.rotation.y,
        targetYaw,
        Math.min(1, delta * 5)
      );
    }
  });

  return (
    <group ref={bottleRef} position={[0, -0.05, 0]} rotation={[0.04, -0.25, 0]}>
      {/* Luminous Translucent Rose-Red Liquid Core */}
      <mesh geometry={liquidGeometry}>
        <meshPhysicalMaterial
          color="#d42c5c"
          emissive="#9a193f"
          emissiveIntensity={0.42}
          roughness={0.12}
          metalness={0.04}
          clearcoat={0.85}
          clearcoatRoughness={0.1}
          transmission={0.32}
          thickness={1.4}
        />
      </mesh>

      {/* Outer Heavy Crystal Glass Decanter */}
      <mesh geometry={glassGeometry}>
        <meshPhysicalMaterial
          color="#ffe6ec"
          roughness={0.06}
          metalness={0.05}
          transparent
          opacity={0.34}
          reflectivity={0.96}
          clearcoat={1}
          clearcoatRoughness={0.03}
          envMapIntensity={1.65}
        />
      </mesh>

      {/* Antique Gold Cap */}
      <mesh position={[0, 1.84, 0]}>
        <cylinderGeometry args={[0.295, 0.305, 0.38, 48]} />
        <meshStandardMaterial color="#d2a556" metalness={0.88} roughness={0.24} />
      </mesh>
      <mesh position={[0, 1.63, 0]}>
        <cylinderGeometry args={[0.325, 0.325, 0.08, 48]} />
        <meshStandardMaterial color="#ba893c" metalness={0.9} roughness={0.2} />
      </mesh>
      <mesh position={[0, 2.035, 0]}>
        <cylinderGeometry args={[0.27, 0.27, 0.02, 40]} />
        <meshStandardMaterial color="#ecc984" metalness={0.85} roughness={0.28} />
      </mesh>

      {/* Curved Rose-Botanical Label */}
      <mesh position={[0, -0.56, 0]} rotation={[0, -Math.PI * 0.52, 0]}>
        <cylinderGeometry args={[0.768, 0.768, 1.18, 48, 1, true, -0.95, 1.9]} />
        <meshStandardMaterial map={labelTexture} roughness={0.68} metalness={0.06} />
      </mesh>

      {/* Gold neck band */}
      <mesh position={[0, 0.96, 0]}>
        <torusGeometry args={[0.325, 0.014, 16, 48]} />
        <meshStandardMaterial color="#dfba72" metalness={0.9} roughness={0.2} />
      </mesh>
    </group>
  );
}

export function Bottle3DHero({ glbUrl }: { glbUrl?: string } = {}) {
  const [webglReady, setWebglReady] = useState<boolean | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [yawOffset, setYawOffset] = useState(-0.18);
  const [showHotspots, setShowHotspots] = useState(false);
  const [activeHotspot, setActiveHotspot] = useState<HotspotItem | null>(null);
  void glbUrl;

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", handler);

    try {
      const canvas = document.createElement("canvas");
      const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
      setWebglReady(Boolean(gl));
    } catch {
      setWebglReady(false);
    }

    return () => mq.removeEventListener("change", handler);
  }, []);

  if (webglReady === null) return <BottleFallback variant="gulab" size="lg" />;
  if (!webglReady) {
    return (
      <div className="flex flex-col items-center">
        <BottleFallback variant="gulab" size="lg" />
        <span className="mt-2 text-[10px] tracking-[0.2em] text-[#ffe1e9] uppercase">
          Static botanical preview (WebGL unavailable)
        </span>
      </div>
    );
  }

  return (
    <div className="relative flex h-[440px] w-full flex-col items-center justify-center sm:h-[510px]">
      <div
        className="pointer-events-none absolute h-[340px] w-[340px] rounded-full border border-[#ffc2d2]/40 sm:h-[420px] sm:w-[420px]"
        style={{
          boxShadow:
            "0 0 0 38px rgba(255,190,208,0.06), 0 0 0 84px rgba(88,148,110,0.05)",
        }}
      />

      <WebGLErrorBoundary>
        <div className="relative z-10 h-full w-full cursor-grab active:cursor-grabbing">
          <Canvas
            dpr={[1, 1.8]}
            camera={{ position: [0, 0.18, 5.45], fov: 36 }}
            gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
          >
            <hemisphereLight args={["#fff0f4", "#5c1b33", 1.15]} />
            <directionalLight position={[4, 6, 5]} intensity={2.4} color="#fff5ee" />
            <directionalLight position={[-4, 2, -3]} intensity={1.65} color="#ffa3bc" />
            <pointLight position={[0, 3, -3]} intensity={1.25} color="#f5d590" />

            <Environment resolution={256} frames={1}>
              <Lightformer form="rect" intensity={2.6} position={[4, 3, 4]} rotation={[0, -Math.PI / 4, 0]} scale={[4, 8, 1]} color="#fff5f2" />
              <Lightformer form="rect" intensity={1.9} position={[-5, 2, 2]} rotation={[0, Math.PI / 3, 0]} scale={[3, 7, 1]} color="#ffb8ca" />
              <Lightformer form="ring" intensity={1.4} position={[0, 5, -2]} rotation={[Math.PI / 2, 0, 0]} scale={6} color="#f2d699" />
            </Environment>

            <Suspense fallback={null}>
              <ProceduralSharbatBottle reducedMotion={reducedMotion} targetYaw={yawOffset} />
              <FlyingRosesAndLeaves reducedMotion={reducedMotion} />
              <ContactShadows position={[0, -1.92, 0]} opacity={0.42} scale={6.5} blur={2.4} far={4} color="#4d0d24" />
            </Suspense>

            <OrbitControls enableZoom={false} enablePan={false} minPolarAngle={Math.PI / 2.6} maxPolarAngle={Math.PI / 1.85} />
          </Canvas>
        </div>
      </WebGLErrorBoundary>

      {showHotspots && (
        <div className="pointer-events-none absolute inset-0 z-20">
          {HOTSPOTS.map((hs) => (
            <button
              key={hs.id}
              type="button"
              onClick={() => setActiveHotspot(activeHotspot?.id === hs.id ? null : hs)}
              style={{ top: hs.top, left: hs.left }}
              className="pointer-events-auto absolute flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[#ffe2ea] bg-[#8f1d42]/90 text-[10px] font-bold text-[#fff8f6] shadow-lg transition-transform hover:scale-110 cursor-pointer"
              aria-label={`Inspect ${hs.label}`}
            >
              +
            </button>
          ))}
          {activeHotspot && (
            <div className="pointer-events-auto absolute right-3 bottom-16 left-3 mx-auto max-w-xs rounded-sm border border-[#f2c5d2]/60 bg-[#64142f]/95 p-3.5 text-left text-[#fff6f8] shadow-2xl backdrop-blur-md">
              <div className="flex items-start justify-between gap-2">
                <div className="text-[11px] font-semibold tracking-wider text-[#f3ce86] uppercase">
                  {activeHotspot.label}
                </div>
                <button type="button" onClick={() => setActiveHotspot(null)} className="text-[#f2cbd6] hover:text-white cursor-pointer" aria-label="Close detail">
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
              <p className="mt-1 text-[11px] leading-5 text-[#fbe5eb]">{activeHotspot.detail}</p>
            </div>
          )}
        </div>
      )}

      <div className="relative z-20 -mt-3 flex flex-wrap items-center justify-center gap-2">
        <button type="button" onClick={() => setYawOffset((y) => y - 0.55)} aria-label="Rotate bottle left" className="rounded-full border border-[#ffc8d7]/50 bg-[#6d1633]/65 p-2 text-[#fff0f4] hover:border-white cursor-pointer">
          <RotateCcw className="h-3.5 w-3.5" />
        </button>
        <button type="button" onClick={() => setYawOffset(-0.18)} className="rounded-full border border-[#ffc8d7]/50 bg-[#6d1633]/65 px-3 py-1.5 text-[9px] font-semibold tracking-[0.16em] text-[#fff0f4] uppercase hover:border-white cursor-pointer">
          Front
        </button>
        <button type="button" onClick={() => setYawOffset(1.4)} className="rounded-full border border-[#ffc8d7]/50 bg-[#6d1633]/65 px-3 py-1.5 text-[9px] font-semibold tracking-[0.16em] text-[#fff0f4] uppercase hover:border-white cursor-pointer">
          Side
        </button>
        <button
          type="button"
          onClick={() => { setShowHotspots((s) => !s); setActiveHotspot(null); }}
          className={`inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-[9px] font-semibold tracking-[0.16em] uppercase cursor-pointer ${
            showHotspots ? "border-[#f3ce86] bg-[#d7ab5e] text-[#291612]" : "border-[#ffc8d7]/50 bg-[#6d1633]/65 text-[#fff0f4] hover:border-white"
          }`}
        >
          <Info className="h-3 w-3" /> {showHotspots ? "Hide Pins" : "Hotspots"}
        </button>
        <button type="button" onClick={() => setYawOffset((y) => y + 0.55)} aria-label="Rotate bottle right" className="rounded-full border border-[#ffc8d7]/50 bg-[#6d1633]/65 p-2 text-[#fff0f4] hover:border-white cursor-pointer">
          <RotateCw className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

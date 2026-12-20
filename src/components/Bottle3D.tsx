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
    label: "Chaitri Gulab Concentrate",
    detail: "Sweetened rose sharbat from Nathdwara (contains added sugar).",
    top: "42%",
    left: "34%",
  },
  {
    id: "label",
    label: "Final Label Compliance",
    detail: "Artwork preview only; printed nutrition & FSSAI declarations pending final sign-off.",
    top: "58%",
    left: "60%",
  },
  {
    id: "base",
    label: "Opaque Batch QR Code",
    detail: "Scan on /trace for public batch status, origin & advisory checks.",
    top: "78%",
    left: "41%",
  },
];

interface ErrorBoundaryState {
  hasError: boolean;
}

class WebGLErrorBoundary extends Component<{ children: React.ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };
  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return <BottleFallback variant="gulab" size="lg" />;
    }
    return this.props.children;
  }
}

function createLabelTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 680;
  const ctx = canvas.getContext("2d");
  if (!ctx) return new THREE.CanvasTexture(canvas);

  // Warm parchment ivory background
  const bg = ctx.createLinearGradient(0, 0, 1024, 680);
  bg.addColorStop(0, "#fcf5e8");
  bg.addColorStop(0.5, "#f3e5cb");
  bg.addColorStop(1, "#e6d0ab");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 680);

  // Outer & inner antique gold border
  ctx.strokeStyle = "#a97e3f";
  ctx.lineWidth = 10;
  ctx.strokeRect(30, 30, 964, 620);

  ctx.strokeStyle = "#c9a363";
  ctx.lineWidth = 3;
  ctx.strokeRect(54, 54, 916, 572);

  // Subtle corner ornaments
  const corners = [
    [54, 54],
    [970, 54],
    [54, 626],
    [970, 626],
  ];
  ctx.fillStyle = "#a97e3f";
  for (const [cx, cy] of corners) {
    ctx.beginPath();
    ctx.arc(cx, cy, 10, 0, Math.PI * 2);
    ctx.fill();
  }

  // Origin eyebrow
  ctx.fillStyle = "#6c3f31";
  ctx.font = "600 28px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("NATHDWARA  ·  MEWAR", 512, 148);

  // Stylized rose emblem
  ctx.save();
  ctx.translate(512, 232);
  for (let i = 0; i < 6; i++) {
    ctx.rotate((Math.PI * 2) / 6);
    ctx.fillStyle = "rgba(185, 94, 112, 0.72)";
    ctx.beginPath();
    ctx.ellipse(0, -24, 15, 22, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "#b58a4a";
  ctx.beginPath();
  ctx.arc(0, 0, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Brand name
  ctx.fillStyle = "#481523";
  ctx.font = "400 112px Georgia, serif";
  ctx.fillText("RANAJI", 512, 378);

  // Divider line
  ctx.strokeStyle = "#b58a4a";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(270, 416);
  ctx.lineTo(754, 416);
  ctx.stroke();

  // Product title
  ctx.fillStyle = "#541c2a";
  ctx.font = "600 42px Georgia, serif";
  ctx.fillText("CHAITRI GULAB", 512, 480);

  // Descriptor
  ctx.fillStyle = "#6d5244";
  ctx.font = "400 24px Georgia, serif";
  ctx.fillText("ROSE SHARBAT CONCENTRATE  ·  500 ML", 512, 534);

  // Footer note
  ctx.fillStyle = "#8a6d56";
  ctx.font = "400 19px Georgia, serif";
  ctx.fillText("SMALL BATCH PILOT · CONCEPT PREVIEW", 512, 588);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function RosePetals({ reducedMotion }: { reducedMotion: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  const petals = useMemo(
    () => [
      { pos: [-1.55, 1.15, 0.35] as [number, number, number], rot: [0.6, 0.2, 0.4] as [number, number, number], s: 0.22 },
      { pos: [1.62, 0.72, 0.15] as [number, number, number], rot: [0.4, -0.5, 0.8] as [number, number, number], s: 0.19 },
      { pos: [-1.35, -0.95, 0.5] as [number, number, number], rot: [1.1, 0.4, -0.3] as [number, number, number], s: 0.24 },
      { pos: [1.45, -1.05, -0.3] as [number, number, number], rot: [0.7, 0.8, 0.5] as [number, number, number], s: 0.17 },
      { pos: [0.95, 1.65, -0.6] as [number, number, number], rot: [0.9, -0.2, 0.6] as [number, number, number], s: 0.16 },
    ],
    []
  );

  useFrame((state) => {
    if (reducedMotion || !groupRef.current) return;
    const t = state.clock.getElapsedTime();
    groupRef.current.rotation.y = t * 0.08;
    groupRef.current.children.forEach((child, idx) => {
      child.position.y += Math.sin(t * 0.9 + idx * 1.4) * 0.0012;
      child.rotation.z += 0.002;
    });
  });

  return (
    <group ref={groupRef}>
      {petals.map((p, idx) => (
        <mesh key={idx} position={p.pos} rotation={p.rot} scale={[p.s * 1.35, p.s * 0.9, 0.03]}>
          <sphereGeometry args={[1, 14, 10]} />
          <meshStandardMaterial
            color={idx % 2 === 0 ? "#c86c7e" : "#e3a7a4"}
            roughness={0.55}
            metalness={0.05}
            transparent
            opacity={0.86}
          />
        </mesh>
      ))}
    </group>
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

  // Bottle outer glass silhouette (LatheGeometry)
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

  // Inner ruby-rose sharbat liquid volume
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
      bottleRef.current.position.y = Math.sin(t * 1.1) * 0.06;
      const desiredY = targetYaw + Math.sin(t * 0.45) * 0.14;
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
      {/* Ruby-Rose Liquid Core */}
      <mesh geometry={liquidGeometry}>
        <meshPhysicalMaterial
          color="#8f243b"
          emissive="#4a0f1f"
          emissiveIntensity={0.35}
          roughness={0.14}
          metalness={0.05}
          clearcoat={0.7}
          clearcoatRoughness={0.12}
          transmission={0.28}
          thickness={1.4}
        />
      </mesh>

      {/* Outer Heavy Glass Decanter */}
      <mesh geometry={glassGeometry}>
        <meshPhysicalMaterial
          color="#f7dedb"
          roughness={0.08}
          metalness={0.06}
          transparent
          opacity={0.34}
          reflectivity={0.95}
          clearcoat={1}
          clearcoatRoughness={0.04}
          envMapIntensity={1.6}
        />
      </mesh>

      {/* Antique Gold Cap */}
      <mesh position={[0, 1.84, 0]}>
        <cylinderGeometry args={[0.295, 0.305, 0.38, 48]} />
        <meshStandardMaterial color="#c99d55" metalness={0.88} roughness={0.26} />
      </mesh>
      {/* Cap embossed collar ring */}
      <mesh position={[0, 1.63, 0]}>
        <cylinderGeometry args={[0.325, 0.325, 0.08, 48]} />
        <meshStandardMaterial color="#b0823d" metalness={0.9} roughness={0.22} />
      </mesh>
      {/* Top disc seal */}
      <mesh position={[0, 2.035, 0]}>
        <cylinderGeometry args={[0.27, 0.27, 0.02, 40]} />
        <meshStandardMaterial color="#dfbc7a" metalness={0.85} roughness={0.3} />
      </mesh>

      {/* Curved Parchment Label */}
      <mesh position={[0, -0.56, 0]} rotation={[0, -Math.PI * 0.52, 0]}>
        <cylinderGeometry args={[0.768, 0.768, 1.18, 48, 1, true, -0.95, 1.9]} />
        <meshStandardMaterial
          map={labelTexture}
          roughness={0.72}
          metalness={0.08}
        />
      </mesh>

      {/* Subtle gold neck band */}
      <mesh position={[0, 0.96, 0]}>
        <torusGeometry args={[0.325, 0.014, 16, 48]} />
        <meshStandardMaterial color="#d4ae6a" metalness={0.9} roughness={0.2} />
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
  // Note: glbUrl prop is reserved for swapping in the physical-pack Blender GLB once finalized.
  void glbUrl;

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", handler);

    // Feature-detect WebGL cleanly
    try {
      const canvas = document.createElement("canvas");
      const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
      setWebglReady(Boolean(gl));
    } catch {
      setWebglReady(false);
    }

    return () => mq.removeEventListener("change", handler);
  }, []);

  if (webglReady === null) {
    return <BottleFallback variant="gulab" size="lg" />;
  }

  if (!webglReady) {
    return (
      <div className="flex flex-col items-center">
        <BottleFallback variant="gulab" size="lg" />
        <span className="mt-2 text-[10px] tracking-[0.2em] text-[#dec7b4] uppercase">
          Static bottle preview (WebGL unavailable)
        </span>
      </div>
    );
  }

  return (
    <div className="relative flex h-[430px] w-full flex-col items-center justify-center sm:h-[490px]">
      {/* Architectural Mewar Halo Ring */}
      <div
        className="pointer-events-none absolute h-[340px] w-[340px] rounded-full border border-[#e0bd86]/35 sm:h-[410px] sm:w-[410px]"
        style={{
          boxShadow:
            "0 0 0 38px rgba(224,189,134,0.05), 0 0 0 84px rgba(224,189,134,0.03)",
        }}
      />

      <WebGLErrorBoundary>
        <div className="relative z-10 h-full w-full cursor-grab active:cursor-grabbing">
          <Canvas
            dpr={[1, 1.8]}
            camera={{ position: [0, 0.25, 5.2], fov: 36 }}
            gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
          >
            <hemisphereLight args={["#ffe8d4", "#3d1421", 0.9]} />
            <directionalLight position={[4, 6, 5]} intensity={2.2} color="#fff1dc" />
            <directionalLight position={[-4, 2, -3]} intensity={1.35} color="#f09cb0" />
            <pointLight position={[0, 3, -3]} intensity={1.1} color="#e2bc76" />

            {/* Procedural offline studio reflections (zero external HDR fetches!) */}
            <Environment resolution={256} frames={1}>
              <Lightformer
                form="rect"
                intensity={2.4}
                position={[4, 3, 4]}
                rotation={[0, -Math.PI / 4, 0]}
                scale={[4, 8, 1]}
                color="#fff3e0"
              />
              <Lightformer
                form="rect"
                intensity={1.6}
                position={[-5, 2, 2]}
                rotation={[0, Math.PI / 3, 0]}
                scale={[3, 7, 1]}
                color="#f4c2cc"
              />
              <Lightformer
                form="ring"
                intensity={1.3}
                position={[0, 5, -2]}
                rotation={[Math.PI / 2, 0, 0]}
                scale={6}
                color="#ebd09a"
              />
            </Environment>

            <Suspense fallback={null}>
              <ProceduralSharbatBottle reducedMotion={reducedMotion} targetYaw={yawOffset} />
              <RosePetals reducedMotion={reducedMotion} />
              <ContactShadows
                position={[0, -1.92, 0]}
                opacity={0.48}
                scale={6}
                blur={2.4}
                far={4}
                color="#14050a"
              />
            </Suspense>

            <OrbitControls
              enableZoom={false}
              enablePan={false}
              minPolarAngle={Math.PI / 2.6}
              maxPolarAngle={Math.PI / 1.85}
            />
          </Canvas>
        </div>
      </WebGLErrorBoundary>

      {/* Interactive 3D Hotspots Overlay */}
      {showHotspots && (
        <div className="pointer-events-none absolute inset-0 z-20">
          {HOTSPOTS.map((hs) => (
            <button
              key={hs.id}
              type="button"
              onClick={() => setActiveHotspot(activeHotspot?.id === hs.id ? null : hs)}
              style={{ top: hs.top, left: hs.left }}
              className="pointer-events-auto absolute flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[#f5dfa9] bg-[#2b0f18]/85 text-[10px] font-bold text-[#f5dfa9] shadow-lg transition-transform hover:scale-110 cursor-pointer"
              aria-label={`Inspect ${hs.label}`}
            >
              +
            </button>
          ))}
          {activeHotspot && (
            <div className="pointer-events-auto absolute right-3 bottom-16 left-3 mx-auto max-w-xs rounded-sm border border-[#d9b574]/60 bg-[#230b14]/95 p-3.5 text-left text-[#f8eee3] shadow-2xl backdrop-blur-md">
              <div className="flex items-start justify-between gap-2">
                <div className="text-[11px] font-semibold tracking-wider text-[#e3bf7c] uppercase">
                  {activeHotspot.label}
                </div>
                <button
                  type="button"
                  onClick={() => setActiveHotspot(null)}
                  className="text-[#c9b2a1] hover:text-white cursor-pointer"
                  aria-label="Close detail"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
              <p className="mt-1 text-[11px] leading-5 text-[#e6d5c7]">{activeHotspot.detail}</p>
            </div>
          )}
        </div>
      )}

      {/* Accessible rotate controls, presets & hotspot toggle (PRD §7) */}
      <div className="relative z-20 -mt-3 flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => setYawOffset((y) => y - 0.55)}
          aria-label="Rotate bottle left"
          className="rounded-full border border-[#d9b574]/40 bg-[#260c15]/60 p-2 text-[#edd6b4] hover:border-[#d9b574] hover:text-white cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => setYawOffset(-0.18)}
          className="rounded-full border border-[#d9b574]/40 bg-[#260c15]/60 px-3 py-1.5 text-[9px] font-semibold tracking-[0.16em] text-[#edd6b4] uppercase hover:border-[#d9b574] cursor-pointer"
        >
          Front
        </button>
        <button
          type="button"
          onClick={() => setYawOffset(1.4)}
          className="rounded-full border border-[#d9b574]/40 bg-[#260c15]/60 px-3 py-1.5 text-[9px] font-semibold tracking-[0.16em] text-[#edd6b4] uppercase hover:border-[#d9b574] cursor-pointer"
        >
          Side
        </button>
        <button
          type="button"
          onClick={() => {
            setShowHotspots((s) => !s);
            setActiveHotspot(null);
          }}
          className={`inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-[9px] font-semibold tracking-[0.16em] uppercase cursor-pointer ${
            showHotspots
              ? "border-[#e6c47e] bg-[#c99d58] text-[#241510]"
              : "border-[#d9b574]/40 bg-[#260c15]/60 text-[#edd6b4] hover:border-[#d9b574]"
          }`}
        >
          <Info className="h-3 w-3" /> {showHotspots ? "Hide Pins" : "Hotspots"}
        </button>
        <button
          type="button"
          onClick={() => setYawOffset((y) => y + 0.55)}
          aria-label="Rotate bottle right"
          className="rounded-full border border-[#d9b574]/40 bg-[#260c15]/60 p-2 text-[#edd6b4] hover:border-[#d9b574] hover:text-white cursor-pointer"
        >
          <RotateCw className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

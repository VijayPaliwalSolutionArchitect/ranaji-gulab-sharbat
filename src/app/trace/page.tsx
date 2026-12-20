"use client";

import React, { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import QRCode from "qrcode";
import jsQR from "jsqr";
import {
  Camera,
  Upload,
  Search,
  ShieldCheck,
  AlertTriangle,
  XCircle,
  StopCircle,
  QrCode,
} from "lucide-react";
import { formatDate } from "@/lib/format";

interface TraceResponse {
  state: "VALID" | "EXPIRED" | "RECALLED" | "REVOKED" | "UNKNOWN";
  headline: string;
  message: string;
  record?: {
    batchCode: string;
    tokenRef: string;
    productName: string;
    variantLabel: string | null;
    originLocation: string;
    manufacturerName: string;
    manufacturerLicenceNote: string;
    manufacturedAt: string;
    packedAt: string | null;
    bestBeforeAt: string | null;
    shelfLifeVerified: boolean;
    publicQaStatus: string;
    qaSummary: string;
    ingredientsText: string;
    storageGuidance: string;
    servingGuidance: string;
    scanCount: number;
    disclaimer: string;
  };
}

function TraceInner() {
  const params = useSearchParams();
  const initialCode = params.get("code") ?? "";

  const [code, setCode] = useState(initialCode);
  const [result, setResult] = useState<TraceResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [demoQrUrl, setDemoQrUrl] = useState<string>("");
  const [scanning, setScanning] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);

  const runLookup = useCallback(
    async (value: string, mode: "QR_URL" | "CAMERA" | "UPLOAD" | "MANUAL") => {
      if (!value.trim()) return;
      setLoading(true);
      setScanError(null);
      try {
        const res = await fetch("/api/trace/lookup", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code: value.trim(), mode }),
        });
        if (res.ok) {
          setResult((await res.json()) as TraceResponse);
        }
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    // Generate real printable demo QR code containing opaque token URL
    const origin = typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";
    QRCode.toDataURL(`${origin}/trace?code=RNJ-QR-DEMO-GULAB-001`, {
      width: 220,
      margin: 2,
      color: { dark: "#32121d", light: "#fbf8f2" },
    })
      .then(setDemoQrUrl)
      .catch(() => null);

    if (initialCode) {
      void runLookup(initialCode, "QR_URL");
    }
  }, [initialCode, runLookup]);

  const stopCamera = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setScanning(false);
  }, []);

  useEffect(() => stopCamera, [stopCamera]);

  async function startCamera() {
    setScanError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setScanError("Camera access is not available on this device/browser. Please upload a QR photo or enter the batch code manually.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
      streamRef.current = stream;
      setScanning(true);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");

      // Capability-detect native BarcodeDetector; fall back cleanly to jsQR canvas decoding
      type DetectorLike = { detect: (img: ImageBitmapSource) => Promise<Array<{ rawValue: string }>> };
      const BarcodeDetectorCtor = (window as unknown as { BarcodeDetector?: new (opts: { formats: string[] }) => DetectorLike }).BarcodeDetector;
      const detector = BarcodeDetectorCtor
        ? new BarcodeDetectorCtor({ formats: ["qr_code", "ean_13"] })
        : null;

      const tick = async () => {
        const video = videoRef.current;
        if (!video || !streamRef.current) return;
        if (video.readyState >= 2) {
          if (detector) {
            try {
              const found = await detector.detect(video);
              if (found[0]?.rawValue) {
                stopCamera();
                setCode(found[0].rawValue);
                void runLookup(found[0].rawValue, "CAMERA");
                return;
              }
            } catch {
              // fallback to jsQR below
            }
          }
          if (ctx) {
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
            const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const qr = jsQR(imgData.data, imgData.width, imgData.height);
            if (qr?.data) {
              stopCamera();
              setCode(qr.data);
              void runLookup(qr.data, "CAMERA");
              return;
            }
          }
        }
        rafRef.current = requestAnimationFrame(() => void tick());
      };
      rafRef.current = requestAnimationFrame(() => void tick());
    } catch {
      setScanError("Camera permission denied or unavailable. Use image upload or manual entry below.");
    }
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setScanError(null);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.drawImage(img, 0, 0);
      const data = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const qr = jsQR(data.data, data.width, data.height);
      if (qr?.data) {
        setCode(qr.data);
        void runLookup(qr.data, "UPLOAD");
      } else {
        setScanError("No QR code detected in that image. Try entering the batch code manually.");
      }
      URL.revokeObjectURL(img.src);
    };
    img.src = URL.createObjectURL(file);
  }

  const badgeStyle =
    result?.state === "VALID"
      ? "border-[#5e8a64] bg-[#eef5ef] text-[#234d2a]"
      : result?.state === "RECALLED"
        ? "border-[#b54756] bg-[#fceced] text-[#7c1d2a]"
        : "border-[#c79d52] bg-[#fcf4e5] text-[#66491a]";

  return (
    <>
      <div className="bg-[#2b0f18] py-16 text-[#f8eee3]">
        <div className="mx-auto max-w-6xl px-6 lg:px-8">
          <div className="eyebrow text-[#d9b574]">First-Party Bottle Identity</div>
          <h1 className="font-editorial mt-2 text-[clamp(2.8rem,5vw,4.5rem)] leading-none">
            Know your bottle.
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-[#d9c4b4]">
            Scan the opaque QR code on your bottle, upload a photo of the code, or type the batch
            code manually to inspect approved public batch facts.
          </p>
        </div>
      </div>

      <section className="mx-auto max-w-6xl px-6 py-16 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            <div className="mewar-card p-7">
              <div className="flex flex-wrap gap-3">
                {!scanning ? (
                  <button type="button" onClick={() => void startCamera()} className="btn-wine">
                    <Camera className="h-4 w-4" /> Scan with Camera
                  </button>
                ) : (
                  <button type="button" onClick={stopCamera} className="btn-wine">
                    <StopCircle className="h-4 w-4" /> Stop Camera
                  </button>
                )}
                <label className="btn-outline cursor-pointer">
                  <Upload className="h-4 w-4" /> Upload QR Image
                  <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                </label>
              </div>

              {scanning && (
                <div className="relative mt-5 overflow-hidden rounded-sm border border-[var(--gold)] bg-black">
                  <video ref={videoRef} playsInline muted className="h-64 w-full object-cover" />
                  {/* Guided Mewar Gold Scan Reticle HUD */}
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                    <div className="relative h-44 w-44">
                      <span className="absolute top-0 left-0 h-6 w-6 border-t-2 border-l-2 border-[#e5c17d]" />
                      <span className="absolute top-0 right-0 h-6 w-6 border-t-2 border-r-2 border-[#e5c17d]" />
                      <span className="absolute bottom-0 left-0 h-6 w-6 border-b-2 border-l-2 border-[#e5c17d]" />
                      <span className="absolute right-0 bottom-0 h-6 w-6 border-r-2 border-b-2 border-[#e5c17d]" />
                    </div>
                  </div>
                </div>
              )}

              {scanError && (
                <p className="mt-4 text-xs text-[#9c2b3b]">{scanError}</p>
              )}

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void runLookup(code, "MANUAL");
                }}
                className="mt-6 border-t border-[var(--line)] pt-6"
              >
                <label className="text-[10px] font-semibold tracking-wider text-[var(--ink-secondary)] uppercase">
                  Manual Batch or QR Code Lookup
                </label>
                <div className="mt-2 flex gap-2">
                  <input
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="Try DEMO-GULAB-001 or DEMO-RECALL-999"
                    className="field-input flex-1"
                  />
                  <button type="submit" disabled={loading} className="btn-gold">
                    <Search className="h-4 w-4" /> Lookup
                  </button>
                </div>
                <div className="mt-3 flex flex-wrap gap-2 text-[11px]">
                  <button
                    type="button"
                    onClick={() => {
                      setCode("DEMO-GULAB-001");
                      void runLookup("DEMO-GULAB-001", "MANUAL");
                    }}
                    className="rounded-sm border border-[var(--line)] px-2.5 py-1 hover:border-[var(--gold)] cursor-pointer"
                  >
                    Try valid: DEMO-GULAB-001
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCode("DEMO-RECALL-999");
                      void runLookup("DEMO-RECALL-999", "MANUAL");
                    }}
                    className="rounded-sm border border-[var(--line)] px-2.5 py-1 hover:border-[var(--gold)] cursor-pointer"
                  >
                    Try recalled: DEMO-RECALL-999
                  </button>
                </div>
              </form>
            </div>

            {result && (
              <div className={`rounded-sm border p-7 ${badgeStyle}`}>
                <div className="flex items-center gap-2 font-semibold text-sm">
                  {result.state === "VALID" ? (
                    <ShieldCheck className="h-5 w-5" />
                  ) : result.state === "RECALLED" ? (
                    <XCircle className="h-5 w-5" />
                  ) : (
                    <AlertTriangle className="h-5 w-5" />
                  )}
                  <span>{result.headline}</span>
                  <span className="ml-auto rounded-xs border border-current px-2 py-0.5 text-[10px] uppercase">
                    {result.state}
                  </span>
                </div>
                <p className="mt-2 text-xs leading-6">{result.message}</p>

                {result.record && (
                  <>
                    {/* Visual Batch Authenticity Timeline */}
                    <div className="mt-5 grid grid-cols-2 gap-2 border-t border-current/20 pt-4 text-[10px] sm:grid-cols-4">
                      {[
                        { step: "01", label: "Prepared", done: true },
                        { step: "02", label: "QA Checked", done: result.record.publicQaStatus !== "PENDING_VERIFICATION" },
                        { step: "03", label: "Sealed & Coded", done: Boolean(result.record.packedAt) },
                        { step: "04", label: result.state === "RECALLED" ? "Advisory Active" : "Released", done: result.state === "VALID" },
                      ].map((st) => (
                        <div key={st.step} className="rounded-xs border border-current/20 bg-white/40 px-2.5 py-2 dark:bg-black/20">
                          <div className="font-mono font-bold opacity-70">{st.step}</div>
                          <div className="mt-0.5 font-semibold">{st.label}</div>
                        </div>
                      ))}
                    </div>

                    <dl className="mt-5 grid gap-4 border-t border-current/20 pt-5 text-xs sm:grid-cols-2">
                      <div><dt className="opacity-70">Product</dt><dd className="font-semibold">{result.record.productName} {result.record.variantLabel ? `· ${result.record.variantLabel}` : ""}</dd></div>
                      <div><dt className="opacity-70">Batch Code</dt><dd className="font-mono font-semibold">{result.record.batchCode}</dd></div>
                      <div><dt className="opacity-70">Origin</dt><dd>{result.record.originLocation}</dd></div>
                      <div><dt className="opacity-70">Manufacturer Partner</dt><dd>{result.record.manufacturerName}</dd></div>
                      <div><dt className="opacity-70">Manufactured</dt><dd>{formatDate(result.record.manufacturedAt)}</dd></div>
                      <div><dt className="opacity-70">Indicative Best Before</dt><dd>{formatDate(result.record.bestBeforeAt)} {result.record.shelfLifeVerified ? "" : "(validation pending)"}</dd></div>
                      <div className="sm:col-span-2"><dt className="opacity-70">QA Summary</dt><dd>{result.record.qaSummary}</dd></div>
                      <div className="sm:col-span-2"><dt className="opacity-70">Storage</dt><dd>{result.record.storageGuidance}</dd></div>
                    </dl>
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                      <p className="text-[10px] opacity-80">{result.record.disclaimer}</p>
                      <button
                        type="button"
                        onClick={() => window.print()}
                        className="rounded-xs border border-current/40 px-3 py-1 text-[10px] font-semibold uppercase hover:bg-black/5 cursor-pointer print:hidden"
                      >
                        Print Summary
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>

          <aside className="lg:col-span-4">
            <div className="mewar-card p-6 text-center">
              <div className="flex items-center justify-center gap-1.5 text-[10px] font-semibold tracking-[0.2em] text-[var(--gold)] uppercase">
                <QrCode className="h-3.5 w-3.5" /> Printable Demo QR
              </div>
              {demoQrUrl ? (
                <img
                  src={demoQrUrl}
                  alt="Demo opaque QR code for batch DEMO-GULAB-001"
                  className="mx-auto mt-4 h-48 w-48 rounded-sm border border-[var(--line)]"
                />
              ) : (
                <div className="mx-auto mt-4 h-48 w-48 bg-[var(--bg-cream)]" />
              )}
              <p className="mt-3 text-xs font-semibold">Batch DEMO-GULAB-001</p>
              <p className="mt-1 text-[11px] leading-5 text-[var(--ink-secondary)]">
                Encodes only an opaque first-party token URL — zero personal or mutable data.
                Retail POS EAN-13/GTIN codes will be added only after GS1 allocation.
              </p>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}

export default function TracePage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-4xl px-6 py-20 text-sm">Loading traceability scanner…</div>}>
      <TraceInner />
    </Suspense>
  );
}

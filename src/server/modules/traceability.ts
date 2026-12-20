import { prisma } from "@/server/db";
import { generateOpaqueToken, sha256Hex } from "@/server/security";

export interface PublicTraceResult {
  state: "VALID" | "EXPIRED" | "RECALLED" | "REVOKED" | "UNKNOWN";
  headline: string;
  message: string;
  record?: {
    batchCode: string;
    tokenRef: string;
    productName: string;
    productSlug: string;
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

export async function issueTraceToken(params: {
  batchId: string;
  skuId?: string | null;
  customRawToken?: string;
  publicHint?: string;
}) {
  const rawToken = params.customRawToken ?? `rnj_${generateOpaqueToken(16)}`;
  const tokenHash = sha256Hex(rawToken);
  const publicHint =
    params.publicHint ?? `RNJ-${rawToken.replace(/[^A-Za-z0-9]/g, "").slice(-6).toUpperCase()}`;

  const record = await prisma.traceToken.create({
    data: {
      tokenHash,
      publicHint,
      batchId: params.batchId,
      skuId: params.skuId ?? null,
      status: "ACTIVE",
    },
  });

  return { rawToken, publicHint, record };
}

/**
 * Look up a bottle by opaque QR token (hashed) OR by batch code / public hint (manual fallback).
 * Returns ONLY approved public batch facts — never exposes supplier cost, raw QC docs, or PII.
 */
export async function lookupBottleTrace(
  inputCode: string,
  lookupMode: "QR_URL" | "CAMERA" | "UPLOAD" | "MANUAL" = "MANUAL",
  deviceClass = "web"
): Promise<PublicTraceResult> {
  const trimmed = inputCode.trim();
  if (!trimmed) {
    return {
      state: "UNKNOWN",
      headline: "No code entered",
      message: "Please scan the QR code on the bottle or enter the batch code printed near the base.",
    };
  }

  // Strip full URL if user scanned or pasted https://.../trace?code=...
  let code = trimmed;
  try {
    if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
      const u = new URL(trimmed);
      const fromQuery = u.searchParams.get("code") ?? u.searchParams.get("token");
      if (fromQuery) {
        code = fromQuery.trim();
      } else {
        const seg = u.pathname.split("/").filter(Boolean).pop();
        if (seg && seg !== "trace") code = seg.trim();
      }
    }
  } catch {
    // keep raw code
  }

  // 1) Try opaque QR token match (SHA-256 hash)
  const tokenHash = sha256Hex(code);
  let traceToken = await prisma.traceToken.findUnique({
    where: { tokenHash },
    include: {
      batch: { include: { product: true, sku: true } },
      sku: true,
    },
  });

  // 2) Fallback: match by publicHint or batchCode (case-insensitive via uppercase normalized codes)
  if (!traceToken) {
    const upper = code.toUpperCase();
    traceToken = await prisma.traceToken.findFirst({
      where: {
        OR: [
          { publicHint: upper },
          { batch: { batchCode: upper } },
        ],
      },
      include: {
        batch: { include: { product: true, sku: true } },
        sku: true,
      },
    });
  }

  // 3) Fallback: direct batchCode lookup even if no token exists yet
  if (!traceToken) {
    const batch = await prisma.batch.findUnique({
      where: { batchCode: code.toUpperCase() },
      include: { product: true, sku: true },
    });
    if (!batch || batch.status === "DRAFT") {
      return {
        state: "UNKNOWN",
        headline: "No verified record found",
        message:
          "We could not match that code to a released RANAJI batch. Please check the characters and try again, or contact support with a photo of the bottle label.",
      };
    }

    const isRecalled = batch.status === "RECALLED" || batch.status === "QUARANTINED";
    const isExpired =
      batch.bestBeforeAt != null && batch.bestBeforeAt.getTime() < Date.now();

    return {
      state: isRecalled ? "RECALLED" : isExpired ? "EXPIRED" : "VALID",
      headline: isRecalled
        ? "Important batch advisory"
        : isExpired
          ? "Best-before date passed"
          : "Batch record found",
      message: isRecalled
        ? "This batch is currently quarantined or recalled. Please do not consume and contact our support team immediately."
        : isExpired
          ? "The indicative best-before date on this batch record has passed."
          : "Approved public batch information for this bottle. Note: QR lookup is informational and not a standalone cryptographic anti-counterfeit guarantee.",
      record: {
        batchCode: batch.batchCode,
        tokenRef: "MANUAL-BATCH",
        productName: batch.product.name,
        productSlug: batch.product.slug,
        variantLabel: batch.sku?.label ?? null,
        originLocation: batch.originLocation,
        manufacturerName: batch.manufacturerName,
        manufacturerLicenceNote: batch.manufacturerLicenceNote,
        manufacturedAt: batch.manufacturedAt.toISOString(),
        packedAt: batch.packedAt?.toISOString() ?? null,
        bestBeforeAt: batch.bestBeforeAt?.toISOString() ?? null,
        shelfLifeVerified: batch.shelfLifeVerified,
        publicQaStatus: batch.publicQaStatus,
        qaSummary: batch.qaSummary,
        ingredientsText: batch.product.ingredientsText,
        storageGuidance: batch.product.storageGuidance,
        servingGuidance: batch.product.servingGuidance,
        scanCount: 0,
        disclaimer:
          "Only approved public batch facts are displayed. Final FSSAI licence numbers and shelf-life evidence must be verified on the physical bottle label.",
      },
    };
  }

  const batch = traceToken.batch;
  const isRecalled =
    traceToken.status === "RECALLED" ||
    batch.status === "RECALLED" ||
    batch.status === "QUARANTINED";
  const isRevoked = traceToken.status === "REVOKED" || batch.status === "DRAFT";
  const isExpired =
    batch.bestBeforeAt != null && batch.bestBeforeAt.getTime() < Date.now();

  const resultState: PublicTraceResult["state"] = isRecalled
    ? "RECALLED"
    : isRevoked
      ? "REVOKED"
      : isExpired
        ? "EXPIRED"
        : "VALID";

  // Update scan analytics asynchronously-safely inside request
  const updatedToken = await prisma.traceToken.update({
    where: { id: traceToken.id },
    data: {
      scanCount: { increment: 1 },
      firstScannedAt: traceToken.firstScannedAt ?? new Date(),
    },
  });

  await prisma.traceScan.create({
    data: {
      traceTokenId: traceToken.id,
      lookupMode,
      resultStatus: resultState,
      deviceClass: deviceClass.slice(0, 32),
    },
  });

  if (resultState === "REVOKED") {
    return {
      state: "REVOKED",
      headline: "Code inactive",
      message:
        "This bottle code has been revoked or belongs to a batch not yet released for retail. Please contact support for verification.",
    };
  }

  return {
    state: resultState,
    headline:
      resultState === "RECALLED"
        ? "Batch recall / quarantine notice"
        : resultState === "EXPIRED"
          ? "Best-before date passed"
          : "Verified batch record",
    message:
      resultState === "RECALLED"
        ? "Please pause consumption of bottles from this batch and contact RANAJI support with your batch code."
        : resultState === "EXPIRED"
          ? "This batch's recorded best-before date has passed."
          : "This code resolves to an approved RANAJI batch record. Note: QR traceability is a convenience feature and should be paired with checking the physical tamper-evident seal.",
    record: {
      batchCode: batch.batchCode,
      tokenRef: traceToken.publicHint,
      productName: batch.product.name,
      productSlug: batch.product.slug,
      variantLabel: traceToken.sku?.label ?? batch.sku?.label ?? null,
      originLocation: batch.originLocation,
      manufacturerName: batch.manufacturerName,
      manufacturerLicenceNote: batch.manufacturerLicenceNote,
      manufacturedAt: batch.manufacturedAt.toISOString(),
      packedAt: batch.packedAt?.toISOString() ?? null,
      bestBeforeAt: batch.bestBeforeAt?.toISOString() ?? null,
      shelfLifeVerified: batch.shelfLifeVerified,
      publicQaStatus: batch.publicQaStatus,
      qaSummary: batch.qaSummary,
      ingredientsText: batch.product.ingredientsText,
      storageGuidance: batch.product.storageGuidance,
      servingGuidance: batch.product.servingGuidance,
      scanCount: updatedToken.scanCount,
      disclaimer:
        "Only approved public batch facts are displayed. Final FSSAI licence numbers and shelf-life evidence must match the physical bottle label.",
    },
  };
}

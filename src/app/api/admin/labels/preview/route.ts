import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAuth } from "@/server/modules/identity";
import { ADMIN_ROLES } from "@/lib/constants";
import { generateLabelPreview, lintMarketingClaims } from "@/server/modules/compliance";

const schema = z.object({
  labelCode: z.string().min(2).max(6).default("US"),
  batchCode: z.string().max(40).optional(),
  copyToLint: z.string().max(1500).optional(),
});

export async function POST(req: NextRequest) {
  const auth = await requireAuth(ADMIN_ROLES);
  if (!auth.ok) return auth.response;

  const parsed = schema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: "Invalid request" }, { status: 400 });

  try {
    const label = await generateLabelPreview(parsed.data.labelCode, parsed.data.batchCode);
    const claimsCheck = parsed.data.copyToLint
      ? lintMarketingClaims(parsed.data.copyToLint)
      : null;
    return NextResponse.json({ label, claimsCheck });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Label error" }, { status: 404 });
  }
}

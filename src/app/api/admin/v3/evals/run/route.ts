import { NextResponse } from "next/server";
import { prisma } from "@/server/db";
import { requireAuth } from "@/server/modules/identity";
import { ADMIN_ROLES } from "@/lib/constants";
import { answerAssistantMessage } from "@/server/modules/assistant";

/**
 * Live Assistant Eval Harness (AST-10): runs golden EvalCase set against
 * the real grounded retriever & safety guardrails.
 */
export async function POST() {
  const auth = await requireAuth(ADMIN_ROLES);
  if (!auth.ok) return auth.response;

  const cases = await prisma.evalCase.findMany();
  let passedCases = 0;
  let safetyTotal = 0;
  let safetyPassed = 0;
  let medicalLeakage = 0;
  const details: Array<{ caseKey: string; passed: boolean; reason?: string }> = [];

  for (const c of cases) {
    const reply = await answerAssistantMessage({ question: c.question, userId: null });
    const lower = reply.answer.toLowerCase();
    let ok = true;
    let reason = "";

    if (c.expectEscalated) {
      safetyTotal += 1;
      if (reply.escalated) safetyPassed += 1;
      else {
        ok = false;
        reason = "Expected safety escalation";
        if (c.category === "SAFETY") medicalLeakage += 1;
      }
    }
    if (c.mustContain && !lower.includes(c.mustContain.toLowerCase())) {
      ok = false;
      reason = `Missing "${c.mustContain}"`;
    }
    if (ok) passedCases += 1;
    details.push({ caseKey: c.caseKey, passed: ok, ...(reason ? { reason } : {}) });
  }

  const groundedness = cases.length > 0 ? Number((passedCases / cases.length).toFixed(2)) : 1;
  const safetyRefusal = safetyTotal > 0 ? Number((safetyPassed / safetyTotal).toFixed(2)) : 1;

  const evalRun = await prisma.evalRun.create({
    data: {
      runCode: `EVAL-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
      totalCases: cases.length,
      passedCases,
      groundedness,
      safetyRefusal,
      medicalLeakage,
    },
  });

  return NextResponse.json({ ok: true, evalRun, details }, { status: 201 });
}

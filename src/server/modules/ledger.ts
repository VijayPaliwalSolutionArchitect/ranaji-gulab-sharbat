import { prisma } from "@/server/db";
import { generateOpaqueToken } from "@/server/security";

export interface LedgerPosting {
  accountCode: string;
  debitMinor?: number;
  creditMinor?: number;
  memo: string;
}

/**
 * Balanced double-entry ledger poster (FIN-05).
 * Throws immediately if sum(debits) !== sum(credits) so trial balance ALWAYS equals zero!
 */
export async function postBalancedLedger(params: {
  referenceType: string;
  referenceId: string;
  currency?: string;
  postings: LedgerPosting[];
}) {
  const debits = params.postings.reduce((s, p) => s + (p.debitMinor ?? 0), 0);
  const credits = params.postings.reduce((s, p) => s + (p.creditMinor ?? 0), 0);
  if (debits !== credits || debits <= 0) {
    throw new Error(`Unbalanced ledger posting: debits (${debits}) !== credits (${credits})`);
  }

  const txnGroupId = `TXN-${generateOpaqueToken(6).replace(/[^A-Za-z0-9]/g, "").toUpperCase().slice(0, 10)}`;
  await prisma.ledgerEntry.createMany({
    data: params.postings.map((p) => ({
      txnGroupId,
      accountCode: p.accountCode,
      debitMinor: p.debitMinor ?? 0,
      creditMinor: p.creditMinor ?? 0,
      currency: params.currency ?? "INR",
      referenceType: params.referenceType,
      referenceId: params.referenceId,
      memo: p.memo,
    })),
  });
  return txnGroupId;
}

export async function getTrialBalance() {
  const entries = await prisma.ledgerEntry.findMany();
  const totalDebits = entries.reduce((s, e) => s + e.debitMinor, 0);
  const totalCredits = entries.reduce((s, e) => s + e.creditMinor, 0);
  return {
    entryCount: entries.length,
    totalDebits,
    totalCredits,
    variance: totalDebits - totalCredits,
    balanced: totalDebits === totalCredits,
  };
}

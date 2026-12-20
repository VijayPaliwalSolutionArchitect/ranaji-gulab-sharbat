import { prisma } from "@/server/db";
import { formatINR } from "@/lib/format";

export interface AssistantCitation {
  title: string;
  sourcePath: string;
  category: string;
}

export interface AssistantReply {
  answer: string;
  citations: AssistantCitation[];
  escalated: boolean;
  confidence: "HIGH" | "MEDIUM" | "LOW" | "SAFETY_ESCALATION";
  suggestedPrompts: string[];
}

const DEFAULT_SUGGESTIONS = [
  "How do I serve Chaitri Gulab with milk or water?",
  "Does it contain added sugar?",
  "What is the shelf life and storage advice?",
  "How can a hotel request a tasting kit?",
];

// Safety, medical, allergen and recall guardrails (PRD §8.4)
const SAFETY_PATTERNS =
  /\b(allerg|anaphylax|gluten|nut\b|dairy|lactose|contaminat|mold|mould|poison|sick|vomit|rash|reaction|pregnan|diabet|medic|cure|treat|therapeut|blood pressure|immunity|disease|recall|bad smell|swollen)\b/i;

const ORDER_PATTERNS = /\b(my order|order status|where is my|track my order|rnj-\d+)\b/i;

const STOP_WORDS = new Set([
  "the", "and", "for", "with", "that", "this", "from", "your", "about",
  "what", "when", "where", "which", "how", "can", "does", "will", "have",
  "has", "are", "you", "they", "them", "into", "just", "please", "tell",
  "me", "give", "know", "want", "like", "any", "some", "much", "many",
]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !STOP_WORDS.has(w));
}

/**
 * Grounded Product Assistant using ONLY approved KnowledgeDocument entries.
 * - Never invents nutrition facts, health benefits, shelf life, or stock.
 * - Escalates allergy, medical, contamination, and recall queries immediately.
 * - Order lookup requires authenticated owner check on the server.
 */
export async function answerAssistantMessage(params: {
  question: string;
  userId?: string | null;
}): Promise<AssistantReply> {
  const question = params.question.trim();
  const supportEmail = process.env.SUPPORT_EMAIL || "care@ranaji.example";

  // 1) Safety / Medical / Allergen / Recall guardrail
  if (SAFETY_PATTERNS.test(question)) {
    return {
      answer: `For allergen assurances, food-safety concerns, adverse reactions, batch recalls, or health/medical questions, I cannot provide automated advice. Chaitri Gulab makes no health or therapeutic claims, and allergen declarations must always be read directly on the physical bottle label. Please escalate this directly to our team at ${supportEmail} or visit the Contact page.`,
      citations: [
        {
          title: "Food Label & Safety Disclosures",
          sourcePath: "/food-information",
          category: "SAFETY",
        },
        { title: "Contact Support", sourcePath: "/contact", category: "SAFETY" },
      ],
      escalated: true,
      confidence: "SAFETY_ESCALATION",
      suggestedPrompts: [
        "How do I trace my bottle batch?",
        "Contact support team",
      ],
    };
  }

  // 2) Authenticated order lookup (server-side owner check)
  if (ORDER_PATTERNS.test(question)) {
    if (!params.userId) {
      return {
        answer:
          "For your privacy, I can only look up order details after you sign in to your RANAJI account. Please sign in and ask again, or visit your Account Orders page.",
        citations: [
          { title: "Customer Account", sourcePath: "/account/orders", category: "SHIPPING" },
          { title: "Sign In", sourcePath: "/login", category: "SHIPPING" },
        ],
        escalated: false,
        confidence: "HIGH",
        suggestedPrompts: ["What are your shipping timelines?", "How do returns work?"],
      };
    }

    const orderNumMatch = question.match(/RNJ-\d{6}-\d{4}/i)?.[0]?.toUpperCase();
    const order = await prisma.order.findFirst({
      where: {
        userId: params.userId,
        ...(orderNumMatch ? { orderNumber: orderNumMatch } : {}),
      },
      orderBy: { placedAt: "desc" },
      include: { items: true },
    });

    if (!order) {
      return {
        answer: orderNumMatch
          ? `I could not find order ${orderNumMatch} under your signed-in account. Please verify the order number or reach out to ${supportEmail}.`
          : "You do not have any orders placed under this account yet. You can explore the collection in our Shop.",
        citations: [{ title: "Shop Collection", sourcePath: "/shop", category: "SHIPPING" }],
        escalated: Boolean(orderNumMatch),
        confidence: orderNumMatch ? "MEDIUM" : "HIGH",
        suggestedPrompts: ["How do I serve Chaitri Gulab?", "What pack sizes are planned?"],
      };
    }

    const itemSummary = order.items
      .map((i) => `${i.quantity}× ${i.productNameSnapshot} (${i.variantLabelSnapshot})`)
      .join(", ");

    return {
      answer: `Your ${orderNumMatch ? "order" : "latest order"} ${order.orderNumber} is currently **${order.status}** (payment: ${order.paymentStatus}). Items: ${itemSummary}. Total: ${formatINR(order.grandTotalPaise)}.`,
      citations: [
        { title: `Order ${order.orderNumber}`, sourcePath: `/account/orders/${order.id}`, category: "SHIPPING" },
      ],
      escalated: false,
      confidence: "HIGH",
      suggestedPrompts: ["What is the return policy?", "How do I trace my bottle?"],
    };
  }

  // 3) Retrieve from approved KnowledgeDocument entries
  const docs = await prisma.knowledgeDocument.findMany({
    where: { status: "APPROVED" },
  });

  const qTokens = tokenize(question);
  const scored = docs
    .map((doc) => {
      const hayTitle = doc.title.toLowerCase();
      const hayBody = `${doc.category} ${doc.content}`.toLowerCase();
      let score = 0;
      for (const tok of qTokens) {
        if (hayTitle.includes(tok)) score += 4;
        if (hayBody.includes(tok)) score += 2;
      }
      // Bonus exact phrase hint
      if (question.toLowerCase().includes("milk") && hayBody.includes("milk")) score += 4;
      if (question.toLowerCase().includes("water") && hayBody.includes("water")) score += 4;
      if (question.toLowerCase().includes("sugar") && hayBody.includes("sugar")) score += 5;
      if (question.toLowerCase().includes("shelf") && hayBody.includes("shelf")) score += 5;
      if ((question.toLowerCase().includes("hotel") || question.toLowerCase().includes("bulk")) && doc.category === "HOSPITALITY") score += 6;
      if ((question.toLowerCase().includes("trace") || question.toLowerCase().includes("qr") || question.toLowerCase().includes("batch")) && hayBody.includes("batch")) score += 5;
      if ((question.toLowerCase().includes("price") || question.toLowerCase().includes("cost")) && hayBody.includes("999")) score += 5;
      if (question.toLowerCase().includes("khas") && hayBody.includes("khas")) score += 6;
      return { doc, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 2);

  if (scored.length === 0) {
    return {
      answer: `I only answer from RANAJI's approved product knowledge base, and I do not have a verified answer for that question yet. Please ask about serving ratios, added sugar, shelf life, storage, hospitality samples, or bottle tracing — or contact ${supportEmail} for human assistance.`,
      citations: [{ title: "FAQ", sourcePath: "/faq", category: "STORY" }],
      escalated: true,
      confidence: "LOW",
      suggestedPrompts: DEFAULT_SUGGESTIONS,
    };
  }

  const topDocs = scored.map((s) => s.doc);
  const citations: AssistantCitation[] = topDocs.map((d) => ({
    title: d.title,
    sourcePath: d.sourcePath,
    category: d.category,
  }));

  // Optional server-side OpenAI synthesis grounded STRICTLY in approved docs
  const apiKey = process.env.OPENAI_API_KEY;
  if (process.env.AI_PROVIDER === "openai" && apiKey) {
    try {
      const contextBlock = topDocs
        .map((d) => `Source: ${d.title} (${d.sourcePath})\n${d.content}`)
        .join("\n\n---\n\n");
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: process.env.OPENAI_MODEL || "gpt-4o-mini",
          temperature: 0.2,
          max_tokens: 260,
          messages: [
            {
              role: "system",
              content:
                "You are the RANAJI product assistant. Answer ONLY using the provided approved sources. Never invent nutrition values, health/medical benefits, prices, or shelf life. Keep answers concise, warm, and factual. If unsure, ask the user to contact support.",
            },
            {
              role: "user",
              content: `Approved Sources:\n${contextBlock}\n\nQuestion: ${question}`,
            },
          ],
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as {
          choices?: Array<{ message?: { content?: string } }>;
        };
        const text = data.choices?.[0]?.message?.content?.trim();
        if (text) {
          return {
            answer: text,
            citations,
            escalated: false,
            confidence: "HIGH",
            suggestedPrompts: DEFAULT_SUGGESTIONS,
          };
        }
      }
    } catch {
      // Gracefully fall back to deterministic approved-KB response
    }
  }

  const answer =
    topDocs.length === 1
      ? topDocs[0].content
      : `${topDocs[0].content}\n\nRelated note (${topDocs[1].title}): ${topDocs[1].content}`;

  return {
    answer,
    citations,
    escalated: false,
    confidence: scored[0].score >= 6 ? "HIGH" : "MEDIUM",
    suggestedPrompts: DEFAULT_SUGGESTIONS,
  };
}

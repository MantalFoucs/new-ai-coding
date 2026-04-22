import { parseIntent } from "./intent.js";
import { decideRisk } from "./risk.js";
import { evaluateDissatisfaction } from "./dissatisfaction.js";
import { appendTurn, getSession, pushDissatisfactionSignal } from "../storage/session-store.js";
import { writeChatLog } from "../storage/event-log.js";
import { generateReply } from "../ai/responder.js";
import { reviewReply } from "../ai/reviewer.js";
import { buildHandoffMessage } from "../services/handoff.js";

export async function handleChatReply({ sessionId, userId, message, services, aiClient }) {
  const session = getSession(sessionId);
  const history = session.turns.slice(-6).map((turn) => ({
    role: turn.role,
    content: turn.content,
  }));

  const parsedIntent = parseIntent({ message, history: session.turns });
  const riskDecision = decideRisk(parsedIntent, message);
  const businessContext = await buildBusinessContext({ message, parsedIntent, services });

  let firstReply = "";
  let firstReview = null;
  let finalReply = "";
  let finalReview = null;

  if (riskDecision.shouldTransferHuman) {
    finalReply = buildHandoffMessage(riskDecision.reason);
    finalReview = { passed: true, score: 100, issues: [], rewriteAdvice: "" };
  } else {
    firstReply = await generateReply(
      { userMessage: message, history, parsedIntent, businessContext, riskDecision },
      aiClient
    );
    firstReview = await reviewReply(
      { userMessage: message, reply: firstReply, businessContext, riskDecision },
      aiClient
    );

    if (!firstReview.passed || firstReview.score < 80 || firstReview.issues.length > 0) {
      const secondReply = await generateReply(
        {
          userMessage: message,
          history,
          parsedIntent,
          businessContext,
          riskDecision,
          rewriteAdvice: firstReview.rewriteAdvice,
        },
        aiClient
      );
      const secondReview = await reviewReply(
        { userMessage: message, reply: secondReply, businessContext, riskDecision },
        aiClient
      );

      if (secondReview.passed || secondReview.score >= firstReview.score) {
        finalReply = secondReply;
        finalReview = secondReview;
      } else {
        finalReply = firstReply;
        finalReview = firstReview;
      }
    } else {
      finalReply = firstReply;
      finalReview = firstReview;
    }
  }

  const dissatisfactionState = evaluateDissatisfaction({
    session,
    message,
    parsedIntent,
    reviewResult: finalReview,
  });

  const shouldTransferHuman =
    riskDecision.shouldTransferHuman || dissatisfactionState.shouldTransferHuman;
  const handoffReason = shouldTransferHuman
    ? dissatisfactionState.reason || riskDecision.reason || "达到人工转接条件"
    : undefined;

  if (shouldTransferHuman) {
    finalReply = buildHandoffMessage(handoffReason);
    pushDissatisfactionSignal(sessionId, handoffReason);
  }

  appendTurn(sessionId, {
    role: "user",
    content: message,
    parsedIntent,
    createdAt: new Date().toISOString(),
  });
  appendTurn(sessionId, {
    role: "assistant",
    content: finalReply,
    parsedIntent,
    createdAt: new Date().toISOString(),
  });

  const log = {
    sessionId,
    userId,
    userMessage: message,
    parsedIntent,
    riskDecision,
    businessContext,
    firstReply,
    firstReview,
    finalReply,
    finalScore: finalReview?.score || 0,
    transferredToHuman: shouldTransferHuman,
    transferReason: handoffReason,
    userFeedback: "none",
    createdAt: new Date().toISOString(),
  };
  writeChatLog(log);

  return {
    reply: finalReply,
    qualityScore: finalReview?.score || 0,
    transferredToHuman: shouldTransferHuman,
    handoffReason,
    riskFlags: finalReview?.issues || [],
    parsedIntent,
    riskDecision,
    businessContext,
  };
}

async function buildBusinessContext({ message, parsedIntent, services }) {
  const knowledge = services.knowledge.searchKnowledge(message, parsedIntent.intent);
  const orderId =
    parsedIntent.extracted.orderHint ||
    services.orders.searchOrdersByProductName(parsedIntent.extracted.productName || "")[0]?.orderId ||
    services.orders.getRecentOrders()[0]?.orderId;

  const order = orderId ? services.orders.getOrderById(orderId) : null;
  const logistics = orderId ? services.logistics.getLogisticsByOrderId(orderId) : null;
  const aftersale = orderId ? services.aftersale.getAftersaleByOrderId(orderId) : null;

  return {
    knowledge,
    orders: parsedIntent.requiresOrder
      ? (order ? [normalizeOrder(order)] : services.orders.getRecentOrders().map(normalizeOrder))
      : undefined,
    logistics:
      parsedIntent.intent === "logistics" || parsedIntent.intent === "order_issue"
        ? normalizeLogistics(logistics)
        : undefined,
    aftersale:
      ["refund", "return_goods", "after_sale"].includes(parsedIntent.intent)
        ? aftersale || undefined
        : undefined,
  };
}

function normalizeOrder(order) {
  return {
    orderId: order.orderId,
    createdAt: order.createdAt,
    status: order.statusText,
    shopName: order.shopName,
    items: order.items,
  };
}

function normalizeLogistics(logistics) {
  if (!logistics) return undefined;
  return {
    orderId: logistics.orderId,
    status: logistics.status,
    timeline: logistics.timeline.map((item) => ({ time: item.time, desc: item.desc })),
    estimatedArrival: logistics.estimatedArrival,
  };
}

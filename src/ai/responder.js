import { buildResponderPrompt } from "./prompts.js";

export async function generateReply(input, aiClient) {
  const prompt = buildResponderPrompt(input);
  const aiText = await aiClient.callText(prompt);

  if (aiText) {
    return sanitizeReply(aiText);
  }

  return buildFallbackReply(input);
}

function sanitizeReply(text) {
  return text
    .replace(/[*#`>-]/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function buildFallbackReply({ userMessage, parsedIntent, businessContext, riskDecision, rewriteAdvice }) {
  const order = businessContext.orders?.[0];
  const logistics = businessContext.logistics;
  const aftersale = businessContext.aftersale;
  const knowledge = businessContext.knowledge;

  if (riskDecision.level === "L4") {
    return "这个问题已经超出机器人可以安全处理的范围，我先帮你转接人工客服，会有专人继续跟进。";
  }

  if (parsedIntent.intent === "logistics" && logistics) {
    return `我帮你查到了，这笔订单目前状态是${logistics.status}，承运商是${logistics.carrier}，预计送达时间是${logistics.estimatedArrival}。如果你愿意，我也可以继续把最新物流节点整理给你。`;
  }

  if ((parsedIntent.intent === "refund" || parsedIntent.intent === "after_sale") && aftersale && order) {
    return `这笔订单目前${aftersale.status}，原因是${aftersale.reason}。如果你现在就要处理，建议先从订单详情页进入售后入口提交申请，我也可以继续帮你确认下一步。`;
  }

  if (knowledge?.hit) {
    return `${knowledge.content} 如果你希望我结合你的订单继续判断，也可以把订单号发给我，我接着帮你看。`;
  }

  if (order) {
    return `我先帮你定位到最近相关订单了，是${order.items[0].productName}，当前状态为${order.statusText}。如果你想继续查物流、退款、发票或售后，我可以直接接着处理。`;
  }

  const rewriteHint = rewriteAdvice ? `我已经根据评审意见做了收敛处理。` : "";
  return `${rewriteHint}我理解你现在主要想解决的是“${userMessage}”。如果问题涉及订单或售后，建议你先提供订单号或让我直接帮你匹配最近订单，这样我能给到更准确的结论。`;
}

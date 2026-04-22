export function decideRisk(parsedIntent, message) {
  const text = String(message || "");

  if (
    parsedIntent.intent === "complaint" ||
    /赔偿|纠纷|法务|起诉|我要人工|别机器人/.test(text)
  ) {
    return {
      level: "L4",
      allowFreeform: false,
      requireOrderBinding: true,
      shouldTransferHuman: true,
      reason: "命中投诉、赔偿或明确人工诉求",
    };
  }

  if (["logistics", "refund", "return_goods", "after_sale", "order_issue"].includes(parsedIntent.intent)) {
    return {
      level: "L3",
      allowFreeform: true,
      requireOrderBinding: true,
      shouldTransferHuman: false,
      reason: "涉及具体订单、物流或售后状态，事实必须来自业务系统",
    };
  }

  if (["invoice", "coupon_or_verification", "platform_rule"].includes(parsedIntent.intent)) {
    return {
      level: "L2",
      allowFreeform: true,
      requireOrderBinding: parsedIntent.intent === "invoice",
      shouldTransferHuman: false,
      reason: "结论应基于知识库或规则配置",
    };
  }

  return {
    level: "L1",
    allowFreeform: true,
    requireOrderBinding: false,
    shouldTransferHuman: false,
    reason: "一般咨询，可自然表达",
  };
}

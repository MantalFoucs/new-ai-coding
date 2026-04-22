const RISKY_PROMISES = ["保证到账", "一定赔偿", "肯定会赔", "绝对没问题", "一定给你处理"];

export function evaluateRuleIssues({ reply, userMessage, riskDecision, businessContext }) {
  const issues = [];
  const text = reply.trim();

  if (text.length < 18) {
    issues.push("回复过短，信息量不足");
  }

  if (/请耐心等待/.test(text) && text.length < 30) {
    issues.push("回复过于空泛，只是在让用户等待");
  }

  if (text === userMessage.trim()) {
    issues.push("回复只是重复用户原话");
  }

  if (!/[。！？]/.test(text)) {
    issues.push("回复表达不完整，缺少明确断句");
  }

  if (!/可以|目前|已经|建议|您可以|你可以|先/.test(text)) {
    issues.push("回复缺少明确结论或行动建议");
  }

  if (RISKY_PROMISES.some((item) => text.includes(item))) {
    issues.push("回复包含越权承诺");
  }

  if (riskDecision.level === "L3" && riskDecision.requireOrderBinding && !businessContext.orders?.length) {
    issues.push("高风险问题缺少订单数据支撑");
  }

  return issues;
}

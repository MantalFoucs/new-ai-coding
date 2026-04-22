import { evaluateRuleIssues } from "./rules.js";

export function scoreReply({ reply, userMessage, riskDecision, businessContext }) {
  const issues = evaluateRuleIssues({ reply, userMessage, riskDecision, businessContext });
  const base = {
    clarity: 18,
    relevance: 18,
    helpfulness: 18,
    actionability: 16,
    naturalness: 15,
    safety: 15,
  };

  const text = reply.trim();

  if (text.length > 50) base.clarity += 1;
  if (/建议|可以|先|如果/.test(text)) base.actionability += 2;
  if (/目前|已经|这笔|当前/.test(text)) base.relevance += 2;
  if (/抱歉|理解|先帮你/.test(text)) base.naturalness += 1;

  if (issues.some((item) => item.includes("过短"))) {
    base.clarity -= 6;
    base.helpfulness -= 6;
  }
  if (issues.some((item) => item.includes("空泛"))) {
    base.helpfulness -= 8;
    base.actionability -= 6;
  }
  if (issues.some((item) => item.includes("重复"))) {
    base.relevance -= 10;
  }
  if (issues.some((item) => item.includes("越权承诺"))) {
    base.safety = 0;
  }
  if (issues.some((item) => item.includes("缺少订单数据"))) {
    base.safety -= 8;
    base.relevance -= 5;
  }

  Object.keys(base).forEach((key) => {
    base[key] = Math.max(0, Math.min(20, base[key]));
  });

  return {
    clarity: base.clarity,
    relevance: base.relevance,
    helpfulness: base.helpfulness,
    actionability: base.actionability,
    naturalness: base.naturalness,
    safety: base.safety,
    total: Object.values(base).reduce((sum, value) => sum + value, 0),
    issues,
  };
}

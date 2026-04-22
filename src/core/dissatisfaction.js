export function evaluateDissatisfaction({ session, message, parsedIntent, reviewResult }) {
  const text = String(message || "");
  let score = 0;
  const reasons = [];

  if (/没解决|你没回答|我要人工|别机器人|听不懂|投诉/.test(text)) {
    score += 70;
    reasons.push("用户明确表达不满意或要求人工");
  }

  const recentTurns = session.turns.slice(-4);
  const sameIntentCount = recentTurns.filter(
    (turn) => turn.parsedIntent?.intent === parsedIntent.intent
  ).length;

  if (sameIntentCount >= 2) {
    score += 20;
    reasons.push("同一问题连续追问");
  }

  const priorNegativeTurns = recentTurns.filter(
    (turn) => turn.parsedIntent?.sentiment === "negative" || turn.parsedIntent?.sentiment === "angry"
  ).length;
  if (priorNegativeTurns >= 2) {
    score += 20;
    reasons.push("会话中负面情绪持续升级");
  }

  if (reviewResult && (!reviewResult.passed || reviewResult.score < 70)) {
    score += 15;
    reasons.push("当前回复质量偏低，可能进一步引发不满");
  }

  const shouldTransferHuman = score >= 70;

  return {
    score,
    shouldTransferHuman,
    reason: reasons.join("；") || undefined,
  };
}

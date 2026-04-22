import { buildReviewerPrompt } from "./prompts.js";
import { scoreReply } from "../quality/scorer.js";

export async function reviewReply(input, aiClient) {
  const ruleScore = scoreReply(input);
  const aiResult = await aiClient.callJson(buildReviewerPrompt(input));

  const mergedScore = aiResult?.score
    ? Math.round((aiResult.score + ruleScore.total) / 2)
    : ruleScore.total;

  const issues = [...new Set([...(aiResult?.issues || []), ...ruleScore.issues])];
  const passed = Boolean(aiResult?.passed ?? mergedScore >= 80) && !issues.some((item) => item.includes("越权承诺"));

  return {
    passed,
    score: mergedScore,
    issues,
    rewriteAdvice:
      aiResult?.rewriteAdvice ||
      buildRewriteAdvice({ issues, score: mergedScore }),
  };
}

function buildRewriteAdvice({ issues, score }) {
  if (score >= 80 && issues.length === 0) {
    return "";
  }

  if (issues.length === 0) {
    return "请给出更明确结论，减少空泛表达，并补上下一步建议。";
  }

  return `请重点修正这些问题：${issues.join("；")}。要求更直接回答问题，避免模板感。`;
}

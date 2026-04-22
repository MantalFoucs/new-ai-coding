import { knowledgeArticles } from "./mock-data.js";

export function searchKnowledge(message = "", intent = "unknown") {
  const text = message.toLowerCase();
  const hit =
    knowledgeArticles.find((article) => {
      const keywordHit = article.keywords.some((keyword) => text.includes(keyword.toLowerCase()));
      return keywordHit || article.intent === intent;
    }) || null;

  if (!hit) {
    return { hit: false };
  }

  return {
    hit: true,
    title: hit.title,
    content: hit.content,
  };
}

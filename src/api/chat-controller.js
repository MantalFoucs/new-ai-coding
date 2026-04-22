import { handleChatReply } from "../core/orchestrator.js";

export function createChatController({ services, aiClient }) {
  return async function chatController(req, res) {
    const { sessionId = `session_${Date.now()}`, userId = "guest", message = "" } = req.body || {};

    if (!message.trim()) {
      return res.status(400).json({ error: "message is required" });
    }

    try {
      const result = await handleChatReply({
        sessionId,
        userId,
        message,
        services,
        aiClient,
      });

      return res.json(result);
    } catch (error) {
      console.error("chat reply error:", error.response?.data || error.message);
      return res.status(500).json({
        reply: "我这边暂时没法稳定处理这个问题，先帮你转人工客服继续跟进。",
        qualityScore: 0,
        transferredToHuman: true,
        handoffReason: "系统处理异常",
      });
    }
  };
}

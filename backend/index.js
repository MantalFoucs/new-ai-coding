import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { createAiClient } from "../src/ai/client.js";
import { createChatController } from "../src/api/chat-controller.js";
import * as ordersService from "../src/services/orders.js";
import * as logisticsService from "../src/services/logistics.js";
import * as aftersaleService from "../src/services/aftersale.js";
import * as knowledgeService from "../src/services/knowledge.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DIST_DIR = path.join(__dirname, "../frontend/dist");
const PORT = Number(process.env.PORT || 3001);

const services = {
  orders: ordersService,
  logistics: logisticsService,
  aftersale: aftersaleService,
  knowledge: knowledgeService,
};

const aiClient = createAiClient({
  apiKey: process.env.DASHSCOPE_API_KEY || "",
  baseUrl:
    process.env.DASHSCOPE_BASE_URL || "https://dashscope.aliyuncs.com/compatible-mode/v1",
  model: process.env.QWEN_MODEL || "qwen3-max",
});

const app = express();
app.use(cors());
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));

app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    model: process.env.QWEN_MODEL || "qwen3-max",
    hasApiKey: Boolean(process.env.DASHSCOPE_API_KEY),
    port: PORT,
  });
});

app.get("/api/dashboard", (_req, res) => {
  const recentOrders = services.orders.getRecentOrders();
  const coupons = aftersaleService.getCoupons();
  const withdraw = aftersaleService.getProgress("withdraw");

  res.json({
    hero: {
      title: "智能客服回复引擎",
      subtitle: "自然表达、事实受控、质量评审、自动转人工，按完整链路驱动客服回复。",
    },
    highlights: [
      { label: "最近订单", value: `${recentOrders.length}` },
      { label: "可用优惠券", value: `${coupons.filter((item) => item.status === "available").length}` },
      { label: "提现状态", value: withdraw?.status || "--" },
    ],
    recentOrders,
    progress: withdraw,
    recommendedPrompts: [
      "退款什么时候到账？",
      "帮我看看最近订单",
      "物流到哪了",
      "我要人工",
    ],
  });
});

app.get("/api/orders", (req, res) => {
  res.json(services.orders.getOrders({ purpose: req.query.purpose || "" }));
});

app.get("/api/logistics/:orderId", (req, res) => {
  const logistics = services.logistics.getLogisticsByOrderId(req.params.orderId);
  if (!logistics) {
    return res.status(404).json({ error: "Logistics not found" });
  }

  return res.json({
    status: logistics.status,
    carrier: logistics.carrier,
    trackingNumber: logistics.trackingNumber,
    estimatedArrival: logistics.estimatedArrival,
    events: logistics.timeline.map((item) => ({
      time: item.time,
      description: item.desc,
      location: item.location,
    })),
  });
});

app.get("/api/progress/:type", (req, res) => {
  const progress = aftersaleService.getProgress(req.params.type);
  if (!progress) {
    return res.status(404).json({ error: "Progress not found" });
  }
  return res.json(progress);
});

app.get("/api/coupons", (_req, res) => {
  return res.json(aftersaleService.getCoupons());
});

const chatController = createChatController({ services, aiClient });
app.post("/api/chat/reply", chatController);
app.post("/api/chat", async (req, res) => {
  const messages = Array.isArray(req.body.messages) ? req.body.messages : [];
  const lastMessage = messages[messages.length - 1]?.content || "";
  req.body = {
    sessionId: req.body.sessionId || `legacy_${Date.now()}`,
    userId: req.body.userId || "legacy-user",
    message: lastMessage,
  };
  return chatController(req, res);
});

if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
  app.get("*", (req, res, next) => {
    if (req.path.startsWith("/api/")) {
      return next();
    }
    return res.sendFile(path.join(DIST_DIR, "index.html"));
  });
}

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`Qwen model: ${process.env.QWEN_MODEL || "qwen3-max"}`);
  console.log(`DashScope key loaded: ${process.env.DASHSCOPE_API_KEY ? "yes" : "no"}`);
});

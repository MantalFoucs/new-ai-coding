import { HIGH_RISK_INTENTS } from "./types.js";

const intentKeywords = {
  product_consult: ["材质", "口感", "规格", "适合", "好吃吗", "商品怎么样"],
  platform_rule: ["规则", "多久", "时效", "怎么操作", "怎么用", "发货范围"],
  logistics: ["物流", "快递", "到哪", "发货", "包裹", "配送"],
  refund: ["退款", "退钱", "退款什么时候到账"],
  return_goods: ["退货", "寄回", "退回商品"],
  after_sale: ["售后", "补发", "坏了", "有问题"],
  order_issue: ["订单", "取消订单", "查订单", "下单记录"],
  invoice: ["发票", "开票"],
  coupon_or_verification: ["优惠券", "折扣", "核销", "验证码"],
  service_booking: ["预约", "上门", "服务时间"],
  complaint: ["投诉", "赔偿", "纠纷", "差评", "人工", "别机器人"],
  small_talk: ["你好", "在吗", "谢谢", "hi", "hello"],
};

const angrySignals = ["没解决", "你没回答", "我要人工", "别机器人", "听不懂", "我要投诉", "太差了"];

export function parseIntent({ message, history = [] }) {
  const text = String(message || "").trim();
  const lowered = text.toLowerCase();

  const matched = Object.entries(intentKeywords)
    .map(([intent, keywords]) => ({
      intent,
      hitCount: keywords.filter((keyword) => lowered.includes(keyword.toLowerCase())).length,
    }))
    .filter((item) => item.hitCount > 0)
    .sort((a, b) => b.hitCount - a.hitCount);

  const primary = matched[0]?.intent || "unknown";
  const orderHint = text.match(/QJL\d{11,}/)?.[0];
  const timeHint = text.match(/今天|明天|昨天|现在|多久|几天|几小时/)?.[0];
  const sentiment = angrySignals.some((item) => text.includes(item))
    ? "angry"
    : /不行|没有|失败|慢|问题|异常/.test(text)
      ? "negative"
      : /谢谢|好的|可以/.test(text)
        ? "positive"
        : "neutral";

  const requiresOrder =
    HIGH_RISK_INTENTS.has(primary) ||
    ["refund", "return_goods", "after_sale", "logistics", "order_issue", "invoice"].includes(primary);

  const previousIntent = history.at(-1)?.parsedIntent?.intent;
  const multiIntent = matched.length > 1;
  const confidence = matched[0] ? Math.min(0.98, 0.55 + matched[0].hitCount * 0.12) : 0.32;

  return {
    intent: primary,
    confidence,
    requiresOrder,
    sentiment,
    multiIntent,
    extracted: {
      timeHint,
      orderHint,
      productName: extractProductHint(text),
      issueType: extractIssueType(text),
      sceneHint: previousIntent && previousIntent !== primary ? `${previousIntent}->${primary}` : undefined,
    },
  };
}

function extractProductHint(text) {
  const candidates = ["冰糖橙", "苹果", "车厘子", "贵妃芒", "优惠券", "发票"];
  return candidates.find((item) => text.includes(item));
}

function extractIssueType(text) {
  if (/到账|退款/.test(text)) return "refund_progress";
  if (/物流|快递/.test(text)) return "logistics_progress";
  if (/发票|开票/.test(text)) return "invoice";
  if (/投诉|赔偿/.test(text)) return "complaint";
  return undefined;
}

export const INTENTS = [
  "product_consult",
  "platform_rule",
  "logistics",
  "refund",
  "return_goods",
  "after_sale",
  "order_issue",
  "invoice",
  "coupon_or_verification",
  "service_booking",
  "complaint",
  "small_talk",
  "unknown",
];

export const RISK_LEVELS = ["L1", "L2", "L3", "L4"];

export const HIGH_RISK_INTENTS = new Set([
  "logistics",
  "refund",
  "return_goods",
  "after_sale",
  "order_issue",
  "invoice",
]);

export const HANDOFF_REPLY =
  "这个问题需要人工客服进一步帮你处理，我先帮你转接过去，会有专人跟进你这个情况。";

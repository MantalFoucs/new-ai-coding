export const mockOrders = [
  {
    orderId: "QJL98765432101",
    createdAt: "2026-04-20 09:12",
    status: "delivered",
    statusText: "已签收",
    shopName: "群接龙水果旗舰店",
    price: 49.9,
    summary: "果肉细嫩，适合家庭日常鲜食。",
    items: [{ itemId: "ITEM-001", productName: "云南高山冰糖橙 5斤装", quantity: 1 }],
    expressNo: "SF1234567890",
    image:
      "https://images.unsplash.com/photo-1547514701-42782101795e?auto=format&fit=crop&w=900&q=80",
  },
  {
    orderId: "QJL98765432102",
    createdAt: "2026-04-21 14:26",
    status: "shipping",
    statusText: "运输中",
    shopName: "群接龙水果旗舰店",
    price: 89,
    summary: "本周热销款，当前包裹已进入末端派送网络。",
    items: [{ itemId: "ITEM-002", productName: "新疆阿克苏苹果 10斤装", quantity: 1 }],
    expressNo: "YT9876543210",
    image:
      "https://images.unsplash.com/photo-1567306226416-28f0efdc88ce?auto=format&fit=crop&w=900&q=80",
  },
  {
    orderId: "QJL98765432103",
    createdAt: "2026-04-22 10:08",
    status: "pending",
    statusText: "待发货",
    shopName: "海外精选馆",
    price: 128,
    summary: "海外直采商品，需要额外备货时间。",
    items: [{ itemId: "ITEM-003", productName: "智利车厘子 2斤装", quantity: 1 }],
    expressNo: "",
    image:
      "https://images.unsplash.com/photo-1528825871115-3581a5387919?auto=format&fit=crop&w=900&q=80",
  },
  {
    orderId: "QJL98765432104",
    createdAt: "2026-04-15 11:40",
    status: "completed",
    statusText: "已完成",
    shopName: "热带水果自营店",
    price: 68,
    summary: "可再次购买，也支持电子发票申请。",
    items: [{ itemId: "ITEM-004", productName: "海南贵妃芒 5斤装", quantity: 1 }],
    expressNo: "ZTO1234512345",
    image:
      "https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&w=900&q=80",
  },
];

export const mockLogistics = {
  QJL98765432101: {
    orderId: "QJL98765432101",
    status: "已签收",
    carrier: "顺丰速运",
    trackingNumber: "SF1234567890",
    estimatedArrival: "2026-04-20",
    timeline: [
      { time: "2026-04-20 14:30", desc: "包裹已签收，签收人本人", location: "上海市徐汇区" },
      { time: "2026-04-20 10:15", desc: "快件派送中", location: "上海市徐汇区网点" },
      { time: "2026-04-19 22:30", desc: "到达上海转运中心", location: "上海市" },
    ],
  },
  QJL98765432102: {
    orderId: "QJL98765432102",
    status: "运输中",
    carrier: "圆通速递",
    trackingNumber: "YT9876543210",
    estimatedArrival: "2026-04-23",
    timeline: [
      { time: "2026-04-22 09:10", desc: "包裹离开分拨中心", location: "郑州市" },
      { time: "2026-04-21 23:20", desc: "包裹到达分拨中心", location: "西安市" },
      { time: "2026-04-21 16:00", desc: "商家已发货", location: "新疆阿克苏市" },
    ],
  },
  QJL98765432103: {
    orderId: "QJL98765432103",
    status: "待发货",
    carrier: "中通快递",
    trackingNumber: "--",
    estimatedArrival: "2026-04-25",
    timeline: [
      { time: "2026-04-22 11:00", desc: "订单已支付，等待备货", location: "平台仓配中心" },
    ],
  },
};

export const mockAftersale = {
  QJL98765432101: {
    orderId: "QJL98765432101",
    itemId: "ITEM-001",
    eligible: true,
    status: "可申请售后",
    reason: "订单已签收，仍在售后申请时效内。",
  },
  QJL98765432102: {
    orderId: "QJL98765432102",
    itemId: "ITEM-002",
    eligible: true,
    status: "可申请退款",
    reason: "订单正在运输中，可根据页面入口发起退款申请。",
  },
  QJL98765432103: {
    orderId: "QJL98765432103",
    itemId: "ITEM-003",
    eligible: true,
    status: "可取消订单",
    reason: "商品尚未发货，可以优先尝试取消。",
  },
};

export const mockProgress = {
  withdraw: {
    status: "审核中",
    step: "风控复核",
    currentStep: 2,
    totalSteps: 4,
    amount: "¥2,850.00",
    method: "招商银行尾号 8888",
    estimated: "1-2 个工作日到账",
  },
  refund: {
    status: "商家处理中",
    step: "等待商家审核",
    currentStep: 2,
    totalSteps: 4,
    amount: "¥89.00",
    orderId: "QJL98765432102",
    estimated: "1-3 个工作日",
  },
  invoice: {
    status: "已开具",
    step: "已发送至邮箱",
    currentStep: 4,
    totalSteps: 4,
    orderId: "QJL98765432101",
    estimated: "已完成",
    email: "user@example.com",
  },
};

export const mockCoupons = [
  { id: 1, name: "鲜果新人券", discount: "满59减10", expire: "2026-05-10", status: "available" },
  { id: 2, name: "运费减免券", discount: "满99减12", expire: "2026-05-05", status: "available" },
  { id: 3, name: "会员专享券", discount: "满199减30", expire: "2026-05-20", status: "available" },
  { id: 4, name: "已使用优惠券", discount: "满39减5", expire: "2026-04-18", status: "used" },
];

export const knowledgeArticles = [
  {
    id: "refund-arrival",
    title: "退款到账规则",
    intent: "platform_rule",
    keywords: ["退款多久到账", "退款什么时候到账", "退款时间", "到账多久"],
    content:
      "普通退款在审核通过后一般 1 到 3 个工作日原路退回，具体到账时间取决于支付渠道和银行处理速度。",
  },
  {
    id: "invoice-rule",
    title: "发票申请说明",
    intent: "invoice",
    keywords: ["发票", "开票", "电子发票"],
    content:
      "订单完成后可申请电子发票，通常提交信息并审核通过后即可开具，纸质发票需要按商家规则处理。",
  },
  {
    id: "coupon-rule",
    title: "优惠券规则",
    intent: "coupon_or_verification",
    keywords: ["优惠券", "折扣", "券怎么用"],
    content:
      "优惠券通常需要满足门槛金额才可使用，下单页会自动展示可用券和抵扣金额，过期后无法补发。",
  },
  {
    id: "shipping-range",
    title: "发货与配送说明",
    intent: "platform_rule",
    keywords: ["发货范围", "配送", "多久发货", "发货时间"],
    content:
      "现货商品一般会在 24 小时内发货，预售或海外直采商品会以商品页标注时效为准，偏远地区可能会略有延迟。",
  },
];

import { useEffect, useMemo, useRef, useState } from "react";

const quickActions = [
  "退款什么时候到账？",
  "帮我看看最近订单",
  "物流到哪了",
  "我要开发票",
  "我要人工",
];

const sessionId = `web_${Date.now()}`;
const userId = "demo_user";

const initialMessage = {
  id: "welcome",
  role: "assistant",
  text:
    "你好，这里是智能客服回复引擎演示台。我会先识别意图和风险，再取业务数据生成回复，并经过质量评审后再返回给你。如果连续不满意，也会自动转人工。",
  qualityScore: 100,
  transferredToHuman: false,
};

function App() {
  const [dashboard, setDashboard] = useState(null);
  const [messages, setMessages] = useState([initialMessage]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [orders, setOrders] = useState([]);
  const [selectedOrderId, setSelectedOrderId] = useState("");
  const [logistics, setLogistics] = useState(null);
  const [progress, setProgress] = useState(null);
  const [coupons, setCoupons] = useState([]);
  const [engineStatus, setEngineStatus] = useState("正在连接服务");
  const [latestMeta, setLatestMeta] = useState(null);
  const endRef = useRef(null);

  useEffect(() => {
    async function bootstrap() {
      try {
        const [healthRes, dashboardRes, ordersRes] = await Promise.all([
          fetch("/api/health"),
          fetch("/api/dashboard"),
          fetch("/api/orders"),
        ]);
        const health = await healthRes.json();
        const dashboardData = await dashboardRes.json();
        const orderData = await ordersRes.json();
        setDashboard(dashboardData);
        setOrders(orderData.all || []);
        setEngineStatus(
          health.hasApiKey
            ? `已连接 ${health.model}，回复引擎已启用`
            : "未检测到模型密钥，当前使用本地兜底逻辑"
        );
      } catch (error) {
        console.error(error);
        setEngineStatus("服务连接失败，请刷新重试");
      }
    }

    bootstrap();
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const recentOrders = useMemo(() => dashboard?.recentOrders || orders.slice(0, 3), [dashboard, orders]);

  async function sendMessage(text) {
    const content = text.trim();
    if (!content || isLoading) return;

    setMessages((prev) => [...prev, { id: `${Date.now()}-user`, role: "user", text: content }]);
    setInputValue("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat/reply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          userId,
          message: content,
        }),
      });
      const result = await response.json();

      setLatestMeta(result);
      setMessages((prev) => [
        ...prev,
        {
          id: `${Date.now()}-assistant`,
          role: "assistant",
          text: result.reply,
          qualityScore: result.qualityScore,
          transferredToHuman: result.transferredToHuman,
          riskLevel: result.riskDecision?.level,
          intent: result.parsedIntent?.intent,
          issues: result.riskFlags || [],
        },
      ]);
    } catch (error) {
      console.error(error);
      setMessages((prev) => [
        ...prev,
        {
          id: `${Date.now()}-error`,
          role: "assistant",
          text: "当前请求发送失败了，你可以稍后重试，我也可以继续帮你从右侧订单和进度面板开始查。",
          qualityScore: 0,
          transferredToHuman: false,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  }

  async function handleOrderClick(orderId) {
    setSelectedOrderId(orderId);
    const response = await fetch(`/api/logistics/${orderId}`);
    const data = await response.json();
    setLogistics(data);
  }

  async function loadProgress(type) {
    const response = await fetch(`/api/progress/${type}`);
    const data = await response.json();
    setProgress(data);
  }

  async function loadCoupons() {
    const response = await fetch("/api/coupons");
    const data = await response.json();
    setCoupons(data);
  }

  return (
    <div className="app-shell">
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />
      <div className="workspace">
        <section className="hero-panel">
          <div className="hero-copy">
            <span className="eyebrow">Reply Engine</span>
            <h1>{dashboard?.hero?.title || "智能客服回复引擎"}</h1>
            <p>
              {dashboard?.hero?.subtitle ||
                "生成、评审、必要时重写，再结合风险和不满意信号决定是否转人工。"}
            </p>
          </div>
          <div className="hero-status">
            <div className="status-pill">
              <span className="status-dot" />
              <span>{engineStatus}</span>
            </div>
            <div className="prompt-row">
              {(dashboard?.recommendedPrompts || quickActions).map((prompt) => (
                <button key={prompt} className="ghost-chip" onClick={() => sendMessage(prompt)}>
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="content-grid">
          <aside className="side-panel">
            <div className="panel-card stats-card">
              <div className="panel-header">
                <h2>引擎概览</h2>
                <span>实时状态</span>
              </div>
              <div className="stats-grid">
                {(dashboard?.highlights || []).map((item) => (
                  <div key={item.label} className="stat-block">
                    <strong>{item.value}</strong>
                    <span>{item.label}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="panel-card">
              <div className="panel-header">
                <h2>最近订单</h2>
                <span>点击查看物流</span>
              </div>
              <div className="order-stack">
                {recentOrders.map((order) => (
                  <button
                    key={order.orderId}
                    className={`order-card ${selectedOrderId === order.orderId ? "is-active" : ""}`}
                    onClick={() => handleOrderClick(order.orderId)}
                  >
                    <img src={order.image} alt={order.items[0].productName} />
                    <div>
                      <div className="order-topline">
                        <strong>{order.items[0].productName}</strong>
                        <span className={`badge badge-${order.status}`}>{order.statusText}</span>
                      </div>
                      <p>{order.summary}</p>
                      <div className="order-meta">
                        <span>{order.orderId}</span>
                        <span>¥{order.price.toFixed(2)}</span>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="panel-card">
              <div className="panel-header">
                <h2>业务辅助</h2>
                <span>直接查询</span>
              </div>
              <div className="quick-grid">
                <button className="quick-action" onClick={() => loadProgress("withdraw")}>
                  <span>提现进度</span>
                  <small>查询审核与到账时效</small>
                </button>
                <button className="quick-action" onClick={() => loadProgress("refund")}>
                  <span>退款进度</span>
                  <small>查询售后审核状态</small>
                </button>
                <button className="quick-action" onClick={() => loadProgress("invoice")}>
                  <span>发票进度</span>
                  <small>查询开票与送达状态</small>
                </button>
                <button className="quick-action" onClick={() => loadCoupons()}>
                  <span>优惠券</span>
                  <small>查看可用券与有效期</small>
                </button>
              </div>
            </div>
          </aside>

          <main className="chat-panel">
            <div className="chat-head">
              <div>
                <h2>会话主流程</h2>
                <p>输入用户问题后，系统会进行意图识别、风险判断、上下文召回、生成、评审、重写与转人工判定。</p>
              </div>
            </div>

            <div className="chat-stream">
              {messages.map((message) => (
                <article key={message.id} className={`message-row ${message.role}`}>
                  <div className="avatar">{message.role === "assistant" ? "AI" : "我"}</div>
                  <div className="bubble-wrap">
                    <div className="message-bubble">
                      <p>{message.text}</p>
                    </div>
                    {message.role === "assistant" && (
                      <div className="meta-row">
                        {typeof message.qualityScore === "number" && (
                          <span className="meta-chip">质量分 {message.qualityScore}</span>
                        )}
                        {message.intent && <span className="meta-chip">意图 {message.intent}</span>}
                        {message.riskLevel && <span className="meta-chip">风险 {message.riskLevel}</span>}
                        {message.transferredToHuman && <span className="meta-chip warn">已转人工</span>}
                      </div>
                    )}
                    {message.issues?.length > 0 && (
                      <div className="issue-box">
                        {message.issues.join("；")}
                      </div>
                    )}
                  </div>
                </article>
              ))}

              {isLoading && (
                <article className="message-row assistant">
                  <div className="avatar">AI</div>
                  <div className="bubble-wrap">
                    <div className="message-bubble loading-bubble">
                      <span />
                      <span />
                      <span />
                    </div>
                  </div>
                </article>
              )}
              <div ref={endRef} />
            </div>

            <div className="composer">
              <textarea
                value={inputValue}
                onChange={(event) => setInputValue(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey) {
                    event.preventDefault();
                    sendMessage(inputValue);
                  }
                }}
                placeholder="输入用户问题，例如：退款什么时候到账？为什么还没发货？我要人工。"
              />
              <button className="send-button" onClick={() => sendMessage(inputValue)} disabled={isLoading}>
                发送
              </button>
            </div>
          </main>

          <aside className="detail-panel">
            <div className="panel-card">
              <div className="panel-header">
                <h2>物流详情</h2>
                <span>{selectedOrderId || "请选择订单"}</span>
              </div>
              {logistics ? (
                <div className="timeline">
                  <div className="summary-banner">
                    <strong>{logistics.status}</strong>
                    <span>
                      {logistics.carrier} · {logistics.trackingNumber}
                    </span>
                  </div>
                  {logistics.events.map((event) => (
                    <div key={`${event.time}-${event.description}`} className="timeline-item">
                      <span className="timeline-dot" />
                      <div>
                        <strong>{event.description}</strong>
                        <p>{event.location}</p>
                        <small>{event.time}</small>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState
                  title="尚未查询物流"
                  desc="点击左侧订单后，这里会展示该订单的物流轨迹和预计送达时间。"
                />
              )}
            </div>

            <div className="panel-card">
              <div className="panel-header">
                <h2>评审与业务数据</h2>
                <span>联调观察区</span>
              </div>
              {latestMeta ? (
                <div className="detail-grid">
                  <div className="progress-box">
                    <strong>最新识别意图</strong>
                    <p>{latestMeta.parsedIntent?.intent || "--"}</p>
                    <small>置信度 {Math.round((latestMeta.parsedIntent?.confidence || 0) * 100)}%</small>
                  </div>
                  <div className="progress-box">
                    <strong>风险判定</strong>
                    <p>{latestMeta.riskDecision?.level || "--"}</p>
                    <small>{latestMeta.riskDecision?.reason || "未命中"}</small>
                  </div>
                  {progress && (
                    <div className="progress-box">
                      <strong>{progress.status}</strong>
                      <p>{progress.step}</p>
                      <small>{progress.estimated}</small>
                    </div>
                  )}
                  {coupons.length > 0 && (
                    <div className="coupon-list">
                      {coupons.map((coupon) => (
                        <div key={coupon.id} className="coupon-item">
                          <strong>{coupon.name}</strong>
                          <span>{coupon.discount}</span>
                          <small>{coupon.expire}</small>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <EmptyState
                  title="等待第一轮对话"
                  desc="发送一条消息后，这里会展示意图识别、风险级别、质量分和业务数据辅助信息。"
                />
              )}
            </div>
          </aside>
        </section>
      </div>
    </div>
  );
}

function EmptyState({ title, desc }) {
  return (
    <div className="empty-state">
      <strong>{title}</strong>
      <p>{desc}</p>
    </div>
  );
}

export default App;

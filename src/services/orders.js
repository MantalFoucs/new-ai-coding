import { mockOrders } from "./mock-data.js";

export function getOrders({ purpose = "" } = {}) {
  let orders = [...mockOrders];

  if (purpose === "invoice") {
    orders = orders.filter((item) => ["delivered", "completed"].includes(item.status));
  } else if (purpose === "refund") {
    orders = orders.filter((item) => ["shipping", "delivered", "completed"].includes(item.status));
  } else if (purpose === "logistics") {
    orders = orders.filter((item) => item.status !== "completed");
  }

  return {
    recent: orders.slice(0, 3),
    all: orders,
  };
}

export function getRecentOrders() {
  return mockOrders.slice(0, 3);
}

export function getOrderById(orderId) {
  return mockOrders.find((item) => item.orderId === orderId) || null;
}

export function searchOrdersByProductName(productName = "") {
  const keyword = productName.trim();
  if (!keyword) return [];
  return mockOrders.filter((order) =>
    order.items.some((item) => item.productName.includes(keyword))
  );
}

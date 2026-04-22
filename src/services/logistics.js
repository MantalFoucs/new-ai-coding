import { mockLogistics } from "./mock-data.js";

export function getLogisticsByOrderId(orderId) {
  return mockLogistics[orderId] || null;
}

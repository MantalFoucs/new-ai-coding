import { mockAftersale, mockCoupons, mockProgress } from "./mock-data.js";

export function getAftersaleByOrderId(orderId) {
  return mockAftersale[orderId] || null;
}

export function getProgress(type) {
  return mockProgress[type] || null;
}

export function getCoupons() {
  return [...mockCoupons];
}

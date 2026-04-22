import { HANDOFF_REPLY } from "../core/types.js";

export function buildHandoffMessage(reason = "") {
  if (!reason) {
    return HANDOFF_REPLY;
  }

  return `${HANDOFF_REPLY} 触发原因：${reason}`;
}

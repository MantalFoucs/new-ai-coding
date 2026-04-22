import fs from "fs";
import path from "path";

const logDir = path.resolve("storage");
const logFile = path.join(logDir, "chat-log.jsonl");

export function writeChatLog(log) {
  fs.mkdirSync(logDir, { recursive: true });
  fs.appendFileSync(logFile, `${JSON.stringify(log)}\n`, "utf8");
}

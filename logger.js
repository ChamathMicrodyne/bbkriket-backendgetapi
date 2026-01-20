// logger.js
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const logFilePath = path.join(__dirname, "app.log");

// Create write stream (append mode)
const logStream = fs.createWriteStream(logFilePath, { flags: "a" });

// Helper to add SRI LANKA local timestamp (UTC+5:30)
const formatMessage = (level, ...args) => {
  const utcDate = new Date();
  // Add 5 hours 30 minutes for Sri Lanka time
  const localDate = new Date(utcDate.getTime() + (5.5 * 60 * 60 * 1000));
  
  const timestamp = localDate.toISOString().replace('Z', ''); // Shows as 2025-12-30T12:08:02.937+05:30
  
  // Optional: nicer format like 2025-12-30 12:08:02
  // const timestamp = localDate.toLocaleString('sv').replace(' ', 'T'); // e.g. 2025-12-30T12:08:02

  const message = args.map(arg => 
    typeof arg === "object" ? JSON.stringify(arg, null, 2) : String(arg)
  ).join(" ");
  return `[${timestamp}] [${level}] ${message}\n`;
};

// Override console globally
console.log = (...args) => {
  logStream.write(formatMessage("INFO", ...args));
};

console.warn = (...args) => {
  logStream.write(formatMessage("WARN", ...args));
};

console.error = (...args) => {
  logStream.write(formatMessage("ERROR", ...args));
};

console.info = (...args) => {
  logStream.write(formatMessage("INFO", ...args));
};

// Optional: also keep showing in cPanel logs (if available)
const originalLog = process.stdout.write.bind(process.stdout);
const originalError = process.stderr.write.bind(process.stderr);

const writeToOriginal = (stream, text) => {
  try { stream(text); } catch (e) {}
};

console.log = (...args) => {
  const text = formatMessage("INFO", ...args);
  logStream.write(text);
  writeToOriginal(originalLog, text);
};

console.warn = (...args) => {
  const text = formatMessage("WARN", ...args);
  logStream.write(text);
  writeToOriginal(originalError, text);
};

console.error = (...args) => {
  const text = formatMessage("ERROR", ...args);
  logStream.write(text);
  writeToOriginal(originalError, text);
};

export default logStream;
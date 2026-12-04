import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { PrismaClient } from "@prisma/client";

function isWritableDir(dirPath: string): boolean {
  try {
    fs.accessSync(dirPath, fs.constants.W_OK);
    return true;
  } catch {
    return false;
  }
}

function findBundledSqliteDb(): string | null {
  const candidates = [
    path.join(process.cwd(), "prisma", "dev.db"),
    path.resolve("prisma", "dev.db"),
    path.join(process.cwd(), "dev.db"),
    path.join(__dirname, "..", "prisma", "dev.db"),
    path.join(__dirname, "..", "..", "prisma", "dev.db"),
  ];

  for (const candidate of candidates) {
    try {
      if (fs.existsSync(candidate) && fs.statSync(candidate).size > 0) {
        return candidate;
      }
    } catch {
      // Try next path candidate
    }
  }
  return null;
}

/**
 * Resolves SQLite database path cleanly across local dev and read-only serverless
 * hosts (e.g. Vercel Lambda where /var/task is read-only and /tmp is writable).
 */
function resolveDatabaseUrl(): string | undefined {
  const configuredUrl = process.env.DATABASE_URL;
  if (configuredUrl && !configuredUrl.startsWith("file:")) {
    return configuredUrl;
  }

  const isServerless = Boolean(
    process.env.VERCEL ||
      process.env.VERCEL_ENV ||
      process.env.AWS_LAMBDA_FUNCTION_NAME
  );

  const localPrismaDb = path.join(process.cwd(), "prisma", "dev.db");
  const canWriteLocalPrisma =
    fs.existsSync(localPrismaDb) && isWritableDir(path.dirname(localPrismaDb));

  if (!isServerless && canWriteLocalPrisma) {
    return `file:${localPrismaDb}`;
  }

  const tmpDbPath = path.join(os.tmpdir(), "dawa-ai.db");
  if (!fs.existsSync(tmpDbPath) || fs.statSync(tmpDbPath).size === 0) {
    const sourceDb = findBundledSqliteDb();
    if (sourceDb) {
      const stagingPath = `${tmpDbPath}.${process.pid}.${Date.now()}.tmp`;
      fs.copyFileSync(sourceDb, stagingPath);
      try {
        fs.chmodSync(stagingPath, 0o644);
      } catch {
        // Non-POSIX filesystems may not support chmod
      }
      if (!fs.existsSync(tmpDbPath) || fs.statSync(tmpDbPath).size === 0) {
        fs.renameSync(stagingPath, tmpDbPath);
      } else {
        try {
          fs.unlinkSync(stagingPath);
        } catch {
          // Ignore cleanup error
        }
      }
    }
  }

  if (fs.existsSync(tmpDbPath)) {
    return `file:${tmpDbPath}`;
  }

  return configuredUrl;
}

declare global {
  // eslint-disable-next-line no-var
  var prisma: PrismaClient | undefined;
}

const resolvedDbUrl = resolveDatabaseUrl();

export const db =
  global.prisma ||
  new PrismaClient({
    ...(resolvedDbUrl ? { datasources: { db: { url: resolvedDbUrl } } } : {}),
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });

export const prisma = db;

if (process.env.NODE_ENV !== "production") {
  global.prisma = db;
}

// Strongly-typed constants matching SQLite strings
export const StoreType = {
  PRIVATE: "PRIVATE",
  JAN_AUSHADHI: "JAN_AUSHADHI",
  HOSPITAL: "HOSPITAL",
} as const;
export type StoreType = (typeof StoreType)[keyof typeof StoreType];

export const OrderStatus = {
  HOLD_REQUESTED: "HOLD_REQUESTED",
  CONFIRMED: "CONFIRMED",
  READY: "READY",
  COMPLETED: "COMPLETED",
  CANCELLED: "CANCELLED",
} as const;
export type OrderStatus = (typeof OrderStatus)[keyof typeof OrderStatus];

export const OrderMode = {
  PICKUP: "PICKUP",
  DELIVERY: "DELIVERY",
} as const;
export type OrderMode = (typeof OrderMode)[keyof typeof OrderMode];

/**
 * Helper to compute isOpenNow from store openHours string (e.g. "08:00 AM - 10:00 PM" or "24 Hours Open")
 */
export function isStoreOpenNow(openHours: string, date: Date = new Date()): boolean {
  if (!openHours) return true;
  const lower = openHours.toLowerCase();
  if (lower.includes("24 hour") || lower.includes("24x7") || lower.includes("24 hours")) {
    return true;
  }

  // Expecting format like "08:00 AM - 10:00 PM"
  const parts = openHours.split("-").map((s) => s.trim());
  if (parts.length !== 2) return true;

  const parseTime = (timeStr: string) => {
    const match = timeStr.match(/(\d+):(\d+)\s*(AM|PM)/i);
    if (!match) return null;
    let hours = parseInt(match[1], 10);
    const minutes = parseInt(match[2], 10);
    const meridian = match[3].toUpperCase();
    if (meridian === "PM" && hours < 12) hours += 12;
    if (meridian === "AM" && hours === 12) hours = 0;
    return hours * 60 + minutes;
  };

  const startMinutes = parseTime(parts[0]);
  const endMinutes = parseTime(parts[1]);
  if (startMinutes === null || endMinutes === null) return true;

  const currentMinutes = date.getHours() * 60 + date.getMinutes();
  if (endMinutes >= startMinutes) {
    return currentMinutes >= startMinutes && currentMinutes <= endMinutes;
  } else {
    // Overnight hours (e.g. 8 PM to 2 AM)
    return currentMinutes >= startMinutes || currentMinutes <= endMinutes;
  }
}

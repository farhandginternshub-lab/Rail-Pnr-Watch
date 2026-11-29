import { registerAs } from "@nestjs/config";

// Upstash Redis requires TLS. Detect by hostname containing "upstash.io"
const isUpstash = (process.env.REDIS_HOST || "").includes("upstash.io");

export default registerAs("redis", () => ({
  host: process.env.REDIS_HOST || "localhost",
  port: parseInt(process.env.REDIS_PORT || "6379", 10),
  password: process.env.REDIS_PASSWORD,
  db: parseInt(process.env.REDIS_DB || "0", 10),
  ttl: parseInt(process.env.REDIS_TTL || "300", 10),
  // TLS required for Upstash
  tls: isUpstash ? {} : undefined,
  // ioredis-compatible TLS flag
  enableTLSForSentinelMode: false,
}));

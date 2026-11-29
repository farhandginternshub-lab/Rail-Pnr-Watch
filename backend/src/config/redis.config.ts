import { registerAs } from "@nestjs/config";

const isUpstash = (process.env.REDIS_HOST || "").includes("upstash.io");

export default registerAs("redis", () => ({
  host: process.env.REDIS_HOST || "localhost",
  port: parseInt(process.env.REDIS_PORT || "6379", 10),
  password: process.env.REDIS_PASSWORD,
  db: parseInt(process.env.REDIS_DB || "0", 10),
  ttl: parseInt(process.env.REDIS_TTL || "300", 10),
  tls: isUpstash ? {} : undefined,
  enableTLSForSentinelMode: false,
}));

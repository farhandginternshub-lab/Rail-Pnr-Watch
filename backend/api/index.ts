/**
 * PNR Watch API — Vercel Serverless Entry Point
 * Uses lazy NestJS bootstrap. Health check always works immediately.
 */

let nestHandler: any = null;
let bootstrapping = false;
let bootstrapError: string | null = null;

async function getOrBootstrapNest() {
  if (nestHandler) return nestHandler;
  if (bootstrapError) return null;
  if (bootstrapping) return null;
  bootstrapping = true;
  try {
    const { NestFactory } = require("@nestjs/core");
    const { ValidationPipe } = require("@nestjs/common");
    const { ExpressAdapter } = require("@nestjs/platform-express");
    const express = require("express");
    const helmet = require("helmet");
    const compression = require("compression");
    const { AppModuleServerless } = require("../dist/src/app.module.serverless");
    const app = express();
    const nest = await NestFactory.create(AppModuleServerless, new ExpressAdapter(app), { logger: ["error", "warn", "log"] });
    nest.use(helmet({ contentSecurityPolicy: false }));
    nest.use(compression());
    const corsOrigins = (process.env.CORS_ORIGINS || process.env.ALLOWED_ORIGINS || "http://localhost:3000").split(",").map((s: string) => s.trim());
    nest.enableCors({ origin: corsOrigins, credentials: true, methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"], allowedHeaders: ["Authorization", "Content-Type", "X-API-Key"] });
    nest.setGlobalPrefix("api/v1");
    nest.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true, transformOptions: { enableImplicitConversion: true } }));
    await nest.init();
    nestHandler = app;
    bootstrapping = false;
    console.log("NestJS bootstrapped successfully");
    return nestHandler;
  } catch (err: any) {
    bootstrapError = err.message;
    bootstrapping = false;
    console.error("NestJS bootstrap error:", err.message);
    return null;
  }
}

export default async function handler(req: any, res: any) {
  const url: string = req.url || "/";
  if (url === "/health" || url.startsWith("/health?")) {
    res.setHeader("Content-Type", "application/json");
    res.status(200).end(JSON.stringify({ status: "ok", timestamp: new Date().toISOString(), service: "PNR Watch API", nestReady: !!nestHandler, nestError: bootstrapError }));
    return;
  }
  const nest = await getOrBootstrapNest();
  if (nest) {
    nest(req, res);
  } else {
    res.setHeader("Content-Type", "application/json");
    res.status(503).end(JSON.stringify({ error: bootstrapError || "NestJS initializing. Retry in 3s.", retryAfter: 3 }));
  }
}

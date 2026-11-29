/**
 * Vercel Serverless Entry Point for NestJS
 *
 * Vercel runs Node.js as serverless functions — not long-running servers.
 * This adapter bootstraps the NestJS app once and reuses it across requests
 * (warm starts). Cold start is ~2–3 seconds, warm start is instant.
 *
 * NOTE: Imports from compiled dist/ output (not src/) so plain Node.js
 * can resolve modules without ts-node at runtime.
 */

import { NestFactory } from "@nestjs/core";
import { ValidationPipe } from "@nestjs/common";
import { ExpressAdapter } from "@nestjs/platform-express";
import * as express from "express";
import helmet from "helmet";
import * as compression from "compression";

// eslint-disable-next-line @typescript-eslint/no-var-requires
const { AppModule } = require("../dist/app.module");

const server = express();

let app: any = null;

async function bootstrap() {
  if (app) return app; // reuse warm instance

  const nestApp = await NestFactory.create(AppModule, new ExpressAdapter(server), {
    logger: ["error", "warn", "log"],
  });

  nestApp.use(helmet({ contentSecurityPolicy: false }));
  nestApp.use(compression());

  const corsOrigins = (
    process.env.CORS_ORIGINS ||
    process.env.ALLOWED_ORIGINS ||
    "http://localhost:3000"
  ).split(",").map((s: string) => s.trim());

  nestApp.enableCors({
    origin: corsOrigins,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Authorization", "Content-Type", "X-API-Key"],
  });

  nestApp.setGlobalPrefix("api/v1", { exclude: ["health"] });

  nestApp.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    })
  );

  // Health check
  const httpAdapter = nestApp.getHttpAdapter();
  httpAdapter.get("/health", (_req: any, res: any) => {
    res.status(200).json({ status: "ok", timestamp: new Date().toISOString() });
  });

  await nestApp.init();
  app = nestApp;
  return app;
}

// Vercel handler — called on every request
export default async function handler(req: any, res: any) {
  await bootstrap();
  server(req, res);
}

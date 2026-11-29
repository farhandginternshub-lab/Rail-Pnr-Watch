/**
 * Vercel Serverless Entry Point for NestJS
 *
 * This file is compiled by Vercel's TypeScript runtime.
 * It imports directly from src/ — Vercel handles the TS compilation.
 */

import { NestFactory } from "@nestjs/core";
import { ValidationPipe } from "@nestjs/common";
import { ExpressAdapter } from "@nestjs/platform-express";
import { AppModule } from "../src/app.module";

// eslint-disable-next-line @typescript-eslint/no-var-requires
const express = require("express");
// eslint-disable-next-line @typescript-eslint/no-var-requires
const helmet = require("helmet");
// eslint-disable-next-line @typescript-eslint/no-var-requires
const compression = require("compression");

const server = express();
let app: any = null;

async function bootstrap() {
  if (app) return app;

  const nestApp = await NestFactory.create(
    AppModule,
    new ExpressAdapter(server),
    { logger: ["error", "warn", "log"] }
  );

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

  const httpAdapter = nestApp.getHttpAdapter();
  httpAdapter.get("/health", (_req: any, res: any) => {
    res.status(200).json({
      status: "ok",
      timestamp: new Date().toISOString(),
      service: "PNR Watch API",
    });
  });

  await nestApp.init();
  app = nestApp;
  return app;
}

export default async function handler(req: any, res: any) {
  await bootstrap();
  server(req, res);
}

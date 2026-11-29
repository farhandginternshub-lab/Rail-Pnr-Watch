import { NestFactory } from "@nestjs/core";
import { ValidationPipe, Logger } from "@nestjs/common";
import { SwaggerModule, DocumentBuilder } from "@nestjs/swagger";
import { AppModule } from "./app.module";
import helmet from "helmet";
import * as compression from "compression";
import { WinstonModule } from "nest-winston";
import { winstonConfig } from "./common/logger/winston.config";

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    logger: WinstonModule.createLogger(winstonConfig),
  });

  // Security
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          imgSrc: ["'self'", "data:", "https:"],
        },
      },
    })
  );

  // Compression
  app.use(compression());

  // Global prefix — health check is EXCLUDED so it stays at /health
  app.setGlobalPrefix("api/v1", { exclude: ["health"] });

  // CORS — accepts both CORS_ORIGINS and ALLOWED_ORIGINS env vars for flexibility
  const corsOrigins = (
    process.env.CORS_ORIGINS ||
    process.env.ALLOWED_ORIGINS ||
    "http://localhost:3000"
  ).split(",").map((s) => s.trim());

  app.enableCors({
    origin: corsOrigins,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Authorization", "Content-Type", "X-API-Key"],
  });

  // Global Validation Pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    })
  );

  // Health check endpoint (used by Railway healthcheck)
  const httpAdapter = app.getHttpAdapter();
  httpAdapter.get("/health", (_req: any, res: any) => {
    res.status(200).json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // Swagger Documentation
  const config = new DocumentBuilder()
    .setTitle("RailAI Tracker API")
    .setDescription("Production-grade Indian Railways PNR Monitoring AI Agent API")
    .setVersion("1.0.0")
    .addBearerAuth()
    .addApiKey({ type: "apiKey", name: "X-API-Key", in: "header" }, "api-key")
    .addTag("auth", "Authentication endpoints")
    .addTag("pnr", "PNR tracking and monitoring")
    .addTag("notifications", "Notification management")
    .addTag("ai", "AI predictions and analysis")
    .addTag("trains", "Train status and schedule")
    .addTag("admin", "Admin panel operations")
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup("api/docs", app, document, {
    swaggerOptions: { persistAuthorization: true },
  });

  // Listen on 0.0.0.0 so Railway's internal proxy can reach the app
  const port = parseInt(process.env.PORT || "4000", 10);
  await app.listen(port, "0.0.0.0");

  const logger = new Logger("Bootstrap");
  logger.log(`🚂 RailAI Tracker API running on port ${port}`);
  logger.log(`📚 Swagger docs: http://0.0.0.0:${port}/api/docs`);
  logger.log(`💚 Health check: http://0.0.0.0:${port}/health`);
}

bootstrap();

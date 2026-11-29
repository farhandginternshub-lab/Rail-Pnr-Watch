import { Module } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { ThrottlerModule } from "@nestjs/throttler";
import { ScheduleModule } from "@nestjs/schedule";
import { BullModule } from "@nestjs/bull";
import { CacheModule } from "@nestjs/cache-manager";
import { AuthModule } from "./modules/auth/auth.module";
import { UsersModule } from "./modules/users/users.module";
import { PnrModule } from "./modules/pnr/pnr.module";
import { NotificationsModule } from "./modules/notifications/notifications.module";
import { AiModule } from "./modules/ai/ai.module";
import { AdminModule } from "./modules/admin/admin.module";
import { TrainsModule } from "./modules/trains/trains.module";
import { PrismaModule } from "./common/prisma/prisma.module";
import appConfig from "./config/app.config";
import databaseConfig from "./config/database.config";
import redisConfig from "./config/redis.config";
import jwtConfig from "./config/jwt.config";
import notificationConfig from "./config/notification.config";
import aiConfig from "./config/ai.config";

@Module({
  imports: [
    // Configuration
    ConfigModule.forRoot({
      isGlobal: true,
      load: [appConfig, databaseConfig, redisConfig, jwtConfig, notificationConfig, aiConfig],
      envFilePath: [".env.local", ".env"],
    }),

    // Rate Limiting
    ThrottlerModule.forRoot([
      { name: "short", ttl: 1000, limit: 10 },
      { name: "medium", ttl: 60_000, limit: 100 },
      { name: "long", ttl: 3_600_000, limit: 1000 },
    ]),

    // Task Scheduling
    ScheduleModule.forRoot(),

    // Redis Queue
    BullModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (config: ConfigService) => ({
        redis: {
          host: config.get("redis.host"),
          port: config.get("redis.port"),
          password: config.get("redis.password"),
          db: config.get("redis.db"),
          ...(config.get("redis.tls") ? { tls: config.get("redis.tls") } : {}),
        },
        defaultJobOptions: {
          attempts: 3,
          backoff: { type: "exponential", delay: 2000 },
          removeOnComplete: 100,
          removeOnFail: 500,
        },
      }),
      inject: [ConfigService],
    }),

    // Cache (Redis-backed)
    CacheModule.registerAsync({
      isGlobal: true,
      imports: [ConfigModule],
      useFactory: async (config: ConfigService) => ({
        store: "ioredis",
        host: config.get("redis.host"),
        port: config.get("redis.port"),
        password: config.get("redis.password"),
        ttl: 300,
        ...(config.get("redis.tls") ? { tls: config.get("redis.tls") } : {}),
      }),
      inject: [ConfigService],
    }),

    // Feature Modules
    PrismaModule,
    AuthModule,
    UsersModule,
    PnrModule,
    NotificationsModule,
    AiModule,
    AdminModule,
    TrainsModule,
  ],
})
export class AppModule {}

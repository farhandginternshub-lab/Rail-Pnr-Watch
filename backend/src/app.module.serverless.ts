import { Module } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { ThrottlerModule } from "@nestjs/throttler";
import { PrismaModule } from "./common/prisma/prisma.module";
import { AuthModuleServerless } from "./modules/auth/auth.module.serverless";
import { UsersModule } from "./modules/users/users.module";
import { PnrModuleServerless } from "./modules/pnr/pnr.module.serverless";
import { NotificationsModuleServerless } from "./modules/notifications/notifications.module.serverless";
import { AiModule } from "./modules/ai/ai.module";
import { TrainsModule } from "./modules/trains/trains.module";
import appConfig from "./config/app.config";
import databaseConfig from "./config/database.config";
import redisConfig from "./config/redis.config";
import jwtConfig from "./config/jwt.config";
import notificationConfig from "./config/notification.config";
import aiConfig from "./config/ai.config";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [appConfig, databaseConfig, redisConfig, jwtConfig, notificationConfig, aiConfig],
    }),
    ThrottlerModule.forRoot([
      { name: "short", ttl: 1000, limit: 10 },
      { name: "medium", ttl: 60_000, limit: 100 },
      { name: "long", ttl: 3_600_000, limit: 1000 },
    ]),
    PrismaModule,
    AuthModuleServerless,
    UsersModule,
    PnrModuleServerless,
    NotificationsModuleServerless,
    AiModule,
    TrainsModule,
  ],
})
export class AppModuleServerless {}

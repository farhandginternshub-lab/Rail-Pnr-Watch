import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from "@nestjs/common";
import { PrismaClient } from "@prisma/client";

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PrismaService.name);

  constructor() {
    super({
      log: [
        { emit: "stdout", level: "info" },
        { emit: "stdout", level: "warn" },
        { emit: "stdout", level: "error" },
      ],
    });
  }

  async onModuleInit() {
    try {
      await this.$connect();
      this.logger.log("✅ Connected to PostgreSQL database");
    } catch (error) {
      this.logger.error(`❌ Database connection failed: ${error.message}`);
      this.logger.error("Check DATABASE_URL environment variable in Vercel settings");
      // Don't throw — allow the app to boot so /health still responds
    }
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}

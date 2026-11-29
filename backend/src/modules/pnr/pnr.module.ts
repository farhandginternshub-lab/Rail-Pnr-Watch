import { Module } from "@nestjs/common";
import { BullModule } from "@nestjs/bull";
import { PnrController } from "./pnr.controller";
import { PnrService } from "./pnr.service";
import { PnrMonitorService } from "./pnr-monitor.service";
import { PnrApiService } from "./pnr-api.service";
import { NotificationsModule } from "../notifications/notifications.module";
import { AiModule } from "../ai/ai.module";
import { QUEUE_NAMES } from "../../queues/queue.constants";

@Module({
  imports: [
    BullModule.registerQueue(
      { name: QUEUE_NAMES.PNR_CHECK },
      { name: QUEUE_NAMES.NOTIFICATION_DISPATCH }
    ),
    NotificationsModule,
    AiModule,
  ],
  controllers: [PnrController],
  providers: [PnrService, PnrMonitorService, PnrApiService],
  exports: [PnrService],
})
export class PnrModule {}

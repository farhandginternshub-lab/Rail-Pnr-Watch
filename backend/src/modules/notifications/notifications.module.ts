import { Module } from "@nestjs/common";
import { BullModule } from "@nestjs/bull";
import { NotificationsController } from "./notifications.controller";
import { NotificationsService } from "./notifications.service";
import { SmsService } from "./providers/sms.service";
import { EmailService } from "./providers/email.service";
import { QUEUE_NAMES } from "../../queues/queue.constants";

@Module({
  imports: [
    BullModule.registerQueue({ name: QUEUE_NAMES.NOTIFICATION_DISPATCH }),
  ],
  controllers: [NotificationsController],
  providers: [NotificationsService, SmsService, EmailService],
  exports: [NotificationsService],
})
export class NotificationsModule {}

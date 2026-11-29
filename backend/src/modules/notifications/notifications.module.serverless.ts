import { Module } from "@nestjs/common";
import { NotificationsController } from "./notifications.controller";
import { NotificationsService } from "./notifications.service";
import { SmsService } from "./providers/sms.service";
import { EmailService } from "./providers/email.service";

@Module({
  controllers: [NotificationsController],
  providers: [NotificationsService, SmsService, EmailService],
  exports: [NotificationsService],
})
export class NotificationsModuleServerless {}

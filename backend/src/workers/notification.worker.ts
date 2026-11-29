import { Process, Processor } from "@nestjs/bull";
import { Logger } from "@nestjs/common";
import { Job } from "bull";
import { NotificationsService } from "../modules/notifications/notifications.service";
import { QUEUE_NAMES, JOB_NAMES } from "../queues/queue.constants";

@Processor(QUEUE_NAMES.NOTIFICATION_DISPATCH)
export class NotificationWorker {
  private readonly logger = new Logger(NotificationWorker.name);

  constructor(private notificationsService: NotificationsService) {}

  @Process(JOB_NAMES.SEND_NOTIFICATION)
  async handleSendNotification(
    job: Job<{
      trackedPnrId: string;
      userId: string;
      previousStatus: string;
      currentStatus: string;
      changeType: string;
    }>
  ) {
    const { trackedPnrId, userId, previousStatus, currentStatus, changeType } = job.data;
    this.logger.log(`📨 Dispatching notification for PNR change: ${previousStatus} → ${currentStatus}`);

    try {
      await this.notificationsService.sendStatusChangeNotification({
        trackedPnrId,
        userId,
        previousStatus,
        currentStatus,
        changeType,
      });
    } catch (error) {
      this.logger.error(`Notification dispatch failed: ${error.message}`);
      throw error;
    }
  }

  @Process(JOB_NAMES.SEND_SMS)
  async handleSendSms(job: Job<{ phone: string; message: string; userId: string }>) {
    return this.notificationsService.sendSms(job.data.phone, job.data.message, job.data.userId);
  }

  @Process(JOB_NAMES.SEND_EMAIL)
  async handleSendEmail(
    job: Job<{ email: string; subject: string; html: string; userId: string }>
  ) {
    return this.notificationsService.sendEmail(
      job.data.email,
      job.data.subject,
      job.data.html,
      job.data.userId
    );
  }
}

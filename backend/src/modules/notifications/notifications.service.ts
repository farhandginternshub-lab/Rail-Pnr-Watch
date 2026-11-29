import { Injectable, Logger } from "@nestjs/common";
import { PrismaService } from "../../common/prisma/prisma.service";
import { SmsService } from "./providers/sms.service";
import { EmailService } from "./providers/email.service";

interface StatusChangePayload {
  trackedPnrId: string;
  userId: string;
  previousStatus: string;
  currentStatus: string;
  changeType: string;
}

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(
    private prisma: PrismaService,
    private smsService: SmsService,
    private emailService: EmailService
  ) {}

  async sendStatusChangeNotification(payload: StatusChangePayload) {
    const { trackedPnrId, userId } = payload;

    // Fetch PNR and notification preferences
    const [pnr, prefs] = await Promise.all([
      this.prisma.trackedPNR.findUnique({
        where: { id: trackedPnrId },
        include: { passengers: true },
      }),
      this.prisma.notificationPreference.findUnique({ where: { userId } }),
    ]);

    if (!pnr || !prefs) return;

    // Build notification content
    const message = this.buildStatusChangeMessage(pnr, payload);
    const htmlEmail = this.buildEmailTemplate(pnr, payload);

    const promises: Promise<any>[] = [];

    // SMS
    if (prefs.smsEnabled && prefs.phone) {
      promises.push(this.sendSms(prefs.phone, message, userId, trackedPnrId));
    }

    // Email
    if (prefs.emailEnabled && prefs.email) {
      const subject = `PNR ${pnr.pnrNumber} Status Updated: ${payload.previousStatus} → ${payload.currentStatus}`;
      promises.push(this.sendEmail(prefs.email, subject, htmlEmail, userId, trackedPnrId));
    }

    const results = await Promise.allSettled(promises);
    results.forEach((r, i) => {
      if (r.status === "rejected") {
        this.logger.error(`Notification ${i} failed: ${r.reason?.message}`);
      }
    });
  }

  async sendSms(phone: string, message: string, userId: string, trackedPnrId?: string) {
    const log = await this.createNotificationLog({
      trackedPnrId: trackedPnrId || "",
      userId,
      channel: "SMS",
      recipient: phone,
      body: message,
    });

    try {
      const result = await this.smsService.send(phone, message);
      await this.updateNotificationLog(log.id, "SENT", result.messageId);
    } catch (err) {
      await this.updateNotificationLog(log.id, "FAILED", undefined, err.message);
      throw err;
    }
  }

  async sendEmail(email: string, subject: string, html: string, userId: string, trackedPnrId?: string) {
    const log = await this.createNotificationLog({
      trackedPnrId: trackedPnrId || "",
      userId,
      channel: "EMAIL",
      recipient: email,
      subject,
      body: html,
    });

    try {
      const result = await this.emailService.send(email, subject, html);
      await this.updateNotificationLog(log.id, "SENT", result.messageId);
    } catch (err) {
      await this.updateNotificationLog(log.id, "FAILED", undefined, err.message);
      throw err;
    }
  }

  private buildStatusChangeMessage(pnr: any, payload: StatusChangePayload): string {
    return `🚂 RailAI Tracker Alert

PNR: ${pnr.pnrNumber}
Status: ${payload.previousStatus} → ${payload.currentStatus}

Train: ${pnr.trainName}
Route: ${pnr.boardingStation} → ${pnr.destinationStation}
Date: ${new Date(pnr.journeyDate).toLocaleDateString("en-IN")}

${payload.currentStatus.startsWith("CNF") ? "✅ Your ticket is CONFIRMED!" : payload.currentStatus.startsWith("RAC") ? "⚠️ Your ticket is in RAC. Confirm before boarding." : "ℹ️ Status updated. Monitor for further changes."}

Check details: https://railaitracker.com/pnr/${pnr.pnrNumber}`;
  }

  private buildEmailTemplate(pnr: any, payload: StatusChangePayload): string {
    const isConfirmed = payload.currentStatus.startsWith("CNF");
    const isRac = payload.currentStatus.startsWith("RAC");
    const statusColor = isConfirmed ? "#10b981" : isRac ? "#f59e0b" : "#6366f1";
    const statusBg = isConfirmed ? "#ecfdf5" : isRac ? "#fffbeb" : "#eef2ff";

    return `<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;background:#0f172a;margin:0;padding:20px;">
  <div style="max-width:600px;margin:0 auto;background:#1e293b;border-radius:16px;overflow:hidden;border:1px solid #334155;">
    <!-- Header -->
    <div style="background:linear-gradient(135deg,#4f46e5,#7c3aed);padding:32px;text-align:center;">
      <h1 style="color:white;margin:0;font-size:24px;">🚂 RailAI Tracker</h1>
      <p style="color:rgba(255,255,255,0.8);margin:8px 0 0;">PNR Status Alert</p>
    </div>
    <!-- Status Change Banner -->
    <div style="padding:24px;background:${statusBg}20;border-left:4px solid ${statusColor};margin:24px;">
      <p style="color:#94a3b8;font-size:12px;margin:0 0 8px;text-transform:uppercase;letter-spacing:0.1em;">Status Changed</p>
      <div style="display:flex;align-items:center;gap:16px;flex-wrap:wrap;">
        <span style="font-size:18px;font-weight:700;color:#ef4444;padding:8px 16px;background:#fef2f2;border-radius:8px;">${payload.previousStatus}</span>
        <span style="font-size:20px;color:#64748b;">→</span>
        <span style="font-size:18px;font-weight:700;color:${statusColor};padding:8px 16px;background:${statusBg};border-radius:8px;">${payload.currentStatus}</span>
      </div>
    </div>
    <!-- Journey Details -->
    <div style="padding:0 24px 24px;">
      <div style="background:#0f172a;border-radius:12px;padding:20px;">
        <table style="width:100%;border-collapse:collapse;">
          <tr><td style="padding:8px 0;color:#64748b;font-size:13px;">PNR Number</td><td style="padding:8px 0;color:#f1f5f9;font-weight:600;font-family:monospace;">${pnr.pnrNumber}</td></tr>
          <tr><td style="padding:8px 0;color:#64748b;font-size:13px;">Train</td><td style="padding:8px 0;color:#f1f5f9;font-weight:600;">${pnr.trainName}</td></tr>
          <tr><td style="padding:8px 0;color:#64748b;font-size:13px;">Route</td><td style="padding:8px 0;color:#f1f5f9;">${pnr.boardingStation} → ${pnr.destinationStation}</td></tr>
          <tr><td style="padding:8px 0;color:#64748b;font-size:13px;">Date</td><td style="padding:8px 0;color:#f1f5f9;">${new Date(pnr.journeyDate).toLocaleDateString("en-IN", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</td></tr>
        </table>
      </div>
    </div>
    <!-- CTA -->
    <div style="padding:0 24px 32px;text-align:center;">
      <a href="https://railaitracker.com/dashboard" style="display:inline-block;background:linear-gradient(135deg,#4f46e5,#7c3aed);color:white;padding:14px 32px;border-radius:12px;text-decoration:none;font-weight:600;font-size:15px;">View Full Details</a>
    </div>
    <!-- Footer -->
    <div style="padding:16px 24px;border-top:1px solid #334155;text-align:center;">
      <p style="color:#475569;font-size:12px;margin:0;">RailAI Tracker · <a href="#" style="color:#6366f1;">Unsubscribe</a></p>
    </div>
  </div>
</body>
</html>`;
  }

  private async createNotificationLog(data: {
    trackedPnrId: string;
    userId: string;
    channel: string;
    recipient: string;
    subject?: string;
    body: string;
  }) {
    return this.prisma.notificationLog.create({
      data: {
        trackedPnrId: data.trackedPnrId || undefined,
        userId: data.userId,
        channel: data.channel as any,
        recipient: data.recipient,
        subject: data.subject,
        body: data.body,
        status: "PENDING",
      },
    });
  }

  private async updateNotificationLog(
    id: string,
    status: string,
    externalId?: string,
    errorMessage?: string
  ) {
    await this.prisma.notificationLog.update({
      where: { id },
      data: {
        status: status as any,
        externalId,
        errorMessage,
        sentAt: status === "SENT" ? new Date() : undefined,
      },
    });
  }
}

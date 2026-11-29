import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import * as nodemailer from "nodemailer";

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private transporter: nodemailer.Transporter;

  constructor(private config: ConfigService) {
    const provider = this.config.get("notification.emailProvider");

    if (provider === "sendgrid") {
      this.transporter = nodemailer.createTransport({
        host: "smtp.sendgrid.net",
        port: 587,
        auth: {
          user: "apikey",
          pass: this.config.get("notification.sendgrid.apiKey"),
        },
      });
    } else {
      this.transporter = nodemailer.createTransport({
        host: this.config.get("notification.smtp.host"),
        port: this.config.get("notification.smtp.port"),
        secure: this.config.get("notification.smtp.secure"),
        auth: {
          user: this.config.get("notification.smtp.user"),
          pass: this.config.get("notification.smtp.pass"),
        },
      });
    }
  }

  async send(to: string, subject: string, html: string): Promise<{ messageId: string }> {
    const fromEmail = this.config.get("notification.sendgrid.fromEmail") || "noreply@railaitracker.com";
    const fromName = this.config.get("notification.sendgrid.fromName") || "RailAI Tracker";

    const result = await this.transporter.sendMail({
      from: `"${fromName}" <${fromEmail}>`,
      to,
      subject,
      html,
    });

    this.logger.log(`Email sent to ${to}: ${result.messageId}`);
    return { messageId: result.messageId };
  }
}

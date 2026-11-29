import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
// eslint-disable-next-line @typescript-eslint/no-var-requires
const twilio = require("twilio");

@Injectable()
export class WhatsAppService {
  private readonly logger = new Logger(WhatsAppService.name);
  private twilioClient: any = null;

  constructor(private config: ConfigService) {
    const accountSid = this.config.get<string>("notification.twilio.accountSid");
    const authToken = this.config.get<string>("notification.twilio.authToken");
    if (accountSid && authToken) {
      this.twilioClient = twilio(accountSid, authToken);
    }
  }

  async send(phone: string, message: string): Promise<{ messageId: string }> {
    const provider = this.config.get<string>("notification.whatsappProvider") || "twilio";

    if (provider === "meta") {
      return this.sendViaMeta(phone, message);
    }
    return this.sendViaTwilio(phone, message);
  }

  private async sendViaTwilio(phone: string, message: string): Promise<{ messageId: string }> {
    if (!this.twilioClient) throw new Error("Twilio WhatsApp not configured");

    const whatsappFrom = this.config.get<string>("notification.twilio.whatsappNumber");
    const result = await this.twilioClient.messages.create({
      body: message,
      from: `whatsapp:${whatsappFrom}`,
      to: `whatsapp:${phone}`,
    });

    this.logger.log(`WhatsApp sent via Twilio to ${phone}: ${result.sid}`);
    return { messageId: result.sid };
  }

  private async sendViaMeta(phone: string, message: string): Promise<{ messageId: string }> {
    const accessToken = this.config.get("notification.meta.accessToken");
    const phoneNumberId = this.config.get("notification.meta.phoneNumberId");

    const response = await fetch(
      `https://graph.facebook.com/v18.0/${phoneNumberId}/messages`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          recipient_type: "individual",
          to: phone,
          type: "text",
          text: { preview_url: false, body: message },
        }),
      }
    );

    const data = await response.json() as any;
    return { messageId: data.messages?.[0]?.id || "meta-sent" };
  }
}

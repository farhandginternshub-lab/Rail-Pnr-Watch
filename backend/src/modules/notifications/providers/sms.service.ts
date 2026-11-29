import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
// eslint-disable-next-line @typescript-eslint/no-var-requires
const twilio = require("twilio");

@Injectable()
export class SmsService {
  private readonly logger = new Logger(SmsService.name);
  private twilioClient: any = null;

  constructor(private config: ConfigService) {
    const accountSid = this.config.get<string>("notification.twilio.accountSid");
    const authToken  = this.config.get<string>("notification.twilio.authToken");
    if (accountSid && authToken) {
      this.twilioClient = twilio(accountSid, authToken);
    }
  }

  async send(phone: string, message: string): Promise<{ messageId: string }> {
    const provider = this.config.get<string>("notification.smsProvider") || "fast2sms";

    switch (provider) {
      case "msg91":      return this.sendViaMSG91(phone, message);
      case "fast2sms":   return this.sendViaFast2SMS(phone, message);
      case "textbelt":   return this.sendViaTextbelt(phone, message);
      case "twilio":     return this.sendViaTwilio(phone, message);
      default:
        throw new Error(`Unknown SMS provider: ${provider}. Use msg91 | fast2sms | textbelt | twilio`);
    }
  }

  // ── MSG91 ─────────────────────────────────────────────────────
  // Free: 1500 SMS on signup — https://msg91.com
  // Best free option for Indian phone numbers.
  // Requires a DLT-registered template for transactional SMS.
  private async sendViaMSG91(phone: string, message: string): Promise<{ messageId: string }> {
    const apiKey    = this.config.get<string>("notification.msg91.apiKey");
    const senderId  = this.config.get<string>("notification.msg91.senderId") || "RAILAI";
    const templateId = this.config.get<string>("notification.msg91.templateId");

    if (!apiKey) throw new Error("MSG91_API_KEY is not set");

    // Normalize phone: MSG91 wants 91XXXXXXXXXX (no + sign)
    const mobile = phone.replace(/^\+/, "").replace(/^0+/, "");

    const response = await fetch("https://api.msg91.com/api/v5/flow/", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "authkey": apiKey,
      },
      body: JSON.stringify({
        flow_id:   templateId,
        sender:    senderId,
        mobiles:   mobile,
        // These are the template variables — adjust to match your MSG91 template
        VAR1: message,
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      throw new Error(`MSG91 error: ${err}`);
    }
    const data = await response.json() as any;
    this.logger.log(`SMS sent via MSG91 to ${phone}: ${data.request_id}`);
    return { messageId: data.request_id || "msg91-sent" };
  }

  // ── Fast2SMS ──────────────────────────────────────────────────
  // Free: 50 credits on signup, then ₹200/1000 SMS — https://fast2sms.com
  // India-only. Quick SMS route (DLT not required for quick route).
  // NOTE: "q" route requires a minimum ₹100 recharge to activate.
  //       If balance is below threshold, auto-falls back to Textbelt.
  private async sendViaFast2SMS(phone: string, message: string): Promise<{ messageId: string }> {
    const apiKey = this.config.get<string>("notification.fast2sms.apiKey");
    if (!apiKey) throw new Error("FAST2SMS_API_KEY is not set");

    // Normalize: Fast2SMS wants 10-digit number only (no country code)
    const number = phone.replace(/^\+91/, "").replace(/^\+/, "").slice(-10);

    const response = await fetch("https://www.fast2sms.com/dev/bulkV2", {
      method: "POST",
      headers: {
        "authorization": apiKey,
        "Content-Type":  "application/json",
      },
      body: JSON.stringify({
        route:     "q",        // "q" = quick transactional (no DLT needed after ₹100 recharge)
        message,
        language:  "english",
        flash:     0,
        numbers:   number,
      }),
    });

    // 400 with status_code 999 = "complete one transaction of 100 INR" — wallet below threshold
    // Auto-fallback to Textbelt so notifications never silently fail
    if (!response.ok) {
      const errText = await response.text();
      let errJson: any = {};
      try { errJson = JSON.parse(errText); } catch {}

      if (errJson.status_code === 999) {
        this.logger.warn(
          `Fast2SMS: wallet below ₹100 recharge threshold. Auto-falling back to Textbelt. ` +
          `To fix: recharge at fast2sms.com/wallet`
        );
        return this.sendViaTextbelt(phone, message);
      }
      throw new Error(`Fast2SMS error: ${errText}`);
    }

    const data = await response.json() as any;

    // return=false with status_code 999 also possible in 200 response
    if (data.return === false && data.status_code === 999) {
      this.logger.warn(`Fast2SMS: wallet below threshold, falling back to Textbelt`);
      return this.sendViaTextbelt(phone, message);
    }

    this.logger.log(`SMS sent via Fast2SMS to ${phone}: ${data.request_id}`);
    return { messageId: data.request_id || "f2sms-sent" };
  }

  // ── Textbelt ──────────────────────────────────────────────────
  // Free: 1 SMS/day, no signup — https://textbelt.com
  // API key is literally the word "textbelt" for the free quota.
  // Paid: $5 for 250 SMS, key from textbelt.com/purchase.
  private async sendViaTextbelt(phone: string, message: string): Promise<{ messageId: string }> {
    const apiKey = this.config.get<string>("notification.textbelt.apiKey") || "textbelt";

    const params = new URLSearchParams({
      phone,
      message,
      key: apiKey,
    });

    const response = await fetch("https://textbelt.com/text", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: params.toString(),
    });

    const data = await response.json() as any;
    if (!data.success) {
      throw new Error(`Textbelt error: ${data.error} (quota remaining: ${data.quotaRemaining})`);
    }
    this.logger.log(`SMS sent via Textbelt to ${phone}: ${data.textId}`);
    return { messageId: String(data.textId) };
  }

  // ── Twilio ────────────────────────────────────────────────────
  // Free trial: $15 credit (~500 SMS) — https://twilio.com
  // International + India support.
  private async sendViaTwilio(phone: string, message: string): Promise<{ messageId: string }> {
    if (!this.twilioClient) throw new Error("Twilio not configured — set TWILIO_ACCOUNT_SID and TWILIO_AUTH_TOKEN");

    const result = await this.twilioClient.messages.create({
      body: message,
      from: this.config.get<string>("notification.twilio.phoneNumber"),
      to:   phone,
    });

    this.logger.log(`SMS sent via Twilio to ${phone}: ${result.sid}`);
    return { messageId: result.sid };
  }
}

import { registerAs } from "@nestjs/config";

export default registerAs("notification", () => ({
  // ── SMS ──────────────────────────────────────────────────────
  // Supported: msg91 | fast2sms | textbelt | twilio
  smsProvider: process.env.SMS_PROVIDER || "fast2sms",

  msg91: {
    apiKey:     process.env.MSG91_API_KEY,
    senderId:   process.env.MSG91_SENDER_ID  || "RAILAI",
    templateId: process.env.MSG91_TEMPLATE_ID,
  },

  fast2sms: {
    apiKey: process.env.FAST2SMS_API_KEY,
  },

  textbelt: {
    // Free key is literally the word "textbelt" (1 SMS/day, no signup)
    // Buy a real key at textbelt.com/purchase for more quota
    apiKey: process.env.TEXTBELT_API_KEY || "textbelt",
  },

  twilio: {
    accountSid:  process.env.TWILIO_ACCOUNT_SID,
    authToken:   process.env.TWILIO_AUTH_TOKEN,
    phoneNumber: process.env.TWILIO_PHONE_NUMBER,
  },

  // ── Email ─────────────────────────────────────────────────────
  // Supported: gmail | sendgrid
  emailProvider: process.env.EMAIL_PROVIDER || "gmail",

  smtp: {
    host:   process.env.SMTP_HOST   || "smtp.gmail.com",
    port:   parseInt(process.env.SMTP_PORT || "587", 10),
    secure: process.env.SMTP_SECURE === "true",
    user:   process.env.SMTP_USER,
    pass:   process.env.SMTP_PASS,
  },

  sendgrid: {
    apiKey:    process.env.SENDGRID_API_KEY,
    fromEmail: process.env.SENDGRID_FROM_EMAIL || "noreply@railaitracker.com",
    fromName:  process.env.SENDGRID_FROM_NAME  || "RailAI Tracker",
  },
}));

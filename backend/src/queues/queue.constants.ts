export const QUEUE_NAMES = {
  PNR_CHECK: "pnr-check",
  NOTIFICATION_DISPATCH: "notification-dispatch",
  AI_PREDICTION: "ai-prediction",
} as const;

export const JOB_NAMES = {
  CHECK_PNR: "check-pnr",
  GENERATE_PREDICTION: "generate-prediction",
  SEND_NOTIFICATION: "send-notification",
  SEND_SMS: "send-sms",
  SEND_EMAIL: "send-email",
} as const;

import { registerAs } from "@nestjs/config";

export default registerAs("app", () => ({
  nodeEnv: process.env.NODE_ENV || "development",
  port: parseInt(process.env.PORT || "3001", 10),
  apiVersion: "v1",
  corsOrigins: process.env.ALLOWED_ORIGINS?.split(",") || ["http://localhost:3000"],
  pnrCheckIntervalMinutes: parseInt(process.env.PNR_CHECK_INTERVAL_MINUTES || "15", 10),
  pnrPreChartIntervalMinutes: parseInt(process.env.PNR_PRE_CHART_INTERVAL_MINUTES || "5", 10),
}));

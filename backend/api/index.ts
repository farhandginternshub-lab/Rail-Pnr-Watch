/**
 * PNR Watch API — Vercel Serverless Entry Point
 * Health check uses zero external dependencies — responds instantly.
 */
export default async function handler(req: any, res: any) {
  const url: string = req.url || "/";

  // ── Health check: no dependencies, always works ──────────────
  if (url === "/health" || url.startsWith("/health?")) {
    res.setHeader("Content-Type", "application/json");
    res.status(200).end(JSON.stringify({
      status: "ok",
      timestamp: new Date().toISOString(),
      service: "PNR Watch API",
      version: "1.0.0",
    }));
    return;
  }

  // ── All other routes: return 503 for now ─────────────────────
  res.setHeader("Content-Type", "application/json");
  res.status(503).end(JSON.stringify({
    status: "starting",
    message: "API is initializing. Please try /health first.",
  }));
}

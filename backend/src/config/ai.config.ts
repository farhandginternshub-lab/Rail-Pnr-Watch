import { registerAs } from "@nestjs/config";

// ─────────────────────────────────────────────────────────────────────────────
// AI Provider Configuration
//
// Supported providers (set AI_PROVIDER env var):
//
//  "openai"  — OpenAI GPT-4o-mini  (needs billing credit, cheapest at $5)
//              https://platform.openai.com/api-keys
//
//  "groq"    — Groq LLaMA 3.1 8B   FREE — 14,400 req/day, no credit card
//              Fastest inference (~200 tokens/sec). Best free option.
//              Signup: https://console.groq.com  → API Keys → Create
//              Models: llama-3.1-8b-instant | llama-3.3-70b-versatile | gemma2-9b-it
//
//  "gemini"  — Google Gemini 1.5 Flash  FREE — 1,500 req/day, no credit card
//              OpenAI-compatible endpoint, easy drop-in replacement.
//              Signup: https://aistudio.google.com  → Get API Key
//              Models: gemini-1.5-flash | gemini-1.5-pro | gemini-2.0-flash-exp
//
//  "mistral" — Mistral Small  FREE trial credits, then cheap
//              Signup: https://console.mistral.ai
//
// All providers use the OpenAI-compatible chat completions format,
// so @langchain/openai works with all of them via custom baseURL.
// ─────────────────────────────────────────────────────────────────────────────

const PROVIDER_CONFIGS: Record<string, { baseURL: string; defaultModel: string }> = {
  openai: {
    baseURL:      "https://api.openai.com/v1",
    defaultModel: "gpt-4o-mini",
  },
  groq: {
    baseURL:      "https://api.groq.com/openai/v1",
    defaultModel: "llama-3.1-8b-instant",
  },
  gemini: {
    // Google's official OpenAI-compatible endpoint
    baseURL:      "https://generativelanguage.googleapis.com/v1beta/openai",
    defaultModel: "gemini-1.5-flash",
  },
  mistral: {
    baseURL:      "https://api.mistral.ai/v1",
    defaultModel: "mistral-small-latest",
  },
};

export default registerAs("ai", () => {
  const provider = (process.env.AI_PROVIDER || "groq").toLowerCase();
  const providerCfg = PROVIDER_CONFIGS[provider] ?? PROVIDER_CONFIGS["groq"];

  return {
    provider,
    baseURL:  providerCfg.baseURL,
    apiKey:   process.env.AI_API_KEY || process.env.OPENAI_API_KEY || "",
    model:    process.env.AI_MODEL   || process.env.OPENAI_MODEL   || providerCfg.defaultModel,

    // Legacy openai-specific keys (kept for backward compat)
    openai: {
      apiKey:         process.env.OPENAI_API_KEY,
      model:          process.env.OPENAI_MODEL || "gpt-4o-mini",
      embeddingModel: process.env.OPENAI_EMBEDDING_MODEL || "text-embedding-3-small",
    },

    predictionConfidenceThreshold: parseFloat(process.env.AI_PREDICTION_CONFIDENCE_THRESHOLD || "0.7"),
    maxHistoricalDataMonths:       parseInt(process.env.AI_HISTORICAL_DATA_MONTHS || "36", 10),
  };
});

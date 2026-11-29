import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { ChatOpenAI } from "@langchain/openai";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { PrismaService } from "../../common/prisma/prisma.service";
import { PredictionEngineService } from "./prediction-engine.service";

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);
  private llm: ChatOpenAI;

  constructor(
    private config: ConfigService,
    private prisma: PrismaService,
    private predictionEngine: PredictionEngineService
  ) {
    const provider  = this.config.get<string>("ai.provider")  || "groq";
    const apiKey    = this.config.get<string>("ai.apiKey")    || "";
    const model     = this.config.get<string>("ai.model")     || "llama-3.1-8b-instant";
    const baseURL   = this.config.get<string>("ai.baseURL");

    this.logger.log(`🧠 AI provider: ${provider} | model: ${model}`);

    // ChatOpenAI from @langchain/openai supports any OpenAI-compatible endpoint
    // via the `configuration.baseURL` option — works with Groq, Gemini, Mistral, etc.
    this.llm = new ChatOpenAI({
      openAIApiKey: apiKey,
      modelName:    model,
      temperature:  0.3,
      maxTokens:    500,
      configuration: baseURL ? { baseURL } : undefined,
    });
  }

  async generatePrediction(trackedPnrId: string) {
    const pnr = await this.prisma.trackedPNR.findUnique({
      where: { id: trackedPnrId },
      include: {
        passengers: true,
        statusHistory: { orderBy: { changedAt: "desc" }, take: 10 },
      },
    });

    if (!pnr) return;

    const passengers = pnr.passengers;
    const primaryStatus = passengers[0]?.currentStatus || "UNKNOWN";

    // Get statistical prediction from ML engine
    const stats = await this.predictionEngine.getPredictionStats(
      pnr.trainNumber,
      pnr.classCode,
      primaryStatus,
      pnr.journeyDate
    );

    // Generate AI explanation using LangChain
    let reasoning = "";
    try {
      reasoning = await this.generateReasoning(pnr, stats);
    } catch (err) {
      this.logger.warn(`LLM reasoning generation failed: ${err.message}`);
      reasoning = this.getFallbackReasoning(stats, primaryStatus, pnr.trainName);
    }

    // Generate alternate suggestions
    const alternateTrains = await this.getAlternateTrains(
      pnr.boardingStation,
      pnr.destinationStation,
      pnr.journeyDate.toISOString()
    );

    // Save prediction
    const prediction = await this.prisma.aIPrediction.create({
      data: {
        trackedPnrId,
        confirmationChance: stats.confirmationChance,
        racChance: stats.racChance,
        wlRisk: stats.wlRisk,
        confidence: stats.confidence,
        reasoning,
        alternateTrains: alternateTrains as any,
        modelVersion: "2.0",
      },
    });

    this.logger.log(
      `🧠 Prediction generated for PNR ${pnr.pnrNumber}: ${stats.confirmationChance}% confirmation`
    );
    return prediction;
  }

  private async generateReasoning(pnr: any, stats: any): Promise<string> {
    const messages = [
      new SystemMessage(SYSTEM_PROMPT),
      new HumanMessage(
        `Analyze this PNR and generate a prediction explanation in 2-3 sentences:
        
Train: ${pnr.trainName} (${pnr.trainNumber})
Route: ${pnr.boardingStation} → ${pnr.destinationStation}
Journey Date: ${pnr.journeyDate.toISOString().split("T")[0]}
Class: ${pnr.classCode}, Quota: ${pnr.quota}
Current Status: ${pnr.passengers[0]?.currentStatus}
Historical Confirmation Rate: ${stats.confirmationChance}%
Historical Data Points: ${stats.dataPoints} records (${stats.monthsAnalyzed} months)
Season: ${stats.season}
Current WL Movement: ${stats.wlMovementRate} per hour

Provide a concise, factual explanation for why the prediction is ${stats.confirmationChance}% confirmation.`
      ),
    ];

    const response = await this.llm.invoke(messages);
    return response.content.toString();
  }

  private getFallbackReasoning(stats: any, status: string, trainName: string): string {
    const wlNum = parseInt(status.replace(/\D/g, "") || "0");
    return `Based on historical analysis of ${trainName}, waitlist position ${wlNum} in this class has shown a ${stats.confirmationChance}% confirmation rate over the past ${stats.monthsAnalyzed} months. ${wlNum <= 10 ? "This is a favorable waitlist position with strong confirmation likelihood." : "Chart preparation patterns suggest moderate confirmation chances."} AI confidence level: ${Math.round(stats.confidence * 100)}%.`;
  }

  async getAlternateTrains(from: string, to: string, date: string) {
    // In production: query Railways API for trains between stations
    return [
      { trainNumber: "12302", trainName: "New Delhi Rajdhani", availableSeats: 8, departure: "08:40" },
      { trainNumber: "12309", trainName: "Rajendra Nagar Express", availableSeats: 23, departure: "11:15" },
    ];
  }

  async analyzeQuery(query: string): Promise<string> {
    const messages = [
      new SystemMessage(TRAVEL_ASSISTANT_PROMPT),
      new HumanMessage(query),
    ];
    const response = await this.llm.invoke(messages);
    return response.content.toString();
  }
}

const SYSTEM_PROMPT = `You are an expert Indian Railways PNR prediction analyst with deep knowledge of:
- Waitlist (WL) movement patterns across all train types
- Seasonal trends (festive seasons, holidays, regional patterns)  
- Chart preparation timing and final allocation patterns
- Class-wise quota management (GN, TQ, PT, LD, SS quotas)
- Historical confirmation rates across different zones and routes

Provide accurate, concise, data-driven prediction explanations. Be specific about why a PNR will likely confirm or not. 
Never speculate beyond the data. Keep explanations under 3 sentences. Focus on key factors only.`;

const TRAVEL_ASSISTANT_PROMPT = `You are RailAI, an intelligent Indian Railways travel assistant.
You help passengers with:
- Understanding PNR status and what it means
- Train selection and route planning
- Ticket booking strategies (Tatkal, quota management)
- Refund rules and cancellation policies
- Alternative travel options

Be helpful, accurate, and concise. If you don't have specific real-time data, acknowledge this clearly.
Always recommend checking official IRCTC sources for final confirmation.`;

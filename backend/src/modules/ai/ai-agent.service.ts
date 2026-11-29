import { Injectable, Logger } from "@nestjs/common";
import { ChatOpenAI } from "@langchain/openai";
import { AgentExecutor, createOpenAIFunctionsAgent } from "langchain/agents";
import { DynamicTool } from "@langchain/core/tools";
import { ChatPromptTemplate, MessagesPlaceholder } from "@langchain/core/prompts";
import { ConfigService } from "@nestjs/config";
import { PrismaService } from "../../common/prisma/prisma.service";

@Injectable()
export class AiAgentService {
  private readonly logger = new Logger(AiAgentService.name);
  private agentExecutor: AgentExecutor | null = null;

  constructor(
    private config: ConfigService,
    private prisma: PrismaService
  ) {}

  async getOrCreateAgent(): Promise<AgentExecutor> {
    if (this.agentExecutor) return this.agentExecutor;

    const llm = new ChatOpenAI({
      openAIApiKey: this.config.get("ai.openai.apiKey"),
      modelName: "gpt-4o-mini",
      temperature: 0,
    });

    const tools = [
      new DynamicTool({
        name: "get_pnr_history",
        description: "Get historical WL movement data for a train and class. Input: JSON with trainNumber and classCode",
        func: async (input) => {
          try {
            const { trainNumber, classCode } = JSON.parse(input);
            const count = await this.prisma.pNRStatusHistory.count({
              where: { trackedPnr: { trainNumber, classCode } },
            });
            return JSON.stringify({ trainNumber, classCode, historicalRecords: count });
          } catch {
            return JSON.stringify({ error: "Failed to fetch history" });
          }
        },
      }),
      new DynamicTool({
        name: "get_seat_availability_context",
        description: "Get context about seat availability patterns for a route",
        func: async (input) => {
          // In production: query availability API
          return JSON.stringify({
            route: input,
            avgFillRate: "87%",
            bestBookingWindow: "60-90 days",
          });
        },
      }),
    ];

    const prompt = ChatPromptTemplate.fromMessages([
      ["system", AGENT_SYSTEM_PROMPT],
      ["human", "{input}"],
      new MessagesPlaceholder("agent_scratchpad"),
    ]);

    const agent = await createOpenAIFunctionsAgent({ llm, tools, prompt });
    this.agentExecutor = new AgentExecutor({ agent, tools, maxIterations: 5 });

    return this.agentExecutor;
  }

  async runAgent(input: string): Promise<string> {
    try {
      const executor = await this.getOrCreateAgent();
      const result = await executor.invoke({ input });
      return result.output;
    } catch (error) {
      this.logger.error(`Agent execution failed: ${error.message}`);
      return "I encountered an error analyzing this request. Please try again.";
    }
  }
}

const AGENT_SYSTEM_PROMPT = `You are RailAI Agent, an expert Indian Railways AI assistant with tool access.

Your capabilities:
1. Analyze PNR confirmation probabilities using historical data
2. Provide travel recommendations and alternate options  
3. Explain railway policies (refunds, cancellations, quota management)
4. Help with train selection and route planning

When analyzing PNR predictions:
- Always use get_pnr_history to check historical patterns
- Factor in season, quota type, and train category
- Provide confidence-scored predictions with reasoning

Always be accurate, helpful, and direct. Acknowledge data limitations when present.`;

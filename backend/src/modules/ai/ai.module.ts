import { Module } from "@nestjs/common";
import { AiController } from "./ai.controller";
import { AiService } from "./ai.service";
import { PredictionEngineService } from "./prediction-engine.service";
import { AiAgentService } from "./ai-agent.service";

@Module({
  controllers: [AiController],
  providers: [AiService, PredictionEngineService, AiAgentService],
  exports: [AiService],
})
export class AiModule {}

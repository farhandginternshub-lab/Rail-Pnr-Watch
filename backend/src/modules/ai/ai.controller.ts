import { Controller, Post, Get, Body, Param, UseGuards, Req } from "@nestjs/common";
import { ApiTags, ApiBearerAuth, ApiOperation } from "@nestjs/swagger";
import { AuthGuard } from "@nestjs/passport";
import { AiService } from "./ai.service";
import { IsString } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";

class AiQueryDto {
  @ApiProperty({ example: "Will my WL 8 ticket confirm for Rajdhani Express?" })
  @IsString()
  query: string;
}

@ApiTags("ai")
@ApiBearerAuth()
@UseGuards(AuthGuard("jwt"))
@Controller("ai")
export class AiController {
  constructor(private aiService: AiService) {}

  @Post("query")
  @ApiOperation({ summary: "Ask RailAI assistant a travel-related question" })
  askAssistant(@Body() dto: AiQueryDto) {
    return this.aiService.analyzeQuery(dto.query);
  }

  @Post("predict/:pnrId")
  @ApiOperation({ summary: "Generate fresh AI prediction for a tracked PNR" })
  generatePrediction(@Param("pnrId") pnrId: string) {
    return this.aiService.generatePrediction(pnrId);
  }
}

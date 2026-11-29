import { Process, Processor } from "@nestjs/bull";
import { Logger } from "@nestjs/common";
import { Job } from "bull";
import { PnrMonitorService } from "../modules/pnr/pnr-monitor.service";
import { AiService } from "../modules/ai/ai.service";
import { QUEUE_NAMES, JOB_NAMES } from "../queues/queue.constants";

@Processor(QUEUE_NAMES.PNR_CHECK)
export class PnrCheckWorker {
  private readonly logger = new Logger(PnrCheckWorker.name);

  constructor(
    private pnrMonitorService: PnrMonitorService,
    private aiService: AiService
  ) {}

  @Process(JOB_NAMES.CHECK_PNR)
  async handlePnrCheck(job: Job<{ trackedPnrId: string; force?: boolean; priority?: string }>) {
    const { trackedPnrId } = job.data;
    this.logger.debug(`🔍 Checking PNR for tracked ID: ${trackedPnrId}`);

    try {
      await this.pnrMonitorService.checkSinglePnr(trackedPnrId);
    } catch (error) {
      this.logger.error(`PNR check failed for ${trackedPnrId}: ${error.message}`);
      throw error; // Allow Bull retry logic
    }
  }

  @Process(JOB_NAMES.GENERATE_PREDICTION)
  async handleGeneratePrediction(job: Job<{ trackedPnrId: string }>) {
    const { trackedPnrId } = job.data;
    this.logger.debug(`🧠 Generating AI prediction for: ${trackedPnrId}`);

    try {
      await this.aiService.generatePrediction(trackedPnrId);
    } catch (error) {
      this.logger.error(`AI prediction failed for ${trackedPnrId}: ${error.message}`);
      // Don't rethrow — predictions are non-critical
    }
  }
}

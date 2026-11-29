import { Injectable, Logger } from "@nestjs/common";
import { Cron, CronExpression } from "@nestjs/schedule";
import { InjectQueue } from "@nestjs/bull";
import { Queue } from "bull";
import { PrismaService } from "../../common/prisma/prisma.service";
import { PnrApiService } from "./pnr-api.service";
import { PnrService } from "./pnr.service";
import { QUEUE_NAMES, JOB_NAMES } from "../../queues/queue.constants";

@Injectable()
export class PnrMonitorService {
  private readonly logger = new Logger(PnrMonitorService.name);

  constructor(
    private prisma: PrismaService,
    private pnrApiService: PnrApiService,
    private pnrService: PnrService,
    @InjectQueue(QUEUE_NAMES.PNR_CHECK) private pnrQueue: Queue
  ) {}

  /**
   * Main cron job: runs every 15 minutes
   * Finds all active PNRs due for a check and queues them
   */
  @Cron("*/15 * * * *", { name: "pnr-batch-scheduler" })
  async schedulePnrChecks() {
    const now = new Date();
    const pnrs = await this.prisma.trackedPNR.findMany({
      where: {
        trackingEnabled: true,
        OR: [{ nextCheckAt: { lte: now } }, { nextCheckAt: null }],
        journeyDate: { gte: new Date(now.getTime() - 24 * 60 * 60 * 1000) }, // Within last 24h
      },
      select: { id: true, pnrNumber: true, chartPrepared: true },
      take: 1000,
    });

    this.logger.log(`📋 Scheduling ${pnrs.length} PNR checks`);

    for (const pnr of pnrs) {
      // Higher frequency for pre-chart PNRs
      const delay = pnr.chartPrepared ? 0 : Math.random() * 30_000; // Stagger to avoid burst
      await this.pnrQueue.add(
        JOB_NAMES.CHECK_PNR,
        { trackedPnrId: pnr.id },
        { delay, jobId: `check-${pnr.id}-${Date.now()}` }
      );
    }
  }

  /**
   * Pre-chart preparation checks: every 5 minutes for journeys today/tomorrow
   */
  @Cron("*/5 * * * *", { name: "pre-chart-pnr-checker" })
  async preChartChecks() {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(23, 59, 59, 999);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const pnrs = await this.prisma.trackedPNR.findMany({
      where: {
        trackingEnabled: true,
        chartPrepared: false,
        journeyDate: { gte: today, lte: tomorrow },
      },
      select: { id: true, pnrNumber: true },
    });

    if (pnrs.length > 0) {
      this.logger.log(`⚡ Pre-chart: scheduling ${pnrs.length} urgent PNR checks`);
      for (const pnr of pnrs) {
        await this.pnrQueue.add(
          JOB_NAMES.CHECK_PNR,
          { trackedPnrId: pnr.id, priority: "HIGH" },
          { priority: 1, jobId: `pre-chart-${pnr.id}-${Date.now()}` }
        );
      }
    }
  }

  /**
   * Cleanup: disable tracking for completed journeys older than 2 days
   */
  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT, { name: "journey-cleanup" })
  async cleanupCompletedJourneys() {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - 2);

    const result = await this.prisma.trackedPNR.updateMany({
      where: { journeyDate: { lt: cutoff }, trackingEnabled: true },
      data: { trackingEnabled: false },
    });

    this.logger.log(`🧹 Disabled tracking for ${result.count} completed journeys`);
  }

  /**
   * Process a single PNR check (called by queue worker)
   */
  async checkSinglePnr(trackedPnrId: string): Promise<void> {
    const tracked = await this.prisma.trackedPNR.findUnique({
      where: { id: trackedPnrId },
      include: { passengers: true },
    });

    if (!tracked || !tracked.trackingEnabled) return;

    try {
      const freshData = await this.pnrApiService.fetchPnrStatus(tracked.pnrNumber);

      const changes = await this.pnrService.detectAndProcessStatusChange(trackedPnrId, freshData);

      // Update next check time (5 min if pre-chart, 15 min otherwise)
      const intervalMs = tracked.chartPrepared ? 5 * 60 * 1000 : 15 * 60 * 1000;
      await this.prisma.trackedPNR.update({
        where: { id: trackedPnrId },
        data: {
          lastCheckedAt: new Date(),
          nextCheckAt: new Date(Date.now() + intervalMs),
          chartPrepared: freshData.chartPrepared,
        },
      });

      if (changes && changes.length > 0) {
        this.logger.log(`🔄 Status change detected for PNR ${tracked.pnrNumber}: ${changes.length} passenger(s) updated`);
      }
    } catch (error) {
      this.logger.error(`❌ Failed to check PNR ${tracked.pnrNumber}: ${error.message}`);
      // Reschedule with backoff
      await this.prisma.trackedPNR.update({
        where: { id: trackedPnrId },
        data: { nextCheckAt: new Date(Date.now() + 30 * 60 * 1000) }, // 30min backoff
      });
    }
  }
}

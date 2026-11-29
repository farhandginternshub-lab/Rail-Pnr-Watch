import { Injectable, Logger, NotFoundException, BadRequestException } from "@nestjs/common";
import { InjectQueue } from "@nestjs/bull";
import { Queue } from "bull";
import { PrismaService } from "../../common/prisma/prisma.service";
import { PnrApiService } from "./pnr-api.service";
import { AiService } from "../ai/ai.service";
import { TrackPnrDto } from "./dto/track-pnr.dto";
import { QUEUE_NAMES, JOB_NAMES } from "../../queues/queue.constants";

@Injectable()
export class PnrService {
  private readonly logger = new Logger(PnrService.name);

  constructor(
    private prisma: PrismaService,
    private pnrApiService: PnrApiService,
    private aiService: AiService,
    @InjectQueue(QUEUE_NAMES.PNR_CHECK) private pnrQueue: Queue,
    @InjectQueue(QUEUE_NAMES.NOTIFICATION_DISPATCH) private notifQueue: Queue
  ) {}

  async trackPnr(userId: string, dto: TrackPnrDto) {
    // Validate PNR format
    if (!/^\d{10}$/.test(dto.pnrNumber)) {
      throw new BadRequestException("PNR must be exactly 10 digits");
    }

    // Check if already tracked
    const existing = await this.prisma.trackedPNR.findUnique({
      where: { userId_pnrNumber: { userId, pnrNumber: dto.pnrNumber } },
    });
    if (existing) throw new BadRequestException("PNR already being tracked");

    // Check plan limits
    const count = await this.prisma.trackedPNR.count({
      where: { userId, trackingEnabled: true },
    });
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    const limits = { FREE: 5, PRO: 50, ENTERPRISE: 999 };
    if (count >= limits[user!.plan]) {
      throw new BadRequestException(`Plan limit reached. Upgrade to track more PNRs.`);
    }

    // Fetch initial PNR status from Railways API
    const pnrData = await this.pnrApiService.fetchPnrStatus(dto.pnrNumber);

    // Save to DB
    const tracked = await this.prisma.trackedPNR.create({
      data: {
        userId,
        pnrNumber: dto.pnrNumber,
        trainNumber: pnrData.trainNumber,
        trainName: pnrData.trainName,
        journeyDate: new Date(pnrData.journeyDate),
        boardingStation: pnrData.boardingStation,
        boardingStationName: pnrData.boardingStationName,
        destinationStation: pnrData.destinationStation,
        destinationStationName: pnrData.destinationStationName,
        departureTime: pnrData.departureTime,
        arrivalTime: pnrData.arrivalTime,
        duration: pnrData.duration,
        distanceKm: pnrData.distanceKm,
        classCode: pnrData.classCode,
        quota: pnrData.quota,
        chartPrepared: pnrData.chartPrepared,
        trackingEnabled: true,
        lastCheckedAt: new Date(),
        nextCheckAt: new Date(Date.now() + 15 * 60 * 1000),
        passengers: {
          createMany: {
            data: pnrData.passengers.map((p, idx) => ({
              passengerIndex: idx + 1,
              name: p.name,
              age: p.age,
              gender: p.gender,
              bookingStatus: p.bookingStatus,
              currentStatus: p.currentStatus,
              coachNumber: p.coachNumber,
              berthNumber: p.berthNumber,
              berthType: p.berthType,
            })),
          },
        },
      },
      include: { passengers: true },
    });

    // Update notification preferences if provided
    if (dto.notificationChannels || dto.phone || dto.email) {
      await this.prisma.notificationPreference.upsert({
        where: { userId },
        create: {
          userId,
          phone: dto.phone,
          email: dto.email,
          smsEnabled: dto.notificationChannels?.includes("SMS") ?? true,
          emailEnabled: dto.notificationChannels?.includes("Email") ?? true,
        },
        update: {
          phone: dto.phone ?? undefined,
          email: dto.email ?? undefined,
        },
      });
    }

    // Queue AI prediction generation
    await this.pnrQueue.add(JOB_NAMES.GENERATE_PREDICTION, { trackedPnrId: tracked.id }, { delay: 2000 });

    // Schedule first check
    await this.pnrQueue.add(JOB_NAMES.CHECK_PNR, { trackedPnrId: tracked.id }, { delay: 60_000 });

    this.logger.log(`✅ Started tracking PNR ${dto.pnrNumber} for user ${userId}`);
    return tracked;
  }

  async getUserPnrs(userId: string) {
    return this.prisma.trackedPNR.findMany({
      where: { userId },
      include: {
        passengers: true,
        aiPredictions: { orderBy: { generatedAt: "desc" }, take: 1 },
      },
      orderBy: { createdAt: "desc" },
    });
  }

  async getPnrDetail(userId: string, pnrId: string) {
    const pnr = await this.prisma.trackedPNR.findFirst({
      where: { id: pnrId, userId },
      include: {
        passengers: true,
        statusHistory: { orderBy: { changedAt: "desc" }, take: 20 },
        aiPredictions: { orderBy: { generatedAt: "desc" }, take: 5 },
        notifications: { orderBy: { createdAt: "desc" }, take: 10 },
      },
    });
    if (!pnr) throw new NotFoundException("PNR not found");
    return pnr;
  }

  async refreshPnr(userId: string, pnrId: string) {
    const pnr = await this.prisma.trackedPNR.findFirst({
      where: { id: pnrId, userId },
    });
    if (!pnr) throw new NotFoundException("PNR not found");

    await this.pnrQueue.add(JOB_NAMES.CHECK_PNR, { trackedPnrId: pnrId, force: true });
    return { message: "PNR refresh queued" };
  }

  async stopTracking(userId: string, pnrId: string) {
    const pnr = await this.prisma.trackedPNR.findFirst({
      where: { id: pnrId, userId },
    });
    if (!pnr) throw new NotFoundException("PNR not found");

    await this.prisma.trackedPNR.update({
      where: { id: pnrId },
      data: { trackingEnabled: false },
    });
    return { message: "PNR tracking stopped" };
  }

  async deletePnr(userId: string, pnrId: string) {
    const pnr = await this.prisma.trackedPNR.findFirst({
      where: { id: pnrId, userId },
    });
    if (!pnr) throw new NotFoundException("PNR not found");

    await this.prisma.trackedPNR.delete({ where: { id: pnrId } });
    return { message: "PNR removed from tracking" };
  }

  async detectAndProcessStatusChange(trackedPnrId: string, newPnrData: any) {
    const pnr = await this.prisma.trackedPNR.findUnique({
      where: { id: trackedPnrId },
      include: { passengers: true, _count: { select: { passengers: true } } },
    });
    if (!pnr) return;

    const changes: Array<{ passengerIdx: number; from: string; to: string; type: string }> = [];

    for (let i = 0; i < newPnrData.passengers.length; i++) {
      const oldStatus = pnr.passengers[i]?.currentStatus;
      const newStatus = newPnrData.passengers[i]?.currentStatus;

      if (oldStatus && newStatus && oldStatus !== newStatus) {
        const changeType = this.classifyStatusChange(oldStatus, newStatus);
        changes.push({ passengerIdx: i, from: oldStatus, to: newStatus, type: changeType });

        // Record history
        await this.prisma.pNRStatusHistory.create({
          data: {
            trackedPnrId,
            previousStatus: oldStatus,
            currentStatus: newStatus,
            changeType: changeType as any,
            rawApiResponse: newPnrData,
          },
        });

        // Update passenger
        await this.prisma.pNRPassenger.update({
          where: { id: pnr.passengers[i].id },
          data: {
            currentStatus: newStatus,
            coachNumber: newPnrData.passengers[i].coachNumber,
            berthNumber: newPnrData.passengers[i].berthNumber,
            berthType: newPnrData.passengers[i].berthType,
          },
        });
      }
    }

    // Update chart status
    if (newPnrData.chartPrepared && !pnr.chartPrepared) {
      await this.prisma.trackedPNR.update({
        where: { id: trackedPnrId },
        data: { chartPrepared: true },
      });
    }

    // Queue notifications for each change
    for (const change of changes) {
      await this.notifQueue.add(JOB_NAMES.SEND_NOTIFICATION, {
        trackedPnrId,
        userId: pnr.userId,
        previousStatus: change.from,
        currentStatus: change.to,
        changeType: change.type,
      });
    }

    return changes;
  }

  private classifyStatusChange(from: string, to: string): string {
    if (from.startsWith("WL") && to.startsWith("RAC")) return "WL_TO_RAC";
    if (from.startsWith("WL") && to.startsWith("CNF")) return "WL_TO_CNF";
    if (from.startsWith("RAC") && to.startsWith("CNF")) return "RAC_TO_CNF";
    if (to === "CAN") return "CANCELLED";
    if (to.startsWith("CNF") && from.startsWith("CNF")) return "BERTH_ALLOTTED";
    return "OTHER";
  }
}

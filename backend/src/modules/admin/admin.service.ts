import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../common/prisma/prisma.service";

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService) {}

  async getDashboardStats() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [
      totalUsers, activeUsers, totalPnrs, activePnrs,
      totalNotifications, todayNotifications, failedNotifications
    ] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.user.count({ where: { isActive: true } }),
      this.prisma.trackedPNR.count(),
      this.prisma.trackedPNR.count({ where: { trackingEnabled: true } }),
      this.prisma.notificationLog.count(),
      this.prisma.notificationLog.count({ where: { createdAt: { gte: today } } }),
      this.prisma.notificationLog.count({ where: { status: "FAILED" } }),
    ]);

    return {
      users: { total: totalUsers, active: activeUsers },
      pnrs: { total: totalPnrs, active: activePnrs },
      notifications: {
        total: totalNotifications,
        today: todayNotifications,
        failed: failedNotifications,
        deliveryRate: totalNotifications > 0
          ? ((totalNotifications - failedNotifications) / totalNotifications * 100).toFixed(1)
          : "100",
      },
    };
  }

  async getUsers(page = 1, limit = 20, search?: string) {
    const skip = (page - 1) * limit;
    const where = search
      ? { OR: [{ email: { contains: search } }, { name: { contains: search } }, { phone: { contains: search } }] }
      : {};

    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        select: { id: true, email: true, phone: true, name: true, role: true, plan: true, isActive: true, createdAt: true, lastLoginAt: true, _count: { select: { trackedPnrs: true } } },
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
      this.prisma.user.count({ where }),
    ]);

    return { users, total, page, limit };
  }

  async getNotificationLogs(page = 1, limit = 50) {
    const skip = (page - 1) * limit;
    const [logs, total] = await Promise.all([
      this.prisma.notificationLog.findMany({
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
      this.prisma.notificationLog.count(),
    ]);
    return { logs, total, page, limit };
  }

  async getAuditLogs(page = 1, limit = 50) {
    const skip = (page - 1) * limit;
    const [logs, total] = await Promise.all([
      this.prisma.auditLog.findMany({
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
        include: { user: { select: { email: true, name: true } } },
      }),
      this.prisma.auditLog.count(),
    ]);
    return { logs, total, page, limit };
  }
}

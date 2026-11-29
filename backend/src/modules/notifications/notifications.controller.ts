import { Controller, Get, UseGuards, Req, Query } from "@nestjs/common";
import { ApiTags, ApiBearerAuth, ApiOperation } from "@nestjs/swagger";
import { AuthGuard } from "@nestjs/passport";
import { PrismaService } from "../../common/prisma/prisma.service";

@ApiTags("notifications")
@ApiBearerAuth()
@UseGuards(AuthGuard("jwt"))
@Controller("notifications")
export class NotificationsController {
  constructor(private prisma: PrismaService) {}

  @Get()
  @ApiOperation({ summary: "Get notification history for the authenticated user" })
  async getNotifications(@Req() req: any, @Query("page") page = 1, @Query("limit") limit = 20) {
    const skip = (page - 1) * limit;
    const [notifications, total] = await Promise.all([
      this.prisma.notificationLog.findMany({
        where: { userId: req.user.id },
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
      this.prisma.notificationLog.count({ where: { userId: req.user.id } }),
    ]);

    return { notifications, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  @Get("stats")
  @ApiOperation({ summary: "Get notification statistics" })
  async getStats(@Req() req: any) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [total, today_count, failed] = await Promise.all([
      this.prisma.notificationLog.count({ where: { userId: req.user.id } }),
      this.prisma.notificationLog.count({ where: { userId: req.user.id, createdAt: { gte: today } } }),
      this.prisma.notificationLog.count({ where: { userId: req.user.id, status: "FAILED" } }),
    ]);

    return { total, today: today_count, failed, deliveryRate: total > 0 ? ((total - failed) / total * 100).toFixed(1) + "%" : "N/A" };
  }
}

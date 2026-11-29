import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../common/prisma/prisma.service";

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async findById(id: string) {
    return this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true, email: true, phone: true, name: true, avatarUrl: true,
        role: true, plan: true, isEmailVerified: true, isPhoneVerified: true,
        lastLoginAt: true, createdAt: true,
      },
    });
  }

  async updateProfile(id: string, data: { name?: string; email?: string; phone?: string }) {
    return this.prisma.user.update({ where: { id }, data });
  }

  async getNotificationPrefs(userId: string) {
    return this.prisma.notificationPreference.findUnique({ where: { userId } });
  }

  async updateNotificationPrefs(userId: string, data: any) {
    return this.prisma.notificationPreference.upsert({
      where: { userId },
      create: { ...data, userId },
      update: data,
    });
  }
}

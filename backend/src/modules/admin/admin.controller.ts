import { Controller, Get, Query, UseGuards } from "@nestjs/common";
import { ApiTags, ApiBearerAuth, ApiOperation } from "@nestjs/swagger";
import { AuthGuard } from "@nestjs/passport";
import { AdminService } from "./admin.service";
import { Roles } from "../../common/decorators/roles.decorator";
import { RolesGuard } from "../../common/guards/roles.guard";

@ApiTags("admin")
@ApiBearerAuth()
@UseGuards(AuthGuard("jwt"), RolesGuard)
@Roles("ADMIN", "SUPER_ADMIN")
@Controller("admin")
export class AdminController {
  constructor(private adminService: AdminService) {}

  @Get("dashboard")
  @ApiOperation({ summary: "Get admin dashboard statistics" })
  getDashboard() {
    return this.adminService.getDashboardStats();
  }

  @Get("users")
  @ApiOperation({ summary: "Get paginated user list" })
  getUsers(
    @Query("page") page = 1,
    @Query("limit") limit = 20,
    @Query("search") search?: string
  ) {
    return this.adminService.getUsers(page, limit, search);
  }

  @Get("notifications")
  @ApiOperation({ summary: "Get notification logs" })
  getNotifications(@Query("page") page = 1, @Query("limit") limit = 50) {
    return this.adminService.getNotificationLogs(page, limit);
  }

  @Get("audit-logs")
  @ApiOperation({ summary: "Get audit logs" })
  getAuditLogs(@Query("page") page = 1, @Query("limit") limit = 50) {
    return this.adminService.getAuditLogs(page, limit);
  }
}

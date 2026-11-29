import { Controller, Get, Patch, Body, UseGuards, Req } from "@nestjs/common";
import { ApiTags, ApiBearerAuth } from "@nestjs/swagger";
import { AuthGuard } from "@nestjs/passport";
import { UsersService } from "./users.service";

@ApiTags("users")
@ApiBearerAuth()
@UseGuards(AuthGuard("jwt"))
@Controller("users")
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Get("me")
  getProfile(@Req() req: any) {
    return this.usersService.findById(req.user.id);
  }

  @Patch("me")
  updateProfile(@Req() req: any, @Body() body: any) {
    return this.usersService.updateProfile(req.user.id, body);
  }

  @Get("notification-prefs")
  getNotificationPrefs(@Req() req: any) {
    return this.usersService.getNotificationPrefs(req.user.id);
  }

  @Patch("notification-prefs")
  updateNotificationPrefs(@Req() req: any, @Body() body: any) {
    return this.usersService.updateNotificationPrefs(req.user.id, body);
  }
}

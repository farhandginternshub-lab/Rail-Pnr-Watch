import {
  Controller, Post, Get, Delete, Patch, Body, Param, UseGuards, Req, HttpCode, HttpStatus
} from "@nestjs/common";
import { ApiTags, ApiBearerAuth, ApiOperation } from "@nestjs/swagger";
import { AuthGuard } from "@nestjs/passport";
import { PnrService } from "./pnr.service";
import { TrackPnrDto } from "./dto/track-pnr.dto";

@ApiTags("pnr")
@ApiBearerAuth()
@UseGuards(AuthGuard("jwt"))
@Controller("pnr")
export class PnrController {
  constructor(private pnrService: PnrService) {}

  @Post("track")
  @ApiOperation({ summary: "Start tracking a PNR number" })
  trackPnr(@Req() req: any, @Body() dto: TrackPnrDto) {
    return this.pnrService.trackPnr(req.user.id, dto);
  }

  @Get()
  @ApiOperation({ summary: "Get all tracked PNRs for the authenticated user" })
  getMyPnrs(@Req() req: any) {
    return this.pnrService.getUserPnrs(req.user.id);
  }

  @Get(":id")
  @ApiOperation({ summary: "Get detailed PNR info including history and AI predictions" })
  getPnrDetail(@Req() req: any, @Param("id") id: string) {
    return this.pnrService.getPnrDetail(req.user.id, id);
  }

  @Post(":id/refresh")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Force-refresh PNR status immediately" })
  refreshPnr(@Req() req: any, @Param("id") id: string) {
    return this.pnrService.refreshPnr(req.user.id, id);
  }

  @Patch(":id/stop")
  @ApiOperation({ summary: "Pause monitoring for a PNR" })
  stopTracking(@Req() req: any, @Param("id") id: string) {
    return this.pnrService.stopTracking(req.user.id, id);
  }

  @Delete(":id")
  @ApiOperation({ summary: "Remove a PNR from tracking" })
  deletePnr(@Req() req: any, @Param("id") id: string) {
    return this.pnrService.deletePnr(req.user.id, id);
  }
}

import { Controller, Get, Query } from "@nestjs/common";
import { ApiTags, ApiOperation } from "@nestjs/swagger";
import { TrainsService } from "./trains.service";

@ApiTags("trains")
@Controller("trains")
export class TrainsController {
  constructor(private trainsService: TrainsService) {}

  @Get("running-status")
  @ApiOperation({ summary: "Get live train running status" })
  getRunningStatus(@Query("train") train: string, @Query("date") date: string) {
    return this.trainsService.getTrainRunningStatus(train, date);
  }

  @Get("schedule")
  @ApiOperation({ summary: "Get train schedule with all stops" })
  getSchedule(@Query("train") train: string) {
    return this.trainsService.getTrainSchedule(train);
  }

  @Get("availability")
  @ApiOperation({ summary: "Check seat availability" })
  getAvailability(
    @Query("train") train: string,
    @Query("from") from: string,
    @Query("to") to: string,
    @Query("date") date: string,
    @Query("class") classCode: string
  ) {
    return this.trainsService.getSeatAvailability(train, from, to, date, classCode);
  }

  @Get("between-stations")
  @ApiOperation({ summary: "Get all trains between two stations" })
  getTrainsBetweenStations(
    @Query("from") from: string,
    @Query("to") to: string,
    @Query("date") date: string
  ) {
    return this.trainsService.getTrainsBetweenStations(from, to, date);
  }

  @Get("fare")
  @ApiOperation({ summary: "Get fare enquiry" })
  getFare(
    @Query("train") train: string,
    @Query("from") from: string,
    @Query("to") to: string,
    @Query("class") classCode: string,
    @Query("quota") quota: string
  ) {
    return this.trainsService.getFareEnquiry(train, from, to, classCode, quota);
  }
}

import { Injectable, Logger, ServiceUnavailableException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { Inject } from "@nestjs/common";
import { CACHE_MANAGER } from "@nestjs/cache-manager";
import { Cache } from "cache-manager";
import axios from "axios";

export interface RawPnrData {
  pnrNumber: string;
  trainNumber: string;
  trainName: string;
  journeyDate: string;
  boardingStation: string;
  boardingStationName: string;
  destinationStation: string;
  destinationStationName: string;
  departureTime: string;
  arrivalTime: string;
  duration: string;
  distanceKm: number;
  classCode: string;
  quota: string;
  chartPrepared: boolean;
  passengers: {
    name?: string;
    age: number;
    gender: string;
    bookingStatus: string;
    currentStatus: string;
    coachNumber?: string;
    berthNumber?: string;
    berthType?: string;
  }[];
}

@Injectable()
export class PnrApiService {
  private readonly logger = new Logger(PnrApiService.name);
  private readonly CACHE_TTL = 300; // 5 minutes

  constructor(
    private config: ConfigService,
    @Inject(CACHE_MANAGER) private cacheManager: Cache
  ) {}

  async fetchPnrStatus(pnrNumber: string): Promise<RawPnrData> {
    // Check cache first
    const cacheKey = `pnr:${pnrNumber}`;
    const cached = await this.cacheManager.get<RawPnrData>(cacheKey);
    if (cached) {
      this.logger.debug(`Cache hit for PNR ${pnrNumber}`);
      return cached;
    }

    try {
      // Primary: IRCTC/RailConnect authorized API
      const data = await this.fetchFromPrimaryApi(pnrNumber);
      await this.cacheManager.set(cacheKey, data, this.CACHE_TTL);
      return data;
    } catch (err) {
      this.logger.warn(`Primary API failed for ${pnrNumber}: ${err.message}. Trying fallback...`);
      try {
        const data = await this.fetchFromFallbackApi(pnrNumber);
        await this.cacheManager.set(cacheKey, data, this.CACHE_TTL);
        return data;
      } catch (fallbackErr) {
        this.logger.error(`All APIs failed for PNR ${pnrNumber}`);
        throw new ServiceUnavailableException("PNR status unavailable. Please try again.");
      }
    }
  }

  private async fetchFromPrimaryApi(pnrNumber: string): Promise<RawPnrData> {
    const baseUrl = this.config.get("RAILWAY_API_URL") || "";
    const apiKey  = this.config.get("RAILWAY_API_KEY") || "";

    // Detect provider from base URL and build appropriate headers
    const headers = this.buildApiHeaders(baseUrl, apiKey);

    // Each provider has a different URL pattern for PNR lookup
    const url = this.buildPnrUrl(baseUrl, pnrNumber);

    const response = await axios.get(url, { headers, timeout: 10_000 });
    return this.normalizeApiResponse(response.data);
  }

  /**
   * Build auth headers based on which provider the URL points to.
   *
   * RapidAPI (irctc1.p.rapidapi.com / railway-irctc.p.rapidapi.com):
   *   needs X-RapidAPI-Key  +  X-RapidAPI-Host
   *
   * erail.in / railwayapi.site:
   *   needs apikey query param or X-API-Key header
   */
  private buildApiHeaders(baseUrl: string, apiKey: string): Record<string, string> {
    if (baseUrl.includes("rapidapi.com")) {
      // Extract host from URL, e.g. "irctc1.p.rapidapi.com"
      const host = new URL(baseUrl).hostname;
      return {
        "X-RapidAPI-Key":  apiKey,
        "X-RapidAPI-Host": host,
        "Content-Type":    "application/json",
      };
    }
    if (baseUrl.includes("railwayapi.site")) {
      return { "Authorization": `Bearer ${apiKey}`, "Content-Type": "application/json" };
    }
    // erail.in and generic providers
    return { "X-API-Key": apiKey, "Content-Type": "application/json" };
  }

  /**
   * Build the full PNR lookup URL for each provider.
   */
  private buildPnrUrl(baseUrl: string, pnrNumber: string): string {
    const base = baseUrl.replace(/\/$/, "");
    if (base.includes("irctc1.p.rapidapi.com")) {
      return `${base}/v1/pnr-status/pnr/${pnrNumber}`;
    }
    if (base.includes("railway-irctc.p.rapidapi.com")) {
      return `${base}/pnrStatus/pnr/${pnrNumber}`;
    }
    if (base.includes("erail.in")) {
      return `${base}/pnr/?pnr=${pnrNumber}&key=SfBhRgfFO0Ws`;
    }
    if (base.includes("railwayapi.site")) {
      return `${base}/pnr/${pnrNumber}`;
    }
    // Generic fallback pattern
    return `${base}/pnr/${pnrNumber}`;
  }

  private async fetchFromFallbackApi(pnrNumber: string): Promise<RawPnrData> {
    // erail.in public endpoint — no API key needed
    const response = await axios.get(
      `https://api.erail.in/pnr/?pnr=${pnrNumber}&key=SfBhRgfFO0Ws`,
      { timeout: 10_000 }
    );
    return this.normalizeApiResponse(response.data);
  }

  private normalizeApiResponse(raw: any): RawPnrData {
    // Normalize different API response formats into our standard structure
    // This handles variations between IRCTC API, NIC API, and third-party providers
    return {
      pnrNumber: raw.pnrNumber || raw.PnrNumber || raw.pnr,
      trainNumber: raw.trainNumber || raw.TrainNo || raw.train_number,
      trainName: raw.trainName || raw.TrainName || raw.train_name,
      journeyDate: raw.journeyDate || raw.DoJ || raw.journey_date,
      boardingStation: raw.boardingPoint || raw.BoardingStation || raw.boarding_station,
      boardingStationName: raw.boardingStationName || raw.BoardingStationName || "",
      destinationStation: raw.destinationStation || raw.DestinationStation || raw.destination,
      destinationStationName: raw.destinationStationName || raw.DestinationStationName || "",
      departureTime: raw.departureTime || raw.DepTime || raw.departure_time || "",
      arrivalTime: raw.arrivalTime || raw.ArrTime || raw.arrival_time || "",
      duration: raw.duration || raw.Duration || "",
      distanceKm: parseInt(raw.distance || raw.Distance || "0"),
      classCode: raw.classCode || raw.ClassCode || raw.travel_class || "",
      quota: raw.quota || raw.Quota || raw.booking_quota || "GN",
      chartPrepared: !!(raw.chartPrepared || raw.ChartPrepared || raw.chart_prepared),
      passengers: (raw.passengerList || raw.PassengerList || raw.passengers || []).map((p: any) => ({
        name: p.passengerName || p.name,
        age: parseInt(p.passengerAge || p.age || "0"),
        gender: (p.passengerGender || p.gender || "M").charAt(0).toUpperCase(),
        bookingStatus: p.passengerBookingStatus || p.bookingStatus || p.booking_status || "",
        currentStatus: p.currentStatusDetails?.passengerStatus || p.currentStatus || p.current_status || "",
        coachNumber: p.currentStatusDetails?.coach || p.coachNumber || null,
        berthNumber: p.currentStatusDetails?.berth?.toString() || p.berthNumber || null,
        berthType: p.currentStatusDetails?.berthType || p.berthType || null,
      })),
    };
  }

  async fetchTrainRunningStatus(trainNumber: string, date: string) {
    const cacheKey = `train:status:${trainNumber}:${date}`;
    const cached = await this.cacheManager.get(cacheKey);
    if (cached) return cached;

    const baseUrl = this.config.get("RAILWAY_API_URL") || "https://api.railconnect.in/v1";
    const response = await axios.get(`${baseUrl}/trains/${trainNumber}/running-status`, {
      params: { date },
      headers: { "X-API-Key": this.config.get("RAILWAY_API_KEY") },
      timeout: 10_000,
    });

    await this.cacheManager.set(cacheKey, response.data, 120); // 2 min cache
    return response.data;
  }
}

import { Injectable, Inject } from "@nestjs/common";
import { CACHE_MANAGER } from "@nestjs/cache-manager";
import { Cache } from "cache-manager";
import { ConfigService } from "@nestjs/config";
import axios from "axios";

@Injectable()
export class TrainsService {
  constructor(
    private config: ConfigService,
    @Inject(CACHE_MANAGER) private cacheManager: Cache
  ) {}

  async getTrainRunningStatus(trainNumber: string, date: string) {
    const key = `train:running:${trainNumber}:${date}`;
    const cached = await this.cacheManager.get(key);
    if (cached) return cached;

    const baseUrl = this.config.get("RAILWAY_API_URL");
    const response = await axios.get(`${baseUrl}/trains/${trainNumber}/running-status`, {
      params: { date },
      headers: { "X-API-Key": this.config.get("RAILWAY_API_KEY") },
      timeout: 10_000,
    });

    await this.cacheManager.set(key, response.data, 120);
    return response.data;
  }

  async getTrainSchedule(trainNumber: string) {
    const key = `train:schedule:${trainNumber}`;
    const cached = await this.cacheManager.get(key);
    if (cached) return cached;

    const baseUrl = this.config.get("RAILWAY_API_URL");
    const response = await axios.get(`${baseUrl}/trains/${trainNumber}/schedule`, {
      headers: { "X-API-Key": this.config.get("RAILWAY_API_KEY") },
      timeout: 10_000,
    });

    await this.cacheManager.set(key, response.data, 3600); // 1 hour
    return response.data;
  }

  async getSeatAvailability(trainNumber: string, from: string, to: string, date: string, classCode: string) {
    const key = `availability:${trainNumber}:${from}:${to}:${date}:${classCode}`;
    const cached = await this.cacheManager.get(key);
    if (cached) return cached;

    const baseUrl = this.config.get("RAILWAY_API_URL");
    const response = await axios.get(`${baseUrl}/trains/${trainNumber}/availability`, {
      params: { from, to, date, class: classCode },
      headers: { "X-API-Key": this.config.get("RAILWAY_API_KEY") },
      timeout: 10_000,
    });

    await this.cacheManager.set(key, response.data, 300);
    return response.data;
  }

  async getTrainsBetweenStations(from: string, to: string, date: string) {
    const key = `trains:between:${from}:${to}:${date}`;
    const cached = await this.cacheManager.get(key);
    if (cached) return cached;

    const baseUrl = this.config.get("RAILWAY_API_URL");
    const response = await axios.get(`${baseUrl}/trains/between-stations`, {
      params: { from, to, date },
      headers: { "X-API-Key": this.config.get("RAILWAY_API_KEY") },
      timeout: 10_000,
    });

    await this.cacheManager.set(key, response.data, 3600);
    return response.data;
  }

  async getFareEnquiry(trainNumber: string, from: string, to: string, classCode: string, quota: string) {
    const baseUrl = this.config.get("RAILWAY_API_URL");
    const response = await axios.get(`${baseUrl}/trains/${trainNumber}/fare`, {
      params: { from, to, class: classCode, quota },
      headers: { "X-API-Key": this.config.get("RAILWAY_API_KEY") },
    });
    return response.data;
  }
}

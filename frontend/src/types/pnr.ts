export interface PNRPassenger {
  name: string;
  age: number;
  gender: "M" | "F" | "T";
  bookingStatus: string;
  currentStatus: string;
  coachNo: string | null;
  berthNo: string | null;
  berthType: string | null;
}

export interface AIPrediction {
  confirmationChance: number;
  racChance: number;
  wlRisk: number;
  confidence: number;
}

export interface PNRRecord {
  id: string;
  pnr: string;
  trainName: string;
  trainNumber: string;
  journeyDate: string;
  boardingStation: string;
  boardingStationName: string;
  destinationStation: string;
  destinationStationName: string;
  departureTime: string;
  arrivalTime: string;
  duration: string;
  distance: string;
  class: string;
  quota: string;
  chartPrepared: boolean;
  passengers: PNRPassenger[];
  lastChecked: string;
  trackingEnabled: boolean;
  notificationChannels: ("SMS" | "Email")[];
  aiPrediction: AIPrediction;
}

export type PNRStatusType = "CNF" | "RAC" | "WL" | "PQWL" | "TQWL" | "GNWL" | "CAN" | "CHART";

export interface TrainStatus {
  trainNumber: string;
  trainName: string;
  status: "ON_TIME" | "DELAYED" | "CANCELLED" | "ARRIVED";
  currentStation: string;
  nextStation: string;
  delayMinutes: number;
  lastUpdated: string;
}

export interface NotificationEvent {
  id: string;
  pnr: string;
  trainName: string;
  previousStatus: string;
  currentStatus: string;
  channel: "SMS" | "Email";
  timestamp: string;
  read: boolean;
}

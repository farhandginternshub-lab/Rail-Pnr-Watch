import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPNR(pnr: string): string {
  return pnr.replace(/(\d{4})(\d{3})(\d{3})/, "$1 $2 $3");
}

export function getStatusColor(status: string): "confirmed" | "rac" | "waitlist" | "chart" | "default" {
  if (status.startsWith("CNF")) return "confirmed";
  if (status.startsWith("RAC")) return "rac";
  if (status.startsWith("WL") || status.includes("WL")) return "waitlist";
  if (status === "CHART" || status.includes("CHART")) return "chart";
  return "default";
}

export function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h}h ${m}m`;
}

export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

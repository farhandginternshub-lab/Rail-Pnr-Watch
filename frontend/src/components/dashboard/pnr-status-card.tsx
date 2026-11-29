"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Train, MapPin, Clock, Calendar, Users, RefreshCw, Bell, BellOff,
  ChevronDown, ChevronUp, Armchair, Wifi
} from "lucide-react";
import type { PNRRecord } from "@/types/pnr";

interface Props {
  pnr: PNRRecord;
}

function getStatusBadge(status: string) {
  if (status.startsWith("CNF")) return { label: status, cls: "status-confirmed" };
  if (status.startsWith("RAC")) return { label: status, cls: "status-rac" };
  if (status.startsWith("WL") || status.includes("WL")) return { label: status, cls: "status-waitlist" };
  if (status === "CAN") return { label: "CANCELLED", cls: "status-waitlist" };
  return { label: status, cls: "status-chart" };
}

function getOverallStatus(pnr: PNRRecord) {
  const statuses = pnr.passengers.map((p) => p.currentStatus);
  const allConfirmed = statuses.every((s) => s.startsWith("CNF"));
  const anyWL = statuses.some((s) => s.startsWith("WL") || s.includes("WL"));
  const anyRAC = statuses.some((s) => s.startsWith("RAC"));
  if (allConfirmed) return { text: "All Confirmed", color: "text-emerald-400", dot: "bg-emerald-400" };
  if (anyWL) return { text: "Waiting List", color: "text-red-400", dot: "bg-red-400" };
  if (anyRAC) return { text: "RAC", color: "text-amber-400", dot: "bg-amber-400" };
  return { text: "Mixed", color: "text-blue-400", dot: "bg-blue-400" };
}

export function PNRStatusCard({ pnr }: Props) {
  const [expanded, setExpanded] = useState(false);
  const overall = getOverallStatus(pnr);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      className="glass rounded-2xl border border-white/10 hover:border-white/20 transition-all overflow-hidden"
    >
      {/* Header */}
      <div className="p-5">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl gradient-rail flex items-center justify-center shrink-0">
              <Train className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-sm font-bold text-foreground leading-tight">
                {pnr.trainName}
              </p>
              <p className="text-xs text-muted-foreground font-mono mt-0.5">
                PNR: {pnr.pnr}
              </p>
            </div>
          </div>

          <div className="flex flex-col items-end gap-2">
            <div className="flex items-center gap-1.5">
              <div className={`w-2 h-2 rounded-full ${overall.dot} animate-pulse`} />
              <span className={`text-xs font-semibold ${overall.color}`}>
                {overall.text}
              </span>
            </div>
            {pnr.chartPrepared && (
              <span className="text-xs status-chart px-2 py-0.5 rounded-full font-semibold">
                Chart Prepared
              </span>
            )}
          </div>
        </div>

        {/* Route */}
        <div className="flex items-center gap-3 mb-4">
          <div className="text-center">
            <p className="text-lg font-bold text-foreground font-mono">{pnr.departureTime}</p>
            <p className="text-xs font-semibold text-foreground">{pnr.boardingStation}</p>
            <p className="text-xs text-muted-foreground truncate max-w-[80px]">{pnr.boardingStationName}</p>
          </div>
          <div className="flex-1 relative mx-2">
            <div className="h-px bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-500" />
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="bg-background px-2">
                <p className="text-xs text-muted-foreground">{pnr.duration}</p>
              </div>
            </div>
          </div>
          <div className="text-center">
            <p className="text-lg font-bold text-foreground font-mono">{pnr.arrivalTime}</p>
            <p className="text-xs font-semibold text-foreground">{pnr.destinationStation}</p>
            <p className="text-xs text-muted-foreground truncate max-w-[80px]">{pnr.destinationStationName}</p>
          </div>
        </div>

        {/* Meta Row */}
        <div className="flex flex-wrap gap-3 mb-4">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Calendar className="w-3.5 h-3.5" />
            <span>{new Date(pnr.journeyDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Armchair className="w-3.5 h-3.5" />
            <span>{pnr.class} · {pnr.quota}</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <MapPin className="w-3.5 h-3.5" />
            <span>{pnr.distance}</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Clock className="w-3.5 h-3.5" />
            <span>
              Updated {new Date(pnr.lastChecked).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
            </span>
          </div>
        </div>

        {/* AI Prediction Bar */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs text-muted-foreground">AI Confirmation Probability</span>
            <span className="text-xs font-bold text-emerald-400">{pnr.aiPrediction.confirmationChance}%</span>
          </div>
          <div className="h-2 rounded-full bg-white/10 overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${pnr.aiPrediction.confirmationChance}%` }}
              transition={{ duration: 1, ease: "easeOut", delay: 0.3 }}
              className={`h-full rounded-full ${
                pnr.aiPrediction.confirmationChance >= 80
                  ? "bg-gradient-to-r from-emerald-500 to-teal-400"
                  : pnr.aiPrediction.confirmationChance >= 50
                  ? "bg-gradient-to-r from-amber-500 to-yellow-400"
                  : "bg-gradient-to-r from-red-500 to-rose-400"
              }`}
            />
          </div>
        </div>

        {/* Passenger Summary */}
        <div className="space-y-2">
          {pnr.passengers.map((p, i) => {
            const badge = getStatusBadge(p.currentStatus);
            return (
              <div
                key={i}
                className="flex items-center justify-between py-2 border-t border-white/5 first:border-0"
              >
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center text-xs font-bold text-foreground">
                    {p.name.charAt(0)}
                  </div>
                  <div>
                    <p className="text-xs font-medium text-foreground">{p.name}</p>
                    <p className="text-xs text-muted-foreground">{p.age}y · {p.gender}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {p.coachNo && (
                    <span className="text-xs font-mono text-muted-foreground">
                      {p.coachNo}{p.berthNo ? `/${p.berthNo}` : ""}
                      {p.berthType ? ` (${p.berthType})` : ""}
                    </span>
                  )}
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${badge.cls}`}>
                    {badge.label}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Footer Actions */}
      <div className="px-5 py-3 border-t border-white/10 flex items-center justify-between">
        <div className="flex items-center gap-2">
          {pnr.notificationChannels.map((ch) => (
            <span
              key={ch}
              className="text-xs px-2 py-0.5 rounded-full glass border border-white/10 text-muted-foreground"
            >
              {ch}
            </span>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors">
            <RefreshCw className="w-3.5 h-3.5" />
            Refresh
          </button>
          {pnr.trackingEnabled ? (
            <button className="flex items-center gap-1.5 text-xs text-emerald-400 hover:text-emerald-300 transition-colors">
              <Bell className="w-3.5 h-3.5" />
              Tracking
            </button>
          ) : (
            <button className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors">
              <BellOff className="w-3.5 h-3.5" />
              Paused
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
}

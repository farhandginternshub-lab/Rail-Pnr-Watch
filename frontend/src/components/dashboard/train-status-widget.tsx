"use client";

import { Train, Clock, AlertTriangle, CheckCircle, XCircle } from "lucide-react";
import { motion } from "framer-motion";

const trains = [
  {
    number: "12301",
    name: "Howrah Rajdhani",
    from: "NDLS",
    to: "HWH",
    status: "DELAYED",
    delay: 42,
    currentStation: "Mughal Sarai Jn",
    lastUpdated: "5 mins ago",
  },
  {
    number: "12951",
    name: "Mumbai Rajdhani",
    from: "BCT",
    to: "NDLS",
    status: "ON_TIME",
    delay: 0,
    currentStation: "Ratlam Jn",
    lastUpdated: "2 mins ago",
  },
  {
    number: "12565",
    name: "Bihar SK Express",
    from: "PNBE",
    to: "NDLS",
    status: "ARRIVED",
    delay: 0,
    currentStation: "New Delhi",
    lastUpdated: "Just now",
  },
];

const statusConfig: Record<string, { label: string; color: string; icon: typeof Train }> = {
  ON_TIME: { label: "On Time", color: "text-emerald-400", icon: CheckCircle },
  DELAYED: { label: "Delayed", color: "text-amber-400", icon: AlertTriangle },
  CANCELLED: { label: "Cancelled", color: "text-red-400", icon: XCircle },
  ARRIVED: { label: "Arrived", color: "text-blue-400", icon: CheckCircle },
};

export function TrainStatusWidget() {
  return (
    <div className="glass rounded-2xl border border-white/10 p-6">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-indigo-500/20 flex items-center justify-center">
            <Train className="w-4 h-4 text-indigo-400" />
          </div>
          <h3 className="text-sm font-semibold text-foreground">Live Train Status</h3>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-xs text-emerald-400">Live</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {trains.map((train, i) => {
          const cfg = statusConfig[train.status];
          const Icon = cfg.icon;
          return (
            <motion.div
              key={train.number}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="glass rounded-xl p-4 border border-white/5 hover:border-white/15 transition-all"
            >
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="text-sm font-bold text-foreground">{train.number}</p>
                  <p className="text-xs text-muted-foreground">{train.name}</p>
                </div>
                <div className={`flex items-center gap-1 ${cfg.color}`}>
                  <Icon className="w-4 h-4" />
                  <span className="text-xs font-semibold">{cfg.label}</span>
                </div>
              </div>

              <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2">
                <span className="font-mono">{train.from}</span>
                <div className="flex-1 h-px bg-white/10" />
                <span className="font-mono">{train.to}</span>
              </div>

              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-400" />
                  <span>At: {train.currentStation}</span>
                </div>
                {train.delay > 0 && (
                  <div className="flex items-center gap-1.5 text-xs text-amber-400">
                    <Clock className="w-3 h-3" />
                    <span>Delayed by {train.delay} minutes</span>
                  </div>
                )}
                <p className="text-xs text-muted-foreground/60">Updated {train.lastUpdated}</p>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

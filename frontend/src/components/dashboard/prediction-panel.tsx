"use client";

import { motion } from "framer-motion";
import { Brain, TrendingUp, AlertTriangle, ArrowRight, Lightbulb, ChevronRight } from "lucide-react";
import type { PNRRecord } from "@/types/pnr";

interface Props {
  pnr: PNRRecord;
}

const recommendations = [
  {
    type: "alternate_train",
    icon: "🚄",
    title: "12302 New Delhi Rajdhani",
    desc: "Same route · Departs 55 mins earlier · 8 seats in 3A available",
    action: "View Train",
  },
  {
    type: "alternate_date",
    icon: "📅",
    title: "Dec 26 has 32 confirmed seats",
    desc: "Travel one day later for guaranteed confirmed berth in 2A class",
    action: "Check Availability",
  },
  {
    type: "strategy",
    icon: "💡",
    title: "Upgrade to Tatkal Quota",
    desc: "Tatkal quota for this train opens at 10:00 AM tomorrow",
    action: "Learn More",
  },
];

export function PredictionPanel({ pnr }: Props) {
  const { aiPrediction } = pnr;
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (aiPrediction.confirmationChance / 100) * circumference;

  const statusColor =
    aiPrediction.confirmationChance >= 80
      ? "#10b981"
      : aiPrediction.confirmationChance >= 50
      ? "#f59e0b"
      : "#ef4444";

  return (
    <div className="glass rounded-2xl border border-white/10 p-6 h-full">
      {/* Header */}
      <div className="flex items-center gap-2 mb-6">
        <div className="w-8 h-8 rounded-lg bg-purple-500/20 flex items-center justify-center">
          <Brain className="w-4 h-4 text-purple-400" />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-foreground">AI Prediction Engine</h3>
          <p className="text-xs text-muted-foreground">PNR {pnr.pnr}</p>
        </div>
        <span className="ml-auto text-xs px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-400 border border-purple-500/30">
          {Math.round(aiPrediction.confidence * 100)}% confidence
        </span>
      </div>

      {/* Circular Progress + Bars */}
      <div className="flex items-center gap-6 mb-6">
        {/* SVG Ring */}
        <div className="relative shrink-0">
          <svg width="128" height="128" viewBox="0 0 128 128">
            <circle cx="64" cy="64" r={radius} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="10" />
            <motion.circle
              cx="64"
              cy="64"
              r={radius}
              fill="none"
              stroke={statusColor}
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset: offset }}
              transition={{ duration: 1.5, ease: "easeOut" }}
              transform="rotate(-90 64 64)"
              style={{ filter: `drop-shadow(0 0 8px ${statusColor}50)` }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-2xl font-bold text-foreground">
              {aiPrediction.confirmationChance}%
            </span>
            <span className="text-xs text-muted-foreground">Confirm</span>
          </div>
        </div>

        {/* Bars */}
        <div className="flex-1 space-y-3">
          {[
            { label: "Confirmation", value: aiPrediction.confirmationChance, color: "bg-emerald-500", textColor: "text-emerald-400" },
            { label: "RAC Chance", value: aiPrediction.racChance, color: "bg-amber-500", textColor: "text-amber-400" },
            { label: "WL Risk", value: aiPrediction.wlRisk, color: "bg-red-500", textColor: "text-red-400" },
          ].map((bar) => (
            <div key={bar.label}>
              <div className="flex justify-between mb-1">
                <span className="text-xs text-muted-foreground">{bar.label}</span>
                <span className={`text-xs font-semibold ${bar.textColor}`}>{bar.value}%</span>
              </div>
              <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${bar.value}%` }}
                  transition={{ duration: 1, ease: "easeOut", delay: 0.3 }}
                  className={`h-full rounded-full ${bar.color}`}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* AI Explanation */}
      <div className="glass rounded-xl p-4 border border-white/5 mb-6">
        <div className="flex items-start gap-2">
          <Lightbulb className="w-4 h-4 text-amber-400 mt-0.5 shrink-0" />
          <div>
            <p className="text-xs font-semibold text-amber-400 mb-1">AI Analysis</p>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Based on 36-month historical data for <span className="text-foreground font-medium">{pnr.trainName}</span>,
              WL/5 in {pnr.class} class has an{" "}
              <span className="text-emerald-400 font-semibold">87% historical confirmation rate</span>.
              Festive season analysis shows increased chart movement. Current RAC-to-WL ratio is favorable.
              Prediction confidence is{" "}
              <span className="text-purple-400 font-semibold">{Math.round(aiPrediction.confidence * 100)}%</span>.
            </p>
          </div>
        </div>
      </div>

      {/* Smart Recommendations */}
      <div>
        <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-3">
          Smart Recommendations
        </h4>
        <div className="space-y-2">
          {recommendations.map((rec) => (
            <div
              key={rec.title}
              className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 transition-colors cursor-pointer group"
            >
              <span className="text-lg">{rec.icon}</span>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-foreground truncate">{rec.title}</p>
                <p className="text-xs text-muted-foreground truncate">{rec.desc}</p>
              </div>
              <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-colors shrink-0" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

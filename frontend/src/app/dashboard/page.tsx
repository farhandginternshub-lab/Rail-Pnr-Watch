"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Search, Plus, TrendingUp, Bell, Train, Users, Activity, Clock } from "lucide-react";
import { PNRStatusCard } from "@/components/dashboard/pnr-status-card";
import { PredictionPanel } from "@/components/dashboard/prediction-panel";
import { NotificationFeed } from "@/components/dashboard/notification-feed";
import { TrainStatusWidget } from "@/components/dashboard/train-status-widget";
import { Button } from "@/components/ui/button";
import { AddPNRModal } from "@/components/dashboard/add-pnr-modal";
import type { PNRRecord } from "@/types/pnr";

const MOCK_PNRS: PNRRecord[] = [
  {
    id: "1",
    pnr: "2301234567",
    trainName: "12301 Howrah Rajdhani Express",
    trainNumber: "12301",
    journeyDate: "2024-12-25",
    boardingStation: "NDLS",
    boardingStationName: "New Delhi",
    destinationStation: "HWH",
    destinationStationName: "Howrah Junction",
    departureTime: "16:55",
    arrivalTime: "10:00",
    duration: "17h 05m",
    distance: "1447 km",
    class: "3A",
    quota: "GN",
    chartPrepared: false,
    passengers: [
      { name: "Rahul Sharma", age: 32, gender: "M", bookingStatus: "WL/8", currentStatus: "WL/5", coachNo: null, berthNo: null, berthType: null },
      { name: "Priya Sharma", age: 28, gender: "F", bookingStatus: "WL/9", currentStatus: "WL/6", coachNo: null, berthNo: null, berthType: null },
    ],
    lastChecked: new Date().toISOString(),
    trackingEnabled: true,
    notificationChannels: ["SMS", "Email"],
    aiPrediction: { confirmationChance: 87, racChance: 8, wlRisk: 5, confidence: 0.91 },
  },
  {
    id: "2",
    pnr: "9876543210",
    trainName: "12951 Mumbai Rajdhani Express",
    trainNumber: "12951",
    journeyDate: "2024-12-28",
    boardingStation: "BCT",
    boardingStationName: "Mumbai Central",
    destinationStation: "NDLS",
    destinationStationName: "New Delhi",
    departureTime: "17:40",
    arrivalTime: "08:35",
    duration: "14h 55m",
    distance: "1384 km",
    class: "2A",
    quota: "GN",
    chartPrepared: false,
    passengers: [
      { name: "Amit Patel", age: 45, gender: "M", bookingStatus: "RAC/2", currentStatus: "RAC/1", coachNo: "A2", berthNo: null, berthType: "RAC" },
    ],
    lastChecked: new Date().toISOString(),
    trackingEnabled: true,
    notificationChannels: ["SMS"],
    aiPrediction: { confirmationChance: 94, racChance: 4, wlRisk: 2, confidence: 0.96 },
  },
  {
    id: "3",
    pnr: "5678901234",
    trainName: "12565 Bihar Sampark Kranti",
    trainNumber: "12565",
    journeyDate: "2024-12-30",
    boardingStation: "PNBE",
    boardingStationName: "Patna Junction",
    destinationStation: "NDLS",
    destinationStationName: "New Delhi",
    departureTime: "08:40",
    arrivalTime: "22:35",
    duration: "13h 55m",
    distance: "1000 km",
    class: "SL",
    quota: "GN",
    chartPrepared: true,
    passengers: [
      { name: "Sunita Devi", age: 55, gender: "F", bookingStatus: "CNF", currentStatus: "CNF", coachNo: "S4", berthNo: "42", berthType: "LB" },
      { name: "Ramesh Devi", age: 58, gender: "M", bookingStatus: "CNF", currentStatus: "CNF", coachNo: "S4", berthNo: "43", berthType: "MB" },
    ],
    lastChecked: new Date().toISOString(),
    trackingEnabled: false,
    notificationChannels: ["Email"],
    aiPrediction: { confirmationChance: 100, racChance: 0, wlRisk: 0, confidence: 1.0 },
  },
];

const summaryStats = [
  { label: "Active PNRs", value: "3", icon: Train, color: "text-blue-400", bg: "bg-blue-500/10" },
  { label: "Notifications Today", value: "12", icon: Bell, color: "text-purple-400", bg: "bg-purple-500/10" },
  { label: "Confirmed Tickets", value: "1", icon: TrendingUp, color: "text-emerald-400", bg: "bg-emerald-500/10" },
  { label: "Avg AI Confidence", value: "94%", icon: Activity, color: "text-amber-400", bg: "bg-amber-500/10" },
];

export default function DashboardPage() {
  const [addModalOpen, setAddModalOpen] = useState(false);

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div>
          <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Monitor your PNRs and get AI-powered predictions
          </p>
        </div>
        <Button
          onClick={() => setAddModalOpen(true)}
          className="gradient-rail text-white border-0 shadow-lg shadow-indigo-500/20 hover:opacity-90 w-full sm:w-auto"
        >
          <Plus className="w-4 h-4 mr-2" />
          Track New PNR
        </Button>
      </motion.div>

      {/* Summary Stats */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-2 lg:grid-cols-4 gap-4"
      >
        {summaryStats.map((stat, i) => (
          <div
            key={stat.label}
            className="glass rounded-2xl p-5 border border-white/10 flex items-center gap-4"
          >
            <div className={`w-10 h-10 rounded-xl ${stat.bg} flex items-center justify-center shrink-0`}>
              <stat.icon className={`w-5 h-5 ${stat.color}`} />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{stat.value}</p>
              <p className="text-xs text-muted-foreground">{stat.label}</p>
            </div>
          </div>
        ))}
      </motion.div>

      {/* PNR Cards */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <h2 className="text-lg font-semibold text-foreground mb-4">Your Tracked PNRs</h2>
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          {MOCK_PNRS.map((pnr) => (
            <PNRStatusCard key={pnr.id} pnr={pnr} />
          ))}
        </div>
      </motion.div>

      {/* AI + Notifications Row */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="grid grid-cols-1 lg:grid-cols-5 gap-5"
      >
        <div className="lg:col-span-3">
          <PredictionPanel pnr={MOCK_PNRS[0]} />
        </div>
        <div className="lg:col-span-2">
          <NotificationFeed />
        </div>
      </motion.div>

      {/* Train Status */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <TrainStatusWidget />
      </motion.div>

      <AddPNRModal open={addModalOpen} onClose={() => setAddModalOpen(false)} />
    </div>
  );
}

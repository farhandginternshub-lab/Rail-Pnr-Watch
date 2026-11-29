"use client";

import { Bell, MessageSquare, Mail, Smartphone, CheckCircle } from "lucide-react";
import { motion } from "framer-motion";

const events = [
  {
    id: "1",
    icon: Smartphone,
    iconColor: "text-green-400",
    iconBg: "bg-green-500/15",
    title: "SMS Sent",
    desc: "PNR 2301234567: WL/8 → WL/5",
    time: "2 mins ago",
    read: false,
  },
  {
    id: "2",
    icon: MessageSquare,
    iconColor: "text-teal-400",
    iconBg: "bg-teal-500/15",
    title: "WhatsApp Alert",
    desc: "PNR 9876543210: RAC/2 → RAC/1",
    time: "18 mins ago",
    read: false,
  },
  {
    id: "3",
    icon: Mail,
    iconColor: "text-orange-400",
    iconBg: "bg-orange-500/15",
    title: "Email Sent",
    desc: "PNR 5678901234: CNF B4/42 confirmed",
    time: "1 hour ago",
    read: true,
  },
  {
    id: "4",
    icon: Bell,
    iconColor: "text-purple-400",
    iconBg: "bg-purple-500/15",
    title: "Chart Prepared",
    desc: "Train 12565 chart ready. PNR finalized.",
    time: "3 hours ago",
    read: true,
  },
  {
    id: "5",
    icon: CheckCircle,
    iconColor: "text-emerald-400",
    iconBg: "bg-emerald-500/15",
    title: "Status Confirmed",
    desc: "PNR 5678901234 moved WL→CNF",
    time: "5 hours ago",
    read: true,
  },
];

export function NotificationFeed() {
  return (
    <div className="glass rounded-2xl border border-white/10 p-5 h-full flex flex-col">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-blue-500/20 flex items-center justify-center">
            <Bell className="w-3.5 h-3.5 text-blue-400" />
          </div>
          <h3 className="text-sm font-semibold text-foreground">Notification Feed</h3>
        </div>
        <span className="text-xs px-2 py-0.5 rounded-full bg-red-500/20 text-red-400 border border-red-500/30 font-semibold">
          2 New
        </span>
      </div>

      <div className="flex-1 space-y-2 overflow-y-auto scrollbar-hide">
        {events.map((ev, i) => (
          <motion.div
            key={ev.id}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
            className={`flex items-start gap-3 p-3 rounded-xl transition-colors cursor-pointer ${
              !ev.read ? "bg-white/5 border border-white/10" : "hover:bg-white/5"
            }`}
          >
            <div className={`w-8 h-8 rounded-lg ${ev.iconBg} flex items-center justify-center shrink-0`}>
              <ev.icon className={`w-4 h-4 ${ev.iconColor}`} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <p className={`text-xs font-semibold ${!ev.read ? "text-foreground" : "text-muted-foreground"}`}>
                  {ev.title}
                </p>
                {!ev.read && (
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-400 shrink-0" />
                )}
              </div>
              <p className="text-xs text-muted-foreground truncate">{ev.desc}</p>
              <p className="text-xs text-muted-foreground/60 mt-0.5">{ev.time}</p>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="pt-3 border-t border-white/10 mt-3">
        <button className="w-full text-xs text-indigo-400 hover:text-indigo-300 transition-colors font-medium">
          View All Notifications →
        </button>
      </div>
    </div>
  );
}

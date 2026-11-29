"use client";

import { motion } from "framer-motion";
import {
  Radio, Brain, MessageSquare, Mail, Bell, Train, BarChart2, Map,
  Smartphone, Clock, Shield, Zap
} from "lucide-react";

const features = [
  {
    icon: Radio,
    title: "Live PNR Tracking",
    description: "Real-time PNR status monitoring with automatic refresh every 15 minutes. Never miss a status change.",
    gradient: "from-blue-500 to-cyan-500",
    glow: "shadow-blue-500/20",
  },
  {
    icon: Brain,
    title: "AI Prediction Engine",
    description: "Machine learning model trained on 3M+ PNR records predicts confirmation probability with 95%+ accuracy.",
    gradient: "from-purple-500 to-pink-500",
    glow: "shadow-purple-500/20",
  },
  {
    icon: Smartphone,
    title: "SMS Alerts",
    description: "Instant SMS notifications via Fast2SMS, MSG91, or Twilio when your ticket status changes.",
    gradient: "from-green-500 to-emerald-500",
    glow: "shadow-green-500/20",
  },
  {
    icon: Mail,
    title: "Email Alerts",
    description: "Beautiful HTML email notifications via Gmail SMTP or SendGrid with full journey details and AI analysis.",
    gradient: "from-orange-500 to-amber-500",
    glow: "shadow-orange-500/20",
  },
  {
    icon: Train,
    title: "Train Status Integration",
    description: "Real-time train running status, delays, and platform information from Indian Railways.",
    gradient: "from-indigo-500 to-blue-500",
    glow: "shadow-indigo-500/20",
  },
  {
    icon: BarChart2,
    title: "Seat Availability",
    description: "Live seat availability across all classes and quota types with historical booking patterns.",
    gradient: "from-red-500 to-rose-500",
    glow: "shadow-red-500/20",
  },
  {
    icon: Map,
    title: "Travel Dashboard",
    description: "Complete travel management with saved PNRs, routes, journey history and smart suggestions.",
    gradient: "from-cyan-500 to-sky-500",
    glow: "shadow-cyan-500/20",
  },
  {
    icon: Clock,
    title: "Chart Preparation Alert",
    description: "Get notified 4 hours before chart preparation with final status and boarding pass details.",
    gradient: "from-yellow-500 to-orange-500",
    glow: "shadow-yellow-500/20",
  },
  {
    icon: Bell,
    title: "Multi-Channel Alerts",
    description: "Configure SMS and Email alerts independently. Choose which status transitions trigger notifications.",
    gradient: "from-violet-500 to-purple-500",
    glow: "shadow-violet-500/20",
  },
  {
    icon: Shield,
    title: "Secure & Private",
    description: "AES-256 encryption at rest, TLS 1.3 in transit. OWASP compliant. Zero PNR data sold to third parties.",
    gradient: "from-slate-500 to-gray-500",
    glow: "shadow-slate-500/20",
  },
  {
    icon: Zap,
    title: "Instant Updates",
    description: "WebSocket-powered real-time dashboard. Status changes reflect within seconds of railway system updates.",
    gradient: "from-pink-500 to-fuchsia-500",
    glow: "shadow-pink-500/20",
  },
  {
    icon: MessageSquare,
    title: "AI Smart Suggestions",
    description: "Get AI-powered alternate train, date, and boarding point recommendations when your WL chances look slim.",
    gradient: "from-teal-500 to-cyan-500",
    glow: "shadow-teal-500/20",
  },
];

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.07 } },
};
const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
};

export function FeaturesSection() {
  return (
    <section id="features" className="py-24 relative">
      <div className="absolute inset-0 bg-gradient-to-b from-background via-indigo-950/10 to-background" />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <span className="inline-block text-xs font-semibold uppercase tracking-widest text-indigo-400 mb-4 px-3 py-1 glass rounded-full border border-indigo-500/30">
            Everything You Need
          </span>
          <h2 className="text-4xl sm:text-5xl font-bold text-foreground mb-4">
            Packed With{" "}
            <span className="text-gradient-rail">Powerful Features</span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            From AI-powered predictions to multi-channel notifications, RailAI Tracker gives
            Indian Railway passengers a complete intelligent travel companion.
          </p>
        </motion.div>

        {/* Grid */}
        <motion.div
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5"
        >
          {features.map((feature) => (
            <motion.div
              key={feature.title}
              variants={item}
              className={`glass rounded-2xl p-6 border border-white/10 hover:border-white/20 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${feature.glow} group cursor-default`}
            >
              <div
                className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center mb-4 shadow-lg group-hover:scale-110 transition-transform duration-300`}
              >
                <feature.icon className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-base font-semibold text-foreground mb-2">
                {feature.title}
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

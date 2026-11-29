"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Search, ArrowRight, Sparkles, Shield, Zap, TrendingUp } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

/* ── Animated Train SVG ───────────────────────────────────── */
function TrainScene() {
  return (
    <div className="relative w-full h-32 overflow-hidden select-none pointer-events-none">
      {/* Track rails */}
      <div className="absolute bottom-6 left-0 right-0 h-3">
        {/* Rail top */}
        <div className="absolute bottom-2 left-0 right-0 h-1.5 bg-border rounded-full" />
        {/* Rail bottom */}
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-border/60 rounded-full" />
        {/* Sleepers (animated scroll) */}
        <div className="absolute bottom-0 left-0 right-0 h-3 train-track-bg opacity-60" />
      </div>

      {/* Train body — slides from left to right, loops */}
      <motion.div
        className="absolute bottom-8"
        initial={{ x: "-100%" }}
        animate={{ x: "110vw" }}
        transition={{ duration: 18, ease: "linear", repeat: Infinity, repeatDelay: 2 }}
      >
        <svg width="260" height="68" viewBox="0 0 260 68" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* Locomotive body */}
          <rect x="2" y="18" width="140" height="38" rx="6" fill="#2563eb" />
          {/* Cab */}
          <rect x="118" y="8" width="30" height="30" rx="4" fill="#1d4ed8" />
          {/* Front nose */}
          <path d="M148 24 L162 20 L162 48 L148 48 Z" fill="#1e40af" />
          {/* Front light */}
          <circle cx="160" cy="34" r="4" fill="#fbbf24" />
          <circle cx="160" cy="34" r="2" fill="#fef3c7" />
          {/* Windows */}
          <rect x="20" y="24" width="22" height="16" rx="3" fill="#bfdbfe" opacity="0.9" />
          <rect x="52" y="24" width="22" height="16" rx="3" fill="#bfdbfe" opacity="0.9" />
          <rect x="84" y="24" width="22" height="16" rx="3" fill="#bfdbfe" opacity="0.9" />
          <rect x="122" y="14" width="20" height="14" rx="3" fill="#bfdbfe" opacity="0.9" />
          {/* Stripe */}
          <rect x="2" y="44" width="160" height="4" rx="2" fill="#93c5fd" />
          {/* Wheels */}
          <g className="animate-wheel-spin" style={{ transformOrigin: "24px 60px" }}>
            <circle cx="24" cy="60" r="8" fill="#374151" />
            <circle cx="24" cy="60" r="4" fill="#6b7280" />
            <line x1="24" y1="52" x2="24" y2="68" stroke="#9ca3af" strokeWidth="1.5" />
            <line x1="16" y1="60" x2="32" y2="60" stroke="#9ca3af" strokeWidth="1.5" />
          </g>
          <g className="animate-wheel-spin" style={{ transformOrigin: "64px 60px" }}>
            <circle cx="64" cy="60" r="8" fill="#374151" />
            <circle cx="64" cy="60" r="4" fill="#6b7280" />
            <line x1="64" y1="52" x2="64" y2="68" stroke="#9ca3af" strokeWidth="1.5" />
            <line x1="56" y1="60" x2="72" y2="60" stroke="#9ca3af" strokeWidth="1.5" />
          </g>
          <g className="animate-wheel-spin" style={{ transformOrigin: "108px 60px" }}>
            <circle cx="108" cy="60" r="8" fill="#374151" />
            <circle cx="108" cy="60" r="4" fill="#6b7280" />
            <line x1="108" y1="52" x2="108" y2="68" stroke="#9ca3af" strokeWidth="1.5" />
            <line x1="100" y1="60" x2="116" y2="60" stroke="#9ca3af" strokeWidth="1.5" />
          </g>
          <g className="animate-wheel-spin" style={{ transformOrigin: "152px 60px" }}>
            <circle cx="152" cy="60" r="8" fill="#374151" />
            <circle cx="152" cy="60" r="4" fill="#6b7280" />
            <line x1="152" y1="52" x2="152" y2="68" stroke="#9ca3af" strokeWidth="1.5" />
            <line x1="144" y1="60" x2="160" y2="60" stroke="#9ca3af" strokeWidth="1.5" />
          </g>

          {/* Coach 1 */}
          <rect x="168" y="22" width="85" height="34" rx="5" fill="#3b82f6" />
          <rect x="175" y="27" width="18" height="12" rx="2" fill="#bfdbfe" opacity="0.85" />
          <rect x="200" y="27" width="18" height="12" rx="2" fill="#bfdbfe" opacity="0.85" />
          <rect x="225" y="27" width="18" height="12" rx="2" fill="#bfdbfe" opacity="0.85" />
          <rect x="168" y="46" width="85" height="3" rx="1.5" fill="#93c5fd" />
          <g className="animate-wheel-spin" style={{ transformOrigin: "185px 60px" }}>
            <circle cx="185" cy="60" r="7" fill="#374151" />
            <circle cx="185" cy="60" r="3.5" fill="#6b7280" />
            <line x1="185" y1="53" x2="185" y2="67" stroke="#9ca3af" strokeWidth="1.5" />
            <line x1="178" y1="60" x2="192" y2="60" stroke="#9ca3af" strokeWidth="1.5" />
          </g>
          <g className="animate-wheel-spin" style={{ transformOrigin: "236px 60px" }}>
            <circle cx="236" cy="60" r="7" fill="#374151" />
            <circle cx="236" cy="60" r="3.5" fill="#6b7280" />
            <line x1="236" y1="53" x2="236" y2="67" stroke="#9ca3af" strokeWidth="1.5" />
            <line x1="229" y1="60" x2="243" y2="60" stroke="#9ca3af" strokeWidth="1.5" />
          </g>

          {/* Coupler */}
          <rect x="162" y="34" width="6" height="4" rx="1" fill="#6b7280" />
        </svg>

        {/* Smoke puffs above chimney */}
        <div className="absolute" style={{ left: 148, top: -2 }}>
          <motion.div
            className="w-5 h-5 rounded-full bg-muted-foreground/25"
            animate={{ y: [-2, -28], scale: [0.5, 1.8], opacity: [0.6, 0] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: "easeOut" }}
          />
          <motion.div
            className="absolute top-0 left-3 w-4 h-4 rounded-full bg-muted-foreground/20"
            animate={{ y: [-2, -22], scale: [0.4, 1.4], opacity: [0.5, 0] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: "easeOut", delay: 0.5 }}
          />
        </div>
      </motion.div>
    </div>
  );
}

/* ── Animated Person with Phone SVG ──────────────────────── */
function PersonCheckingPhone() {
  const [statusIdx, setStatusIdx] = useState(0);
  const statuses = ["WL 8", "RAC 2", "CNF B4 42"];
  const statusColors = ["#ef4444", "#f59e0b", "#10b981"];

  return (
    <motion.div
      className="relative flex flex-col items-center"
      animate={{ y: [0, -6, 0] }}
      transition={{ duration: 2.4, ease: "easeInOut", repeat: Infinity }}
    >
      <svg width="90" height="130" viewBox="0 0 90 130" fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* Head */}
        <circle cx="45" cy="22" r="16" fill="#fbbf24" />
        {/* Hair */}
        <path d="M29 18 Q45 4 61 18" fill="#92400e" />
        {/* Eyes */}
        <circle cx="39" cy="20" r="2.5" fill="#1f2937" />
        <circle cx="51" cy="20" r="2.5" fill="#1f2937" />
        {/* Smile */}
        <path d="M38 27 Q45 32 52 27" stroke="#92400e" strokeWidth="2" strokeLinecap="round" fill="none" />
        {/* Neck */}
        <rect x="41" y="36" width="8" height="8" rx="2" fill="#fbbf24" />
        {/* Body */}
        <rect x="22" y="44" width="46" height="44" rx="8" fill="#2563eb" />
        {/* Shirt details */}
        <rect x="40" y="44" width="10" height="20" rx="2" fill="#1d4ed8" />
        {/* Left arm — raised holding phone */}
        <path d="M22 52 L6 44 L4 56 L18 60 Z" fill="#2563eb" />
        <path d="M4 50 Q2 44 6 42 Q10 40 12 46" fill="#fbbf24" stroke="#fbbf24" strokeWidth="1" />
        {/* Right arm — down */}
        <path d="M68 52 L80 62 L78 70 L64 64 Z" fill="#2563eb" />
        <circle cx="78" cy="66" r="6" fill="#fbbf24" />
        {/* Legs */}
        <rect x="27" y="84" width="16" height="36" rx="6" fill="#1f2937" />
        <rect x="47" y="84" width="16" height="36" rx="6" fill="#1f2937" />
        {/* Shoes */}
        <ellipse cx="35" cy="120" rx="12" ry="6" fill="#111827" />
        <ellipse cx="55" cy="120" rx="12" ry="6" fill="#111827" />

        {/* Phone in left hand */}
        <rect x="2" y="38" width="20" height="32" rx="3" fill="#1f2937" />
        <rect x="4" y="40" width="16" height="26" rx="2" fill="#93c5fd" />
        {/* Phone screen content */}
        <rect x="5" y="41" width="14" height="4" rx="1" fill="#bfdbfe" />
        <rect x="5" y="47" width="10" height="2" rx="1" fill="#bfdbfe" opacity="0.7" />
        <rect x="5" y="51" width="12" height="2" rx="1" fill="#bfdbfe" opacity="0.5" />
        {/* Status text on phone — animated */}
        <rect x="5" y="55" width="14" height="8" rx="2" fill={statusColors[statusIdx]} opacity="0.9" />
      </svg>

      {/* Status bubble above phone */}
      <motion.div
        key={statusIdx}
        initial={{ opacity: 0, y: 4, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -4 }}
        className="absolute -top-2 -left-10 text-xs font-bold px-2.5 py-1 rounded-full shadow-md border whitespace-nowrap"
        style={{
          backgroundColor: statusColors[statusIdx] + "22",
          color: statusColors[statusIdx],
          borderColor: statusColors[statusIdx] + "44",
        }}
        onAnimationComplete={() => {
          setTimeout(() => setStatusIdx((i) => (i + 1) % statuses.length), 2000);
        }}
      >
        {statuses[statusIdx]}
      </motion.div>

      <p className="text-xs text-muted-foreground mt-2 font-medium">Checking PNR...</p>
    </motion.div>
  );
}

/* ── Status badge helpers ─────────────────────────────────── */
const statusExamples = [
  { pnr: "1234567890", status: "WL 8",    badge: "waitlist",  train: "12301 Howrah Rajdhani" },
  { pnr: "9876543210", status: "RAC 2",   badge: "rac",       train: "12951 Mumbai Rajdhani" },
  { pnr: "5678901234", status: "CNF B4 42", badge: "confirmed", train: "12565 Bihar SE Express" },
];

const badges = [
  { icon: Shield,     label: "Bank-grade Security", color: "text-emerald-600 dark:text-emerald-400" },
  { icon: Zap,        label: "Real-Time Updates",   color: "text-amber-600 dark:text-amber-400" },
  { icon: TrendingUp, label: "95%+ AI Accuracy",    color: "text-blue-600 dark:text-blue-400" },
  { icon: Sparkles,   label: "Smart Predictions",   color: "text-purple-600 dark:text-purple-400" },
];

/* ── Main Hero ────────────────────────────────────────────── */
export function HeroSection() {
  const [pnr, setPnr] = useState("");

  const handleTrack = () => {
    if (pnr.length === 10) window.location.href = `/dashboard?pnr=${pnr}`;
  };

  return (
    <section className="relative min-h-screen flex flex-col justify-center overflow-hidden pt-16 paper-texture">

      {/* Subtle warm radial glow — light only */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-blue-100/40 dark:bg-blue-900/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/3 right-1/4 w-96 h-96 bg-indigo-100/30 dark:bg-indigo-900/10 rounded-full blur-3xl" />
        {/* Dot grid */}
        <div
          className="absolute inset-0 opacity-[0.07] dark:opacity-[0.03]"
          style={{
            backgroundImage: "radial-gradient(circle, hsl(var(--foreground)) 1px, transparent 1px)",
            backgroundSize: "32px 32px",
          }}
        />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 w-full">

        {/* ── Two column layout: text left / illustration right ── */}
        <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-16 mb-16">

          {/* LEFT — copy */}
          <div className="flex-1 text-center lg:text-left">
            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 bg-blue-50 dark:bg-blue-900/20 rounded-full px-4 py-2 mb-7 border border-blue-200 dark:border-blue-700/40"
            >
              <Sparkles className="w-4 h-4 text-blue-500" />
              <span className="text-sm font-medium text-blue-700 dark:text-blue-300">
                AI-Powered · Predict Before Chart Preparation
              </span>
            </motion.div>

            {/* Headline */}
            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="text-5xl sm:text-6xl font-extrabold tracking-tight leading-[1.08] mb-6 text-foreground"
            >
              Track Your PNR<br />
              <span className="text-gradient-rail">With AI Intelligence</span>
            </motion.h1>

            {/* Subtitle */}
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="text-lg text-muted-foreground max-w-xl mb-10 leading-relaxed"
            >
              Instant <strong className="text-foreground">SMS</strong> &amp;{" "}
              <strong className="text-foreground">Email</strong> alerts when your ticket status changes.
              AI confirmation predictions with <strong className="text-foreground">95%+ accuracy</strong>.
              Never miss a seat again.
            </motion.p>

            {/* PNR Input */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="max-w-md mb-8"
            >
              <div className="flex gap-2 bg-white dark:bg-card rounded-2xl p-2 border border-border card-shadow-lg">
                <div className="flex-1 flex items-center gap-3 px-3">
                  <Search className="w-4 h-4 text-muted-foreground shrink-0" />
                  <input
                    type="text"
                    placeholder="Enter 10-digit PNR Number"
                    value={pnr}
                    onChange={(e) => setPnr(e.target.value.replace(/\D/g, "").slice(0, 10))}
                    onKeyDown={(e) => e.key === "Enter" && handleTrack()}
                    className="flex-1 bg-transparent text-foreground placeholder:text-muted-foreground outline-none text-sm font-mono tracking-widest"
                  />
                </div>
                <Button
                  onClick={handleTrack}
                  className="gradient-rail text-white border-0 rounded-xl px-5 py-2.5 font-semibold hover:opacity-90 shadow-md shadow-blue-500/20 transition-all text-sm"
                  disabled={pnr.length !== 10}
                >
                  Track
                  <ArrowRight className="w-4 h-4 ml-1.5" />
                </Button>
              </div>
              <p className="text-xs text-muted-foreground mt-2 ml-1">
                Example: 2301234567 — 10-digit PNR from IRCTC booking
              </p>
            </motion.div>

            {/* CTA Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="flex flex-wrap gap-3 mb-10"
            >
              <Link href="/dashboard">
                <Button size="lg" className="gradient-rail text-white border-0 shadow-md shadow-blue-500/20 hover:opacity-90 px-7">
                  Open Dashboard
                </Button>
              </Link>
              <Link href="#features">
                <Button size="lg" variant="outline" className="border-border hover:bg-secondary px-7">
                  Learn More
                </Button>
              </Link>
            </motion.div>

            {/* Trust Badges */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.5 }}
              className="flex flex-wrap gap-5"
            >
              {badges.map(({ icon: Icon, label, color }) => (
                <div key={label} className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Icon className={`w-4 h-4 ${color}`} />
                  <span>{label}</span>
                </div>
              ))}
            </motion.div>
          </div>

          {/* RIGHT — animated illustration */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="flex-1 flex flex-col items-center justify-center gap-8 lg:max-w-sm w-full"
          >
            {/* Phone mockup card */}
            <div className="relative bg-white dark:bg-card border border-border rounded-3xl p-6 card-shadow-lg w-full max-w-xs">
              {/* Card header */}
              <div className="flex items-center gap-3 mb-5">
                <div className="w-9 h-9 rounded-xl gradient-rail flex items-center justify-center shrink-0">
                  <span className="text-white text-lg">🚂</span>
                </div>
                <div>
                  <p className="text-sm font-bold text-foreground">RailAI Tracker</p>
                  <p className="text-xs text-muted-foreground">PNR Status Alert</p>
                </div>
                <div className="ml-auto flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">Live</span>
                </div>
              </div>

              {/* Status change showcase */}
              <div className="space-y-3 mb-5">
                <div className="flex items-center justify-between p-3 bg-secondary rounded-xl">
                  <span className="text-xs font-mono text-muted-foreground">2301234567</span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold px-2 py-0.5 rounded-full status-waitlist">WL 8</span>
                    <span className="text-muted-foreground text-xs">→</span>
                    <motion.span
                      className="text-xs font-bold px-2 py-0.5 rounded-full status-confirmed"
                      animate={{ scale: [1, 1.1, 1] }}
                      transition={{ duration: 2, repeat: Infinity, delay: 1 }}
                    >
                      CNF B2 42
                    </motion.span>
                  </div>
                </div>
                <div className="flex items-center justify-between p-3 bg-secondary rounded-xl">
                  <span className="text-xs font-mono text-muted-foreground">9876543210</span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold px-2 py-0.5 rounded-full status-rac">RAC 2</span>
                    <span className="text-muted-foreground text-xs">→</span>
                    <span className="text-xs font-bold px-2 py-0.5 rounded-full status-confirmed">CNF</span>
                  </div>
                </div>
              </div>

              {/* AI Prediction bar */}
              <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-3 border border-blue-100 dark:border-blue-700/30">
                <div className="flex justify-between text-xs mb-2">
                  <span className="font-semibold text-blue-700 dark:text-blue-300">AI Confirmation Chance</span>
                  <span className="font-bold text-blue-700 dark:text-blue-300">87%</span>
                </div>
                <div className="h-2 bg-blue-100 dark:bg-blue-900/40 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-blue-500 rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: "87%" }}
                    transition={{ duration: 1.5, ease: "easeOut", delay: 0.8 }}
                  />
                </div>
              </div>

              {/* Notification chips */}
              <div className="flex gap-2 mt-4">
                {["📱 SMS Sent", "📧 Email Sent"].map((n) => (
                  <motion.div
                    key={n}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 1.2 }}
                    className="flex-1 text-center text-xs font-medium py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-700/30"
                  >
                    {n}
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Person checking phone */}
            <PersonCheckingPhone />
          </motion.div>
        </div>

        {/* ── Animated train scene ── */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="mb-10"
        >
          <TrainScene />
        </motion.div>

        {/* ── Live status example cards ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.9 }}
          className="max-w-4xl mx-auto"
        >
          <p className="text-xs font-semibold text-muted-foreground mb-4 uppercase tracking-widest text-center">
            Live Tracking Examples
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {statusExamples.map((ex, i) => (
              <motion.div
                key={ex.pnr}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.0 + i * 0.1 }}
                className="bg-white dark:bg-card rounded-2xl p-4 border border-border card-shadow text-left hover:border-blue-300 dark:hover:border-blue-600 transition-all group"
              >
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-xs font-mono text-muted-foreground">PNR: {ex.pnr}</span>
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                    ex.badge === "confirmed" ? "status-confirmed"
                    : ex.badge === "rac"     ? "status-rac"
                    : "status-waitlist"
                  }`}>
                    {ex.status}
                  </span>
                </div>
                <p className="text-sm font-semibold text-foreground truncate">{ex.train}</p>
                <div className="mt-2 flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-xs text-emerald-600 dark:text-emerald-400">Live Tracking</span>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

      </div>
    </section>
  );
}

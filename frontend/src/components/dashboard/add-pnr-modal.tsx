"use client";

import { useState } from "react";
import { X, Search, Mail, Smartphone } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";

interface Props {
  open: boolean;
  onClose: () => void;
}

const channels = [
  { id: "SMS", icon: Smartphone, label: "SMS", color: "text-green-400", bg: "bg-green-500/15" },
  { id: "Email", icon: Mail, label: "Email", color: "text-orange-400", bg: "bg-orange-500/15" },
];

export function AddPNRModal({ open, onClose }: Props) {
  const [pnr, setPnr] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [selectedChannels, setSelectedChannels] = useState<string[]>(["SMS", "Email"]);
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  const toggleChannel = (id: string) => {
    setSelectedChannels((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    );
  };

  const handleSubmit = async () => {
    setLoading(true);
    await new Promise((r) => setTimeout(r, 1500)); // Simulate API
    setLoading(false);
    onClose();
    setStep(1);
    setPnr("");
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-background/60 backdrop-blur-sm"
            onClick={onClose}
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative glass rounded-2xl border border-white/15 w-full max-w-md p-6 shadow-2xl"
          >
            {/* Close */}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 w-8 h-8 rounded-lg glass border border-white/10 flex items-center justify-center hover:bg-white/10 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Title */}
            <div className="mb-6">
              <h2 className="text-lg font-bold text-foreground">Track a New PNR</h2>
              <p className="text-sm text-muted-foreground mt-1">
                Enter your PNR number and configure notification preferences
              </p>
            </div>

            {/* Step Indicator */}
            <div className="flex items-center gap-2 mb-6">
              {[1, 2].map((s) => (
                <div
                  key={s}
                  className={`h-1.5 rounded-full flex-1 transition-all ${
                    s <= step ? "gradient-rail" : "bg-white/10"
                  }`}
                />
              ))}
            </div>

            {step === 1 && (
              <div className="space-y-4">
                {/* PNR Input */}
                <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-widest block mb-2">
                    PNR Number
                  </label>
                  <div className="flex items-center gap-3 glass rounded-xl px-4 py-3 border border-white/10 focus-within:border-indigo-500/50 transition-colors">
                    <Search className="w-4 h-4 text-muted-foreground shrink-0" />
                    <input
                      type="text"
                      placeholder="Enter 10-digit PNR"
                      value={pnr}
                      onChange={(e) => setPnr(e.target.value.replace(/\D/g, "").slice(0, 10))}
                      className="flex-1 bg-transparent text-foreground placeholder:text-muted-foreground outline-none font-mono tracking-widest text-sm"
                    />
                    {pnr.length > 0 && (
                      <span className={`text-xs font-mono ${pnr.length === 10 ? "text-emerald-400" : "text-muted-foreground"}`}>
                        {pnr.length}/10
                      </span>
                    )}
                  </div>
                </div>

                <Button
                  className="w-full gradient-rail text-white border-0 hover:opacity-90"
                  disabled={pnr.length !== 10}
                  onClick={() => setStep(2)}
                >
                  Fetch PNR Status
                </Button>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-5">
                {/* Fetched PNR Mock */}
                <div className="glass rounded-xl p-4 border border-emerald-500/30 bg-emerald-500/5">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-2 h-2 rounded-full bg-emerald-400" />
                    <span className="text-xs font-semibold text-emerald-400">PNR Found</span>
                  </div>
                  <p className="text-sm font-bold text-foreground">12301 Howrah Rajdhani Express</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    New Delhi → Howrah · Dec 25, 2024 · 3A · WL/8
                  </p>
                </div>

                {/* Notification Channels */}
                <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-widest block mb-3">
                    Alert Channels
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {channels.map((ch) => (
                      <button
                        key={ch.id}
                        onClick={() => toggleChannel(ch.id)}
                        className={`flex items-center gap-2 p-3 rounded-xl border transition-all ${
                          selectedChannels.includes(ch.id)
                            ? "border-indigo-500/50 bg-indigo-500/10"
                            : "border-white/10 glass hover:border-white/20"
                        }`}
                      >
                        <div className={`w-7 h-7 rounded-lg ${ch.bg} flex items-center justify-center`}>
                          <ch.icon className={`w-4 h-4 ${ch.color}`} />
                        </div>
                        <span className="text-sm font-medium text-foreground">{ch.label}</span>
                        {selectedChannels.includes(ch.id) && (
                          <div className="ml-auto w-4 h-4 rounded-full bg-indigo-500 flex items-center justify-center">
                            <span className="text-white text-xs">✓</span>
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Phone */}
                {selectedChannels.some((c) => ["SMS", "WhatsApp"].includes(c)) && (
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-widest block mb-2">
                      Mobile Number
                    </label>
                    <input
                      type="tel"
                      placeholder="+91 98765 43210"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full glass rounded-xl px-4 py-3 border border-white/10 bg-transparent text-foreground placeholder:text-muted-foreground outline-none focus:border-indigo-500/50 transition-colors text-sm"
                    />
                  </div>
                )}

                {/* Email */}
                {selectedChannels.includes("Email") && (
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-widest block mb-2">
                      Email Address
                    </label>
                    <input
                      type="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full glass rounded-xl px-4 py-3 border border-white/10 bg-transparent text-foreground placeholder:text-muted-foreground outline-none focus:border-indigo-500/50 transition-colors text-sm"
                    />
                  </div>
                )}

                <div className="flex gap-3">
                  <Button variant="outline" className="flex-1 glass border-white/10 hover:bg-white/10" onClick={() => setStep(1)}>
                    Back
                  </Button>
                  <Button
                    className="flex-1 gradient-rail text-white border-0 hover:opacity-90"
                    onClick={handleSubmit}
                    disabled={loading || selectedChannels.length === 0}
                  >
                    {loading ? (
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      "Start Tracking"
                    )}
                  </Button>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, ChevronUp } from "lucide-react";

const faqs = [
  {
    q: "How does RailAI Tracker fetch PNR status?",
    a: "RailAI Tracker uses authorized Indian Railways API integrations (IRCTC Partner APIs, RailConnect API, and NIC railway data sources) to fetch real-time PNR status. Data is refreshed every 15 minutes during active tracking and every 5 minutes when chart preparation is imminent.",
  },
  {
    q: "How accurate is the AI confirmation prediction?",
    a: "Our AI prediction engine is trained on over 3 million historical PNR records across all Indian Railway zones. It achieves 95.7% prediction accuracy for WL to Confirmed transitions, taking into account factors like train type, quota, season, historical patterns, and current availability trends.",
  },
  {
    q: "Which notification channels are supported?",
    a: "RailAI Tracker supports SMS (via Fast2SMS, MSG91, Textbelt, or Twilio) and Email (via Gmail SMTP or SendGrid). You can enable or disable each channel independently and choose exactly which status transitions trigger alerts in your notification preferences.",
  },
  {
    q: "Is my PNR data secure?",
    a: "Absolutely. We use AES-256 encryption at rest and TLS 1.3 in transit. We are OWASP compliant, implement rate limiting, input validation, and audit logging. We never sell your PNR data to third parties. Our infrastructure is hosted on AWS with SOC2 compliance.",
  },
  {
    q: "How many PNRs can I track simultaneously?",
    a: "Free tier allows tracking up to 5 active PNRs simultaneously. Pro plan supports up to 50 PNRs, and Enterprise plan supports unlimited PNRs with priority monitoring and dedicated support.",
  },
  {
    q: "What status transitions trigger notifications?",
    a: "Notifications are triggered for: WL→RAC, WL→Confirmed, RAC→Confirmed, Coach Allotted, Berth Allotted, Chart Prepared, Train Cancelled, Schedule Modified (delay/reschedule), Platform Change, and Train Diverted. You can customize which transitions send alerts.",
  },
  {
    q: "Does RailAI Tracker support all Indian Railways trains?",
    a: "Yes, we support all Indian Railways trains including Rajdhani, Shatabdi, Duronto, Vande Bharat, Humsafar, Tejas, Gatimaan, Superfast, Express, Passenger, and all special trains. All quota types (General, Tatkal, Premium Tatkal, Senior Citizen, etc.) are supported.",
  },
  {
    q: "Can I track PNRs without creating an account?",
    a: "Yes, you can do a one-time PNR check without an account. However, continuous monitoring, automatic alerts, AI predictions, and dashboard features require a free account. Creating an account takes under 60 seconds with Google OAuth or mobile OTP.",
  },
];

export function FaqSection() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="faq" className="py-24">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <span className="inline-block text-xs font-semibold uppercase tracking-widest text-cyan-400 mb-4 px-3 py-1 glass rounded-full border border-cyan-500/30">
            FAQ
          </span>
          <h2 className="text-4xl sm:text-5xl font-bold text-foreground">
            Frequently Asked{" "}
            <span className="text-gradient-rail">Questions</span>
          </h2>
        </motion.div>

        <div className="space-y-3">
          {faqs.map((faq, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              className="glass rounded-2xl border border-white/10 overflow-hidden"
            >
              <button
                className="w-full flex items-center justify-between p-6 text-left hover:bg-white/5 transition-colors"
                onClick={() => setOpen(open === i ? null : i)}
              >
                <span className="text-sm font-semibold text-foreground pr-4">
                  {faq.q}
                </span>
                {open === i ? (
                  <ChevronUp className="w-4 h-4 text-muted-foreground shrink-0" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-muted-foreground shrink-0" />
                )}
              </button>
              <AnimatePresence>
                {open === i && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden"
                  >
                    <div className="px-6 pb-6 border-t border-white/10 pt-4">
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {faq.a}
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

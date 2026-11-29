"use client";

import { motion } from "framer-motion";
import { Star } from "lucide-react";

const testimonials = [
  {
    name: "Rajesh Kumar",
    role: "Frequent Traveler, Delhi",
    avatar: "RK",
    rating: 5,
    text: "RailAI Tracker saved my journey! Got an SMS the moment my WL 15 moved to Confirmed, just 2 hours before departure. The AI prediction was spot-on.",
    pnr_story: "WL 15 → CNF B3 24",
  },
  {
    name: "Priya Sharma",
    role: "IT Professional, Bangalore",
    avatar: "PS",
    rating: 5,
    text: "The AI predicted 89% confirmation chance for my WL 8 ticket and it confirmed! The prediction accuracy is incredible. I use it for every booking now.",
    pnr_story: "WL 8 → RAC 2 → CNF",
  },
  {
    name: "Amit Patel",
    role: "Business Traveler, Mumbai",
    avatar: "AP",
    rating: 5,
    text: "Best PNR tracker I've ever used. The dashboard is beautiful, SMS + email alerts fire instantly, and the alternate train suggestions have saved me multiple times.",
    pnr_story: "Alternate Train Suggested",
  },
  {
    name: "Sunita Devi",
    role: "Teacher, Patna",
    avatar: "SD",
    rating: 4,
    text: "Very easy to use. I just enter PNR and forget — SMS alert comes to my phone automatically. The chart preparation alert was very helpful for planning.",
    pnr_story: "Chart Alert via SMS",
  },
  {
    name: "Dr. Ravi Verma",
    role: "Doctor, Hyderabad",
    avatar: "RV",
    rating: 5,
    text: "The email notifications are beautifully formatted with all journey details and AI analysis. The dashboard is incredibly detailed — best UX I've seen.",
    pnr_story: "SMS + Email Alerts",
  },
  {
    name: "Meena Krishnan",
    role: "Student, Chennai",
    avatar: "MK",
    rating: 5,
    text: "Free tier covers all my needs. The AI analysis panel explaining WHY my ticket will confirm is what makes this special. No other tracker does this.",
    pnr_story: "AI Analysis Used",
  },
];

export function TestimonialsSection() {
  return (
    <section className="py-24 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-background via-purple-950/10 to-background" />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <span className="inline-block text-xs font-semibold uppercase tracking-widest text-purple-400 mb-4 px-3 py-1 glass rounded-full border border-purple-500/30">
            Testimonials
          </span>
          <h2 className="text-4xl sm:text-5xl font-bold text-foreground">
            Loved by{" "}
            <span className="text-gradient-rail">Indian Travelers</span>
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {testimonials.map((t, i) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="glass rounded-2xl p-6 border border-white/10 hover:border-white/20 transition-all hover:-translate-y-1 group"
            >
              {/* Stars */}
              <div className="flex gap-1 mb-4">
                {Array.from({ length: t.rating }).map((_, j) => (
                  <Star key={j} className="w-4 h-4 fill-amber-400 text-amber-400" />
                ))}
                {Array.from({ length: 5 - t.rating }).map((_, j) => (
                  <Star key={j} className="w-4 h-4 text-muted" />
                ))}
              </div>

              {/* Quote */}
              <p className="text-sm text-muted-foreground leading-relaxed mb-6">
                "{t.text}"
              </p>

              {/* PNR Story Badge */}
              <div className="inline-block mb-4 px-3 py-1 rounded-full status-confirmed text-xs font-mono">
                {t.pnr_story}
              </div>

              {/* Author */}
              <div className="flex items-center gap-3 pt-4 border-t border-white/10">
                <div className="w-10 h-10 rounded-full gradient-primary flex items-center justify-center text-white text-sm font-bold shrink-0">
                  {t.avatar}
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">{t.name}</p>
                  <p className="text-xs text-muted-foreground">{t.role}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

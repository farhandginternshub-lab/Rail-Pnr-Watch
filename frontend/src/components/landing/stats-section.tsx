"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";

const stats = [
  { label: "PNRs Tracked Today", value: 284950, suffix: "+", color: "text-blue-400" },
  { label: "Notifications Sent", value: 1240000, suffix: "+", color: "text-purple-400" },
  { label: "Active Users", value: 92300, suffix: "+", color: "text-emerald-400" },
  { label: "AI Accuracy Rate", value: 95.7, suffix: "%", decimals: 1, color: "text-amber-400" },
];

function CountUp({
  to,
  suffix,
  decimals = 0,
  color,
}: {
  to: number;
  suffix: string;
  decimals?: number;
  color: string;
}) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });

  useEffect(() => {
    if (!inView) return;
    let start = 0;
    const duration = 2000;
    const step = 16;
    const increment = to / (duration / step);
    const timer = setInterval(() => {
      start += increment;
      if (start >= to) {
        setCount(to);
        clearInterval(timer);
      } else {
        setCount(start);
      }
    }, step);
    return () => clearInterval(timer);
  }, [inView, to]);

  const formatted =
    to >= 1_000_000
      ? `${(count / 1_000_000).toFixed(1)}M`
      : to >= 1_000
      ? `${(count / 1_000).toFixed(0)}K`
      : count.toFixed(decimals);

  return (
    <span ref={ref} className={`text-5xl sm:text-6xl font-bold ${color}`}>
      {formatted}
      {suffix}
    </span>
  );
}

export function StatsSection() {
  return (
    <section id="stats" className="py-24 relative overflow-hidden">
      <div className="absolute inset-0">
        <div className="absolute inset-0 gradient-rail opacity-5" />
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-indigo-500/50 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-indigo-500/50 to-transparent" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <span className="inline-block text-xs font-semibold uppercase tracking-widest text-indigo-400 mb-4">
            Trusted by Millions
          </span>
          <h2 className="text-4xl sm:text-5xl font-bold text-foreground">
            Powering India's{" "}
            <span className="text-gradient-rail">Rail Travel</span>
          </h2>
        </motion.div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="glass rounded-2xl p-8 text-center border border-white/10 hover:border-white/20 transition-all neumorphism"
            >
              <CountUp
                to={stat.value}
                suffix={stat.suffix}
                decimals={stat.decimals}
                color={stat.color}
              />
              <p className="text-sm text-muted-foreground mt-2 font-medium">
                {stat.label}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

"use client";

import { motion, useInView } from "framer-motion";
import { useRef, useState, useEffect } from "react";

const STATS = [
  { value: 10, suffix: "+", label: "Analytics Features", sub: "Weighted signals for precision scoring" },
  { value: 6, suffix: "+", label: "Platforms Supported", sub: "Amazon, Flipkart, Meesho, Myntra, Nykaa, Ajio" },
  { value: 100, suffix: "%", label: "Free Forever", sub: "No subscription, no paywall, no catch" },
];

function AnimatedNumber({ value, suffix, inView }: { value: number; suffix: string; inView: boolean }) {
  const [count, setCount] = useState(0);
  const [started, setStarted] = useState(false);
  useEffect(() => {
    if (!inView || started) return;
    setStarted(true);
    const duration = 1500;
    const step = value / (duration / 16);
    let current = 0;
    const t = setInterval(() => {
      current += step;
      if (current >= value) {
        setCount(value);
        clearInterval(t);
      } else setCount(Math.floor(current));
    }, 16);
    return () => clearInterval(t);
  }, [value, inView, started]);
  if (!inView) {
    return (
      <span className="font-mono text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold bg-gradient-to-r from-silver-light to-silver bg-clip-text text-transparent tabular-nums">
        {value}
        {suffix}
      </span>
    );
  }
  return (
    <span className="font-mono text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold bg-gradient-to-r from-silver-light to-silver bg-clip-text text-transparent tabular-nums">
      {count}
      {suffix}
    </span>
  );
}

export function StatsSection() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  return (
    <section
      ref={ref}
      className="relative py-20 md:py-28 overflow-hidden"
      style={{
        background: "linear-gradient(135deg, #0a0a0f 0%, #1a1a24 50%, #252530 100%)",
        backgroundSize: "300% 300%",
      }}
    >
      <div className="absolute inset-0 bg-[length:300%_300%] animate-gradient-shift opacity-90" style={{ backgroundImage: "linear-gradient(-45deg, #0a0a0f, #1a1a24, #2a2a3a, #1a1a24)" }} />
      <div className="absolute inset-0 bg-gradient-to-br from-silver-800/5 via-transparent to-silver-700/5" />
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-8 lg:gap-12">
          {STATS.map((stat, i) => (
            <motion.div
              key={stat.label}
              className="text-center md:border-r md:border-silver-700/30 last:border-r-0 md:pr-6 lg:pr-8 last:pr-0 pb-8 md:pb-0 border-b md:border-b-0 border-silver-800/30 md:border-silver-800/0"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ delay: i * 0.1 }}
            >
              <div className="mb-3 sm:mb-4">
                <AnimatedNumber value={stat.value} suffix={stat.suffix} inView={inView} />
              </div>
              <h3 className="font-display font-bold text-base sm:text-lg lg:text-xl text-silver-light mb-1">{stat.label}</h3>
              <p className="text-silver-400 text-xs sm:text-sm mt-1 max-w-xs mx-auto">{stat.sub}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

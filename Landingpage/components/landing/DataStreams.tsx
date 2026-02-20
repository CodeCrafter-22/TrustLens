"use client";

import { motion } from "framer-motion";

/** Vertical data streams for DeFi aesthetic */
export function DataStreams() {
  const streams = Array.from({ length: 12 }, (_, i) => ({
    id: i,
    left: 5 + (i * 8),
    delay: i * 0.2,
    duration: 2 + Math.random() * 2,
    height: 30 + Math.random() * 50,
  }));

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {streams.map((stream) => (
        <motion.div
          key={stream.id}
          className="absolute w-px bg-gradient-to-b from-silver-400/40 via-silver-500/20 to-transparent"
          style={{
            left: `${stream.left}%`,
            top: "-10%",
            height: `${stream.height}%`,
          }}
          animate={{
            y: ["0%", "110%"],
            opacity: [0, 0.6, 0],
          }}
          transition={{
            duration: stream.duration,
            delay: stream.delay,
            repeat: Infinity,
            ease: "linear",
          }}
        />
      ))}
    </div>
  );
}

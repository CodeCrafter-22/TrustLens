"use client";

import { motion } from "framer-motion";

/** 3D-style floating shapes for DeFi / FANCY-inspired hero depth */
export function Hero3DElements() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none perspective-1000">
      {/* Silver glows for dark theme */}
      <motion.div
        className="absolute w-[500px] h-[500px] md:w-[600px] md:h-[600px] rounded-full"
        style={{
          background: "radial-gradient(circle, rgba(192,192,192,0.15) 0%, rgba(144,144,144,0.1) 40%, transparent 70%)",
          top: "5%",
          right: "0%",
          filter: "blur(80px)",
        }}
        animate={{
          scale: [1, 1.2, 1],
          x: [0, 40, 0],
          y: [0, -30, 0],
          opacity: [0.2, 0.3, 0.2],
        }}
        transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute w-[400px] h-[400px] md:w-[500px] md:h-[500px] rounded-full"
        style={{
          background: "radial-gradient(circle, rgba(232,232,232,0.12) 0%, rgba(192,192,192,0.08) 40%, transparent 70%)",
          bottom: "10%",
          left: "0%",
          filter: "blur(70px)",
        }}
        animate={{
          scale: [1, 1.25, 1],
          x: [0, -30, 0],
          y: [0, 20, 0],
          opacity: [0.15, 0.25, 0.15],
        }}
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
      />
      {/* Central silver glow */}
      <motion.div
        className="absolute w-[300px] h-[300px] md:w-[400px] md:h-[400px] rounded-full"
        style={{
          background: "radial-gradient(circle, rgba(192,192,192,0.1) 0%, transparent 60%)",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          filter: "blur(60px)",
        }}
        animate={{
          scale: [1, 1.1, 1],
          opacity: [0.1, 0.2, 0.1],
        }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      />
      {/* Floating geometric shapes with silver theme */}
      <motion.div
        className="absolute w-20 h-20 md:w-32 md:h-32 rounded-2xl border border-silver-600/30 bg-silver-800/20 backdrop-blur-md shadow-lg shadow-silver/10 metallic-shine"
        style={{ top: "20%", right: "12%", transform: "rotate(15deg)" }}
        animate={{
          rotate: [15, 30, 15],
          y: [0, -15, 0],
          opacity: [0.6, 0.8, 0.6],
        }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute w-16 h-16 md:w-24 md:h-24 rounded-xl border border-silver-700/25 bg-silver-800/15 backdrop-blur-sm"
        style={{ bottom: "25%", left: "10%", transform: "rotate(-10deg)" }}
        animate={{
          rotate: [-10, 10, -10],
          y: [0, 12, 0],
          opacity: [0.5, 0.7, 0.5],
        }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute w-12 h-12 md:w-16 md:h-16 rounded-xl border border-silver-600/20 bg-silver-800/10 backdrop-blur-sm"
        style={{ top: "50%", right: "20%", transform: "rotate(20deg)" }}
        animate={{
          rotate: [20, 40, 20],
          y: [0, -8, 0],
          opacity: [0.4, 0.6, 0.4],
        }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
      />
    </div>
  );
}

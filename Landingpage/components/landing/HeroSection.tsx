"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Shield, ChevronDown, ArrowRight } from "lucide-react";
import { ParticleBackground } from "./ParticleBackground";
import { Hero3DElements } from "./Hero3DElements";
import { DataStreams } from "./DataStreams";
import { NodeNetwork } from "./NodeNetwork";

export function HeroSection() {
  return (
    <section className="relative min-h-screen flex items-center justify-center hero-gradient overflow-hidden">
      <ParticleBackground />
      <Hero3DElements />
      <DataStreams />
      <NodeNetwork />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-32 text-center">
        <motion.div
          className="max-w-5xl mx-auto"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          {/* Badge with metallic effect */}
          <motion.span
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-silver-800/30 to-silver-700/30 backdrop-blur-md border border-silver-500/40 px-5 py-2.5 text-sm font-semibold text-silver-light mb-8 shadow-lg shadow-silver/20 metallic-shine"
            initial={{ opacity: 0, y: -10, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: 0.2, duration: 0.5, type: "spring" }}
            whileHover={{ scale: 1.05, boxShadow: "0 10px 30px rgba(192,192,192,0.3)" }}
          >
            <motion.div
              animate={{ rotate: [0, 10, -10, 0] }}
              transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
            >
              <Shield className="w-4 h-4 text-silver-light drop-shadow-[0_0_4px_rgba(232,232,232,0.5)]" />
            </motion.div>
            Free Browser Extension
            <motion.div
              animate={{ x: [0, 3, 0] }}
              transition={{ duration: 1.5, repeat: Infinity, repeatDelay: 2 }}
            >
              <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </motion.div>
          </motion.span>

          {/* Headline with silver gradient */}
          <motion.h1
            className="font-display text-4xl sm:text-5xl md:text-6xl lg:text-7xl xl:text-8xl font-extrabold leading-[1.05] tracking-tight mb-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6 }}
          >
            <motion.span
              className="block text-silver-light drop-shadow-[0_0_20px_rgba(232,232,232,0.3)]"
              animate={{
                textShadow: [
                  "0 0 20px rgba(232,232,232,0.3)",
                  "0 0 30px rgba(232,232,232,0.5)",
                  "0 0 20px rgba(232,232,232,0.3)",
                ],
              }}
              transition={{ duration: 3, repeat: Infinity }}
            >
              Trust Before
            </motion.span>
            <motion.span
              className="block bg-gradient-to-r from-silver-light via-silver to-silver-light bg-clip-text text-transparent"
              animate={{
                backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"],
              }}
              transition={{ duration: 5, repeat: Infinity, ease: "linear" }}
              style={{ backgroundSize: "200% 200%" }}
            >
              You Buy
            </motion.span>
          </motion.h1>

          <motion.p
            className="mt-6 text-base sm:text-lg md:text-xl lg:text-2xl text-silver-400 max-w-3xl mx-auto leading-relaxed font-light"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.6 }}
          >
            TrustScore analyzes seller reputation, return history, and customer patterns across India&apos;s top e-commerce platforms — so you shop with confidence.
          </motion.p>

          {/* Enhanced CTAs with silver theme */}
          <motion.div
            className="mt-12 flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-5"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.6 }}
          >
            <Link
              href="#cta"
              className="group inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-silver to-silver-light text-brand-dark font-semibold px-8 py-4 sm:px-10 sm:py-5 text-base sm:text-lg hover:shadow-xl hover:shadow-silver/30 hover:scale-[1.03] active:scale-[0.98] transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-silver focus:ring-offset-2 focus:ring-offset-brand-dark"
            >
              Get TrustScore Free
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              href="#how-it-works"
              className="inline-flex items-center justify-center rounded-full border-2 border-silver-500/50 text-silver-light font-semibold px-8 py-4 sm:px-10 sm:py-5 text-base sm:text-lg hover:bg-silver-800/20 hover:border-silver-400 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-silver focus:ring-offset-2 focus:ring-offset-brand-dark backdrop-blur-sm"
            >
              See How It Works
            </Link>
          </motion.div>

          <motion.p
            className="mt-10 text-sm sm:text-base text-silver-500 flex items-center justify-center gap-2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7, duration: 0.5 }}
          >
            <span className="text-xl">⭐</span>
            <span>Trusted by <strong className="text-silver-light">10,000+</strong> shoppers across India</span>
          </motion.p>
        </motion.div>

        {/* Enhanced scroll indicator */}
        <motion.div
          className="absolute bottom-6 sm:bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2, duration: 0.5 }}
        >
          <span className="text-xs text-silver-500 uppercase tracking-wider font-medium hidden sm:block">
            Scroll down
          </span>
          <a
            href="#how-it-works"
            className="flex flex-col items-center gap-1 text-silver-500 hover:text-silver-light transition-colors"
            aria-label="Scroll to content"
          >
            <ChevronDown className="w-6 h-6 sm:w-8 sm:h-8 animate-bounce" />
          </a>
        </motion.div>
      </div>
    </section>
  );
}

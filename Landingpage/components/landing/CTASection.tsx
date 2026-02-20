"use client";

import Link from "next/link";
import { motion } from "framer-motion";

// Simple SVG icons to avoid lucide-react dependency
const ShieldIcon = () => (
  <svg className="w-7 h-7 sm:w-8 sm:h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
  </svg>
);

const ArrowRightIcon = () => (
  <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
  </svg>
);

export function CTASection() {
  return (
    <section id="cta" className="py-20 md:py-28 bg-brand-dark">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="inline-flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-br from-silver-800/30 to-silver-700/20 text-silver-light mb-6 shadow-lg shadow-silver/10 metallic-shine"
        >
          <ShieldIcon />
        </motion.div>
        <motion.h2
          className="font-display text-2xl sm:text-3xl md:text-4xl font-bold text-silver-light mb-3 sm:mb-4"
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          Start Trusting Smarter
        </motion.h2>
        <motion.p
          className="text-silver-500 text-base sm:text-lg mb-8 sm:mb-10 max-w-xl mx-auto"
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          Join thousands of Indian shoppers who buy with confidence every day.
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <Link
            href="#"
            className="group inline-flex items-center justify-center gap-2 rounded-full font-semibold text-base sm:text-lg text-brand-dark px-8 sm:px-10 py-4 sm:py-5 shadow-xl shadow-silver/30 hover:shadow-2xl hover:shadow-silver/40 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-silver focus:ring-offset-2 focus:ring-offset-brand-dark"
            style={{
              background: "linear-gradient(135deg, #c0c0c0 0%, #e8e8e8 100%)",
            }}
          >
            Get TrustScore Free
            <ArrowRightIcon />
          </Link>
          <p className="mt-6 text-silver-600 text-xs sm:text-sm">
            Free to use · No credit card · Open source
          </p>
        </motion.div>
      </div>
    </section>
  );
}
"use client";

import { motion } from "framer-motion";

const PLATFORMS = [
  { name: "Amazon", emoji: "📦" },
  { name: "Flipkart", emoji: "🛒" },
  { name: "Meesho", emoji: "✨" },
  { name: "Myntra", emoji: "👗" },
  { name: "Nykaa", emoji: "💄" },
  { name: "Ajio", emoji: "👔" },
];

export function SocialProofBar() {
  return (
    <section className="bg-brand-dark-2 border-y border-silver-800/30 py-8 md:py-10 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.p
          className="text-xs font-bold uppercase tracking-widest text-silver-400 text-center mb-3 sm:mb-4"
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          Trusted platforms
        </motion.p>
        <p className="text-center text-silver-500 font-medium text-xs sm:text-sm mb-5 sm:mb-6">
          Works seamlessly on
        </p>
        <motion.div
          className="flex flex-wrap justify-center gap-2 sm:gap-3 md:gap-4"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ staggerChildren: 0.05 }}
        >
          {PLATFORMS.map((p, i) => (
            <motion.span
              key={p.name}
              className="inline-flex items-center gap-1.5 sm:gap-2 rounded-full bg-brand-dark-3 border border-silver-700/40 px-3 sm:px-4 py-2 sm:py-2.5 text-xs sm:text-sm font-semibold text-silver-light shadow-lg shadow-silver/10 hover:shadow-silver/20 hover:border-silver-500/60 hover:-translate-y-1 transition-all duration-200 metallic-shine"
              variants={{ opacity: 0, y: 8 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05, type: "spring" }}
              whileHover={{ scale: 1.05 }}
            >
              <motion.span
                aria-hidden
                className="text-sm sm:text-base"
                animate={{ rotate: [0, 10, -10, 0] }}
                transition={{ duration: 2, repeat: Infinity, delay: i * 0.2 }}
              >
                {p.emoji}
              </motion.span>
              {p.name}
            </motion.span>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

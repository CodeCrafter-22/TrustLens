"use client";

import { motion } from "framer-motion";
import { Plug, ShoppingBag, Shield } from "lucide-react";

const STEPS = [
  {
    num: "01",
    icon: Plug,
    title: "Install Extension",
    desc: "Add TrustScore to Chrome in one click. It's free, lightweight, and open source.",
  },
  {
    num: "02",
    icon: ShoppingBag,
    title: "Browse Products",
    desc: "Shop normally on Amazon, Flipkart, Meesho, Myntra, Nykaa, or Ajio.",
  },
  {
    num: "03",
    icon: Shield,
    title: "See Trust Score",
    desc: "A live trust badge appears on every seller listing — no extra steps needed.",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="py-20 md:py-28 bg-brand-dark">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.p
          className="text-xs font-bold uppercase tracking-widest text-silver-400 mb-3"
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          Simple as 1-2-3
        </motion.p>
        <motion.h2
          className="font-display text-2xl sm:text-3xl md:text-4xl font-bold text-silver-light mb-3 sm:mb-4"
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          Start trusting smarter in minutes
        </motion.h2>
        <motion.p
          className="text-silver-500 text-base sm:text-lg max-w-2xl mx-auto mb-10 sm:mb-14"
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          No account setup needed for the extension. Install, browse, and see trust scores instantly.
        </motion.p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
          {STEPS.map((step, i) => (
            <motion.article
              key={step.num}
              className="group relative rounded-2xl border border-silver-800/30 bg-brand-dark-2 p-6 sm:p-8 shadow-lg shadow-silver/5 hover:-translate-y-2 hover:shadow-silver/10 hover:border-silver-700/50 transition-all duration-300 metallic-shine"
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ delay: i * 0.1 }}
            >
              <span
                className="absolute top-4 right-4 sm:top-6 sm:right-6 font-display text-4xl sm:text-5xl font-bold text-silver-900/30 group-hover:text-silver-800/40 transition-colors"
                aria-hidden
              >
                {step.num}
              </span>
              <motion.div
                className="inline-flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-gradient-to-br from-silver-800/40 to-silver-700/30 text-silver-light mb-5 shadow-lg shadow-silver/20"
                whileHover={{ scale: 1.15, rotate: 5 }}
                transition={{ type: "spring", stiffness: 400 }}
              >
                <motion.div
                  animate={{ rotate: [0, 10, -10, 0] }}
                  transition={{ duration: 2, repeat: Infinity, delay: i * 0.3 }}
                >
                  <step.icon className="w-6 h-6 sm:w-7 sm:h-7 drop-shadow-[0_0_4px_rgba(232,232,232,0.3)]" />
                </motion.div>
              </motion.div>
              <h3 className="font-display font-semibold text-lg sm:text-xl text-silver-light mb-2 drop-shadow-[0_0_8px_rgba(232,232,232,0.2)]">
                {step.title}
              </h3>
              <p className="text-silver-300 text-sm sm:text-base leading-relaxed">
                {step.desc}
              </p>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}

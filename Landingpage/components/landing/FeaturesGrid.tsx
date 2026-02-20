"use client";

import { motion } from "framer-motion";
import {
  Brain,
  BarChart3,
  Eye,
  Scale,
  Sliders,
  Lock,
  type LucideIcon,
} from "lucide-react";

const FEATURES = [
  {
    icon: Brain,
    title: "AI Trust Score",
    desc: "Composite score from 12+ weighted signals for instant seller evaluation.",
  },
  {
    icon: BarChart3,
    title: "Deep Analytics",
    desc: "Drill into return rate, complaint ratio, listing age, and rating consistency.",
  },
  {
    icon: Eye,
    title: "Watchlist",
    desc: "Save sellers you're tracking and get notified of score changes.",
  },
  {
    icon: Scale,
    title: "Side-by-Side Compare",
    desc: "Compare up to 4 sellers on any metric across any platform.",
  },
  {
    icon: Sliders,
    title: "Custom Weights",
    desc: "Prioritize what matters to you — adjust sliders for each trust factor.",
  },
  {
    icon: Lock,
    title: "Privacy First",
    desc: "No personal data collected. Scores computed locally and stored securely.",
  },
];

export function FeaturesGrid() {
  return (
    <section id="features" className="py-20 md:py-28 bg-brand-dark-2">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.p
          className="text-xs font-bold uppercase tracking-widest text-silver-400 mb-3"
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          What you get
        </motion.p>
        <motion.h2
          className="font-display text-2xl sm:text-3xl md:text-4xl font-bold text-silver-light mb-3 sm:mb-4"
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          Every signal that matters, in one score
        </motion.h2>
        <motion.p
          className="text-silver-500 text-base sm:text-lg max-w-2xl mx-auto mb-10 sm:mb-14"
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          Built with data science and real shopping patterns from Indian e-commerce.
        </motion.p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map((f, i) => (
            <FeatureCard key={f.title} feature={f} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}

function FeatureCard({
  feature,
  index,
}: {
  feature: { icon: LucideIcon; title: string; desc: string };
  index: number;
}) {
  const Icon = feature.icon;
  return (
    <motion.article
      className="group rounded-2xl border border-silver-800/40 bg-brand-dark-3 p-5 sm:p-6 shadow-lg shadow-silver/10 hover:border-silver-600/60 hover:shadow-silver/20 hover:-translate-y-2 transition-all duration-300 metallic-shine"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ delay: index * 0.06, type: "spring", stiffness: 100 }}
      whileHover={{ scale: 1.02 }}
    >
      <motion.div
        className="inline-flex items-center justify-center w-10 h-10 sm:w-12 sm:h-12 rounded-xl text-brand-dark mb-4 shadow-lg shadow-silver/30"
        style={{
          background: "linear-gradient(135deg, #c0c0c0 0%, #e8e8e8 100%)",
        }}
        whileHover={{ scale: 1.15, rotate: 5 }}
        transition={{ type: "spring", stiffness: 400 }}
      >
        <motion.div
          animate={{ rotate: [0, 5, -5, 0] }}
          transition={{ duration: 3, repeat: Infinity, delay: index * 0.2 }}
        >
          <Icon className="w-5 h-5 sm:w-6 sm:h-6 drop-shadow-sm" />
        </motion.div>
      </motion.div>
      <h3 className="font-display font-semibold text-base sm:text-lg text-silver-light mb-2 drop-shadow-[0_0_8px_rgba(232,232,232,0.2)]">
        {feature.title}
      </h3>
      <p className="text-silver-300 text-sm sm:text-base leading-relaxed">{feature.desc}</p>
    </motion.article>
  );
}

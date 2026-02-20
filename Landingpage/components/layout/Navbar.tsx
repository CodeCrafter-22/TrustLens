"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, Globe } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Logo } from "@/components/ui/Logo";

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <motion.header
      className="sticky top-0 z-50 w-full bg-brand-dark-2/95 backdrop-blur-xl border-b border-silver-800/40 shadow-2xl"
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 md:h-20">
          <Link href="/" className="flex h-full items-center">
            <Logo size="default" />
          </Link>

          <nav className="hidden md:flex items-center gap-4 lg:gap-6">
            <Link
              href="#how-it-works"
              className="text-sm font-semibold text-silver-300 hover:text-silver-light transition-all relative group px-3 py-2"
            >
              <span className="relative z-10">How it works</span>
              <motion.span
                className="absolute inset-0 bg-silver-800/30 rounded-lg"
                initial={{ scale: 0, opacity: 0 }}
                whileHover={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.2 }}
              />
              <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-silver-light to-silver group-hover:w-full transition-all duration-300" />
            </Link>
            <Link
              href="#features"
              className="text-sm font-semibold text-silver-300 hover:text-silver-light transition-all relative group px-3 py-2"
            >
              <span className="relative z-10">Features</span>
              <motion.span
                className="absolute inset-0 bg-silver-800/30 rounded-lg"
                initial={{ scale: 0, opacity: 0 }}
                whileHover={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.2 }}
              />
              <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-silver-light to-silver group-hover:w-full transition-all duration-300" />
            </Link>
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-silver-800/20 border border-silver-700/30">
              <Globe className="w-4 h-4 text-silver-400" />
              <span className="text-sm font-medium text-silver-300">English</span>
              <motion.span
                animate={{ rotate: [0, 180, 0] }}
                transition={{ duration: 0.3 }}
                className="text-silver-400"
              >
                ▼
              </motion.span>
            </div>
            <Link
              href="#cta"
              className="text-sm font-semibold rounded-full px-6 py-2.5 bg-gradient-to-r from-silver to-silver-light text-brand-dark hover:from-silver-light hover:to-silver transition-all hover:scale-105 active:scale-95 shadow-lg shadow-silver/30 hover:shadow-xl hover:shadow-silver/40"
            >
              Get Started
            </Link>
          </nav>

          <motion.button
            type="button"
            aria-label="Toggle menu"
            className="md:hidden p-2 rounded-lg text-silver-300 hover:text-silver-light hover:bg-silver-800/30 transition-all"
            onClick={() => setOpen((o) => !o)}
            whileTap={{ scale: 0.95 }}
          >
            <AnimatePresence mode="wait">
              {open ? (
                <motion.div
                  key="close"
                  initial={{ rotate: -90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: 90, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <X className="w-6 h-6" />
                </motion.div>
              ) : (
                <motion.div
                  key="menu"
                  initial={{ rotate: 90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: -90, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <Menu className="w-6 h-6" />
                </motion.div>
              )}
            </AnimatePresence>
          </motion.button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden overflow-hidden bg-brand-dark-3 border-t border-silver-800/40"
          >
            <motion.div
              className="px-4 py-4 flex flex-col gap-2"
              initial={{ y: -20 }}
              animate={{ y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <Link
                href="#how-it-works"
                className="py-3 text-silver-300 hover:text-silver-light font-semibold transition-colors border-b border-silver-800/30"
                onClick={() => setOpen(false)}
              >
                How it works
              </Link>
              <Link
                href="#features"
                className="py-3 text-silver-300 hover:text-silver-light font-semibold transition-colors border-b border-silver-800/30"
                onClick={() => setOpen(false)}
              >
                Features
              </Link>
              <Link
                href="#cta"
                className="mt-2 py-3 text-center font-semibold rounded-full bg-gradient-to-r from-silver to-silver-light text-brand-dark shadow-lg"
                onClick={() => setOpen(false)}
              >
                Get Started
              </Link>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}

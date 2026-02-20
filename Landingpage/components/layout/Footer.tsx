"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Github, Twitter, Linkedin, Instagram, Mail, ArrowRight } from "lucide-react";
import { Logo } from "@/components/ui/Logo";

const footerLinks = {
  Platform: [
    { name: "How it Works", href: "#how-it-works" },
    { name: "Impact Dashboard", href: "#features" },
    { name: "Seller Network", href: "#features" },
    { name: "Platform Partners", href: "#features" },
  ],
  Company: [
    { name: "About Us", href: "#" },
    { name: "Careers", href: "#" },
    { name: "Blog", href: "#" },
    { name: "Contact", href: "#cta" },
  ],
  Connect: [
    { name: "Twitter / X", href: "#", icon: Twitter },
    { name: "LinkedIn", href: "#", icon: Linkedin },
    { name: "Instagram", href: "#", icon: Instagram },
    { name: "contact@trustscore.com", href: "mailto:contact@trustscore.com", icon: Mail },
  ],
};

export function Footer() {
  return (
    <footer className="bg-brand-dark-2 border-t border-silver-800/40 relative overflow-hidden">
      {/* Decorative background elements */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-silver-500 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-silver-400 rounded-full blur-3xl" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
        {/* Main Footer Content */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 md:gap-12 mb-10">
          {/* Brand Column */}
          <motion.div
            className="lg:col-span-2 flex flex-col gap-4"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <Link href="/" className="inline-block">
              <Logo size="large" />
            </Link>
            <p className="text-silver-400 text-sm leading-relaxed max-w-md">
              Intelligence for every purchase. TrustScore analyzes seller reputation, return history, and customer patterns across India&apos;s top e-commerce platforms — so you shop with confidence.
            </p>
            <motion.div
              className="flex items-center gap-2 text-silver-500 hover:text-silver-light transition-colors cursor-pointer group"
              whileHover={{ x: 5 }}
            >
              <span className="text-sm font-medium">Join thousands of shoppers</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </motion.div>
          </motion.div>

          {/* Platform Links */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <h3 className="text-silver-light font-bold text-sm uppercase tracking-wider mb-4">Platform</h3>
            <ul className="space-y-3">
              {footerLinks.Platform.map((link, i) => (
                <motion.li
                  key={link.name}
                  initial={{ opacity: 0, x: -10 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.3, delay: i * 0.05 }}
                >
                  <Link
                    href={link.href}
                    className="text-silver-400 hover:text-silver-light text-sm transition-colors flex items-center gap-2 group"
                  >
                    <span>{link.name}</span>
                    <motion.span
                      className="opacity-0 group-hover:opacity-100"
                      initial={{ x: -5 }}
                      whileHover={{ x: 0 }}
                    >
                      →
                    </motion.span>
                  </Link>
                </motion.li>
              ))}
            </ul>
          </motion.div>

          {/* Company Links */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <h3 className="text-silver-light font-bold text-sm uppercase tracking-wider mb-4">Company</h3>
            <ul className="space-y-3">
              {footerLinks.Company.map((link, i) => (
                <motion.li
                  key={link.name}
                  initial={{ opacity: 0, x: -10 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.3, delay: i * 0.05 }}
                >
                  <Link
                    href={link.href}
                    className="text-silver-400 hover:text-silver-light text-sm transition-colors flex items-center gap-2 group"
                  >
                    <span>{link.name}</span>
                    <motion.span
                      className="opacity-0 group-hover:opacity-100"
                      initial={{ x: -5 }}
                      whileHover={{ x: 0 }}
                    >
                      →
                    </motion.span>
                  </Link>
                </motion.li>
              ))}
            </ul>
          </motion.div>

          {/* Connect Links */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <h3 className="text-silver-light font-bold text-sm uppercase tracking-wider mb-4">Connect</h3>
            <ul className="space-y-3">
              {footerLinks.Connect.map((link, i) => {
                const Icon = link.icon;
                return (
                  <motion.li
                    key={link.name}
                    initial={{ opacity: 0, x: -10 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.3, delay: i * 0.05 }}
                  >
                    <Link
                      href={link.href}
                      className="text-silver-400 hover:text-silver-light text-sm transition-colors flex items-center gap-2 group"
                    >
                      <Icon className="w-4 h-4" />
                      <span>{link.name}</span>
                      <motion.span
                        className="opacity-0 group-hover:opacity-100 ml-auto"
                        initial={{ x: -5 }}
                        whileHover={{ x: 0 }}
                      >
                        →
                      </motion.span>
                    </Link>
                  </motion.li>
                );
              })}
            </ul>
          </motion.div>
        </div>

        {/* Bottom Bar */}
        <motion.div
          className="pt-8 border-t border-silver-800/40 flex flex-col sm:flex-row justify-between items-center gap-4"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.4 }}
        >
          <p className="text-silver-600 text-xs text-center sm:text-left">
            © {new Date().getFullYear()} TrustScore. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <Link
              href="#"
              className="text-silver-600 hover:text-silver-400 text-xs transition-colors"
            >
              Privacy Policy
            </Link>
            <span className="text-silver-700">|</span>
            <Link
              href="#"
              className="text-silver-600 hover:text-silver-400 text-xs transition-colors"
            >
              Terms of Service
            </Link>
          </div>
        </motion.div>
      </div>
    </footer>
  );
}

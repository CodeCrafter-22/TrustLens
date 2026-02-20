"use client";

import { motion } from "framer-motion";
import Image from "next/image";

export function Logo({ size = "default" }: { size?: "small" | "default" | "large" }) {
  const box = {
    small: "h-full max-h-7 w-[120px]",
    default: "h-full max-h-8 w-[150px] md:max-h-9 md:w-[170px]",
    large: "h-full max-h-11 w-[220px]",
  } as const;

  return (
    <motion.div
      className="flex h-full items-center gap-2 group cursor-pointer"
      whileHover={{ scale: 1.05 }}
      transition={{ type: "spring", stiffness: 400, damping: 17 }}
    >
      <span className={`relative block ${box[size]}`}>
        <Image
          src="/trustlens-logo.png"
          alt="TrustLens"
          fill
          priority={size !== "small"}
          sizes={size === "small" ? "120px" : size === "large" ? "220px" : "170px"}
          className="select-none object-contain"
        />
      </span>
    </motion.div>
  );
}

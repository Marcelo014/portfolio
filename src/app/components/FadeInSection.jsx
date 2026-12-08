"use client";

import { motion } from "framer-motion";

// Fades its children up the first time they scroll into view. The `reveal` class
// lets globals.css force everything visible, with no animation, under
// prefers-reduced-motion (that override also covers the server-rendered HTML,
// so there is no hidden-until-hydrated flash and no hydration mismatch).
export default function FadeInSection({ children, className = "" }) {
  return (
    <motion.div
      className={`reveal ${className}`}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      viewport={{ once: true, amount: 0.15 }}
    >
      {children}
    </motion.div>
  );
}

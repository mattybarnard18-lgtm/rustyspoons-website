"use client";
import { motion } from "framer-motion";

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <motion.footer
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="mt-10 border-t border-metallic-gray/60 bg-brand-surface/60"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 text-xs text-brand-accent/80">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <p>RustySpoons © {year}</p>
          <p>Not affiliated with Facepunch Studios</p>
          <div className="flex items-center gap-4">
            <a href="#" className="hover:text-burnt-orange transition-colors">Terms</a>
            <a href="#" className="hover:text-burnt-orange transition-colors">Refunds</a>
          </div>
        </div>
      </div>
    </motion.footer>
  );
}

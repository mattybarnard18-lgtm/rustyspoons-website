"use client";
import { motion } from "framer-motion";

export default function DonationProgress({ title, goal, current }: { title: string; goal: number; current: number }) {
  const pct = Math.min(100, Math.round((current / goal) * 100));
  return (
    <div className="rounded-lg p-5 bg-metallic-gray/60 border border-metallic-gray">
      <div className="flex items-center justify-between mb-2">
        <h3 className="font-semibold">{title}</h3>
        <span className="text-sm text-brand-accent">£{current} / £{goal}</span>
      </div>
      <div className="h-3 bg-brand-surface rounded overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.6 }}
          className="h-full bg-burnt-orange accent-glow"
        />
      </div>
    </div>
  );
}

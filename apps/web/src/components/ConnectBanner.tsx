"use client";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";

export default function ConnectBanner() {
  const api = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
  const [connected, setConnected] = useState<boolean | null>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    fetch(`${api}/auth/session`, { credentials: "include" })
      .then((r) => r.json())
      .then((d) => setConnected(Boolean(d?.connected)))
      .catch(() => setConnected(false));
  }, [api]);

  if (connected === null || connected || dismissed) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      className="mb-6 rounded-lg border border-metallic-gray/60 bg-brand-surface/70 px-4 py-3 text-sm flex items-center justify-between"
    >
      <p className="text-brand-accent">Connect Discord to enable instant delivery after purchase.</p>
      <div className="flex items-center gap-3">
        <a href={`${api}/auth/discord`} className="px-3 py-1.5 rounded-md bg-burnt-orange text-black font-semibold accent-glow text-xs">Login with Discord</a>
        <button onClick={() => setDismissed(true)} className="text-xs text-brand-accent hover:text-white">Dismiss</button>
      </div>
    </motion.div>
  );
}

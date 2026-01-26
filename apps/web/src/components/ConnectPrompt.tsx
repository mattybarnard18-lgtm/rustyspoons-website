"use client";
import { motion } from "framer-motion";

export default function ConnectPrompt({ open, onClose, discordAuthUrl }: { open: boolean; onClose: () => void; discordAuthUrl: string }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="relative z-10 w-full max-w-sm rounded-lg bg-brand-surface/90 border border-metallic-gray p-5">
        <h4 className="text-lg font-semibold mb-2">Connect Discord to continue</h4>
        <p className="text-sm text-brand-accent mb-4">We use Discord to link your purchases to your account securely.</p>
        <div className="flex items-center gap-3">
          <a href={discordAuthUrl} className="px-4 py-2 rounded-md bg-burnt-orange text-black font-semibold accent-glow">Login with Discord</a>
          <button onClick={onClose} className="px-4 py-2 rounded-md bg-metallic-gray/80 text-white">Cancel</button>
        </div>
      </motion.div>
    </div>
  );
}

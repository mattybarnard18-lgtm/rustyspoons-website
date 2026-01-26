"use client";
import { motion } from "framer-motion";
import Link from "next/link";

export default function SuccessPage() {
  const discordInvite = process.env.NEXT_PUBLIC_DISCORD_INVITE || "#";
  return (
    <main className="py-16">
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="max-w-2xl mx-auto text-center">
        <h1 className="text-3xl font-bold mb-3">Thank you for your purchase!</h1>
        <p className="text-brand-accent mb-6">Your purchase is being processed.</p>
        <div className="rounded-lg bg-metallic-gray/60 border border-metallic-gray p-6">
          <p className="mb-2">Discord role and in-game items may take up to a minute to appear.</p>
          <p className="text-sm text-brand-accent">If it takes longer, visit Discord and check your role status.</p>
        </div>
        <div className="mt-6">
          <Link href={discordInvite}>
            <motion.button whileHover={{ scale: 1.03 }} className="px-5 py-2 rounded-md bg-burnt-orange text-black font-semibold accent-glow">
              Go to Discord
            </motion.button>
          </Link>
        </div>
      </motion.div>
    </main>
  );
}

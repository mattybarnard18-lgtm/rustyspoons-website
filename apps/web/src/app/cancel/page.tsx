"use client";
import { motion } from "framer-motion";
import Link from "next/link";

export default function CancelPage() {
  return (
    <main className="py-16">
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="max-w-2xl mx-auto text-center">
        <h1 className="text-3xl font-bold mb-3">Checkout Cancelled</h1>
        <p className="text-brand-accent mb-6">No worries — you can return to the store anytime.</p>
        <Link href="/store">
          <motion.button whileHover={{ scale: 1.03 }} className="px-5 py-2 rounded-md bg-metallic-gray text-white">
            Back to Store
          </motion.button>
        </Link>
      </motion.div>
    </main>
  );
}

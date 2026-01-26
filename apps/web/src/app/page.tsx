"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import StatusCard from "../components/StatusCard";
import DonationProgress from "../components/DonationProgress";

export default function HomePage() {
  return (
    <main className="py-10">
      <section className="text-center mb-12">
        <motion.h1
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="text-4xl sm:text-5xl font-extrabold tracking-tight"
        >
          <span className="text-burnt-orange">Rusty</span>
          <span className="text-white">Spoons</span>
        </motion.h1>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="mt-3 text-brand-accent"
        >
          Luxury, futuristic Rust servers.
        </motion.p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link href={process.env.NEXT_PUBLIC_DISCORD_INVITE || "#"}>
            <motion.button whileHover={{ scale: 1.03 }} className="px-5 py-2 rounded-md bg-burnt-orange text-black font-semibold accent-glow">
              Join Discord
            </motion.button>
          </Link>
          <Link href="/store">
            <motion.button whileHover={{ scale: 1.03 }} className="px-5 py-2 rounded-md bg-metallic-gray text-white">
              Store
            </motion.button>
          </Link>
          <Link href="#play">
            <motion.button whileHover={{ scale: 1.03 }} className="px-5 py-2 rounded-md bg-metallic-gray text-white">
              Play Now
            </motion.button>
          </Link>
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <StatusCard />
        </div>
        <div className="space-y-4">
          <DonationProgress title="Daily Goal" goal={Number(process.env.NEXT_PUBLIC_DAILY_GOAL || 120)} current={72} />
          <DonationProgress title="Monthly Goal" goal={Number(process.env.NEXT_PUBLIC_MONTHLY_GOAL || 2000)} current={650} />
        </div>
      </section>
    </main>
  );
}

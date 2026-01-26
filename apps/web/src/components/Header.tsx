"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";

export default function Header() {
  const discordInvite = process.env.NEXT_PUBLIC_DISCORD_INVITE || "#";
  const api = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    // Minimal session check; includes credentials to read signed cookie
    fetch(`${api}/auth/session`, { credentials: "include" })
      .then((r) => r.json())
      .then((d) => setConnected(Boolean(d?.connected)))
      .catch(() => setConnected(false));
  }, [api]);
  return (
    <motion.header
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      className="sticky top-0 z-40 backdrop-blur bg-brand-surface/70 border-b border-metallic-gray/60"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {/* Logo: place your image at public/logo.png */}
          <img src="/logo.png" alt="RustySpoons" className="h-8 w-auto" />
        </div>
        <nav className="flex items-center gap-4 text-sm">
          <Link href="/" className="hover:text-burnt-orange transition-colors">Home</Link>
          <Link href="/store" className="hover:text-burnt-orange transition-colors">Store</Link>
          <a href={discordInvite} target="_blank" rel="noopener noreferrer" className="hover:text-burnt-orange transition-colors">Discord</a>
          <a href={`${api}/auth/discord`} className="hover:text-burnt-orange transition-colors">Login</a>
          {connected && <span className="text-xs text-brand-accent">Connected to Discord</span>}
        </nav>
      </div>
      {/* Subtle glowing brand accent bar beneath the header */}
      <div
        aria-hidden
        className="h-[3px] w-full bg-gradient-to-r from-[#CC5500] via-[#FF7A1A] to-[#CC5500] opacity-50 shadow-[0_0_12px_rgba(204,85,0,0.25)]"
      />
    </motion.header>
  );
}

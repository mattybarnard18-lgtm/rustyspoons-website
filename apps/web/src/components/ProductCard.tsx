"use client";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { formatPrice } from "../lib/format";
import { createCheckoutSession } from "../lib/api";
import ConnectPrompt from "./ConnectPrompt";

export type Product = {
  id: string;
  name: string;
  type: "KIT" | "VIP" | "ITEM";
  price: number; // smallest unit
  durationDays: number | null;
};

export function ProductCard({ product }: { product: Product }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [connected, setConnected] = useState(false);
  const [promptOpen, setPromptOpen] = useState(false);
  const api = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

  useEffect(() => {
    // Check connection status client-side before attempting purchase
    fetch(`${api}/auth/session`, { credentials: "include" })
      .then((r) => r.json())
      .then((d) => setConnected(Boolean(d?.connected)))
      .catch(() => setConnected(false));
  }, [api]);
  const durationLabel = product.durationDays ? `${product.durationDays}d` : "Permanent";

  const onBuy = async () => {
    if (!connected) {
      // Prompt to connect Discord; do not block browsing
      setPromptOpen(true);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const url = await createCheckoutSession(product.id);
      if (url) {
        window.location.href = url;
      } else {
        setError("Failed to start checkout. Please try again.");
      }
    } catch (e: any) {
      setError("Unexpected error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <motion.div whileHover={{ y: -3 }} className="rounded-lg bg-metallic-gray/60 border border-metallic-gray p-5">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">{product.name}</h3>
          <span className="text-sm text-brand-accent">{product.type}</span>
        </div>
        <div className="mt-2 flex items-center justify-between">
          <span className="text-xl font-bold">£{formatPrice(product.price)}</span>
          <span className="text-sm">{durationLabel}</span>
        </div>
        <motion.button
          whileHover={loading ? undefined : { scale: 1.02 }}
          className={`mt-4 w-full px-4 py-2 rounded-md font-semibold ${loading ? "bg-metallic-gray text-white" : "bg-burnt-orange text-black accent-glow"}`}
          onClick={onBuy}
          disabled={loading}
        >
          {loading ? "Redirecting..." : "Buy Now"}
        </motion.button>
        {error && <p className="mt-2 text-sm text-red-400">{error}</p>}
      </motion.div>
      <ConnectPrompt
        open={promptOpen}
        onClose={() => setPromptOpen(false)}
        discordAuthUrl={`${api}/auth/discord`}
      />
    </>
  );
}

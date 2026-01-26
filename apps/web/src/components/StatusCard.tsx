"use client";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { fetchServerStatus, ServerStatus } from "../lib/api";

export default function StatusCard() {
  const [data, setData] = useState<ServerStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await fetchServerStatus();
        if (!mounted) return;
        if (!res) {
          setError("Unable to fetch status");
          setData({ online: false, playersOnline: 0 });
        } else {
          setData(res);
        }
      } catch {
        if (!mounted) return;
        setError("Unable to fetch status");
        setData({ online: false, playersOnline: 0 });
      } finally {
        if (mounted) setLoading(false);
      }
    };
    load();
    const id = setInterval(load, 30_000); // 30 seconds
    return () => {
      mounted = false;
      clearInterval(id);
    };
  }, []);

  const online = data?.online ?? false;
  const players = data?.playersOnline ?? 0;
  const maxPlayers = data?.maxPlayers;

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="rounded-lg p-5 bg-metallic-gray/60 border border-metallic-gray">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-semibold">Server Status</h3>
        <div className={`text-xs px-2 py-1 rounded ${online ? "bg-green-500/20 text-green-300" : "bg-red-500/20 text-red-300"}`}>
          {online ? "Online" : "Offline"}
        </div>
      </div>
      {loading ? (
        <div className="text-sm text-brand-accent">Loading status…</div>
      ) : error ? (
        <div className="text-sm text-red-300">{error}</div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
          <div className="bg-brand-surface/60 p-3 rounded">
            <div className="text-brand-accent">Players Online</div>
            <div className="text-2xl font-bold">{players}{maxPlayers != null ? `/${maxPlayers}` : ""}</div>
          </div>
          <div className="bg-brand-surface/60 p-3 rounded">
            <div className="text-brand-accent">Status</div>
            <div className="text-2xl font-bold">{online ? "Online" : "Offline"}</div>
          </div>
          <div className="bg-brand-surface/60 p-3 rounded hidden sm:block">
            <div className="text-brand-accent">Refresh</div>
            <div className="text-2xl font-bold">30s</div>
          </div>
        </div>
      )}
    </motion.div>
  );
}

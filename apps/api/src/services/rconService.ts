import { Rcon } from "rcon-client";
import { env } from "../env";

/**
 * RCON service for Rust (GPortal) server.
 * - Auto-reconnect on disconnect
 * - Rate-limited outgoing commands via simple queue
 * - Centralized logging & error handling
 * - No hardcoded commands: entitlement service will pass commands to execute
 */
class RconManager {
  private client: Rcon | null = null;
  private connecting = false;
  private queue: Array<{ cmd: string; resolve: (v: string) => void; reject: (e: any) => void }> = [];
  private processing = false;
  private lastConnectAttempt = 0;
  private reconnectDelayMs = 5000; // basic backoff
  private rateLimitMs = Number(process.env.RCON_RATE_LIMIT_MS || 250); // minimal spacing between commands

  /** Establish an RCON connection if not connected */
  async connect(): Promise<void> {
    if (this.client) return;
    if (this.connecting) return;
    if (!env.RCON_HOST || !env.RCON_PORT || !env.RCON_PASSWORD) {
      console.warn("[RCON] Missing env RCON_HOST/RCON_PORT/RCON_PASSWORD; cannot connect.");
      return;
    }
    this.connecting = true;
    this.lastConnectAttempt = Date.now();
    try {
      const client = await Rcon.connect({
        host: env.RCON_HOST,
        port: Number(env.RCON_PORT),
        password: env.RCON_PASSWORD,
        timeout: 10000,
      });
      this.client = client;
      this.connecting = false;
      console.log("[RCON] Connected.");

      client.on("end", () => {
        console.warn("[RCON] Connection ended.");
        this.client = null;
        this.scheduleReconnect();
      });

      client.on("error", (err) => {
        console.error("[RCON] Error:", err?.message || err);
        this.client = null;
        this.scheduleReconnect();
      });

      // Start processing queue when connected
      this.processQueue();
    } catch (err: any) {
      console.error("[RCON] Connect failed:", err?.message || err);
      this.client = null;
      this.connecting = false;
      this.scheduleReconnect();
    }
  }

  /** Schedule reconnect with simple backoff */
  private scheduleReconnect() {
    const since = Date.now() - this.lastConnectAttempt;
    const delay = Math.max(this.reconnectDelayMs - since, 1000);
    setTimeout(() => this.connect().catch(() => {}), delay);
  }

  /** Enqueue command; resolves with raw response string */
  async executeCommand(cmd: string): Promise<string> {
    return new Promise(async (resolve, reject) => {
      this.queue.push({ cmd, resolve, reject });
      await this.connect();
      this.processQueue();
    });
  }

  /** Rate-limited sequential processor */
  private async processQueue() {
    if (this.processing) return;
    this.processing = true;
    try {
      while (this.queue.length > 0) {
        const item = this.queue.shift()!;
        if (!this.client) {
          // If not connected, try reconnect and re-enqueue at front
          await this.connect();
          this.queue.unshift(item);
          await new Promise((r) => setTimeout(r, this.reconnectDelayMs));
          continue;
        }
        try {
          const res = await this.client.send(item.cmd);
          item.resolve(String(res ?? ""));
        } catch (err) {
          console.error("[RCON] Command error:", err);
          item.reject(err);
        }
        // rate-limit spacing
        await new Promise((r) => setTimeout(r, this.rateLimitMs));
      }
    } finally {
      this.processing = false;
    }
  }
}

const rcon = new RconManager();

/**
 * Fetch basic server status using the Rust `status` command.
 * Parsing is minimal; consumers may parse `raw` as needed.
 */
export async function getServerStatus(): Promise<{ raw: string }> {
  const raw = await rcon.executeCommand("status");
  return { raw };
}

/**
 * Fetch online players using the Rust `players` command.
 * Some servers include player list in `status`; this function focuses on `players`.
 */
export async function getOnlinePlayers(): Promise<{ raw: string }> {
  const raw = await rcon.executeCommand("players");
  return { raw };
}

/**
 * Execute an arbitrary command via RCON.
 * Used by entitlement flows to grant kits/VIP without hardcoding exact commands here.
 */
export async function executeCommand(command: string): Promise<string> {
  return rcon.executeCommand(command);
}

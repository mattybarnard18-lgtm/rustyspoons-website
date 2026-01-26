import { Product } from "../components/ProductCard";

export async function fetchProducts(): Promise<Product[]> {
  const api = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
  try {
    const res = await fetch(`${api}/store/products`, { next: { revalidate: 30 } });
    if (!res.ok) return [];
    const data = await res.json();
    return data as Product[];
  } catch {
    // Gracefully handle offline API during build/prerender
    return [];
  }
}

export async function createCheckoutSession(productId: string): Promise<string | null> {
  const api = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
  const res = await fetch(`${api}/checkout/session`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ productId }),
    credentials: "include",
  });
  if (!res.ok) return null;
  const data = await res.json();
  return (data && data.url) || null;
}

export type ServerStatus = {
  online: boolean;
  playersOnline: number;
  maxPlayers?: number;
};

export async function fetchServerStatus(): Promise<ServerStatus | null> {
  const api = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
  try {
    const res = await fetch(`${api}/server/status`, { next: { revalidate: 20 } });
    if (!res.ok) return null;
    const data = (await res.json()) as ServerStatus;
    return data;
  } catch {
    return null;
  }
}

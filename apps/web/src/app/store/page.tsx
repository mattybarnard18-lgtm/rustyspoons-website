"use client";

import { ProductCard } from "../../components/ProductCard";
import ConnectBanner from "../../components/ConnectBanner";
import { fetchProducts } from "../../lib/api";

export default async function StorePage() {
  const products = await fetchProducts();

  return (
    <main className="py-10">
      <ConnectBanner />
      <h2 className="text-3xl font-bold mb-6">Store</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </main>
  );
}

"use client";
import { ProductCard } from "../store/ProductCard";
import { useDB } from "@/lib/store";

/** "Recién llegados": los 4 primeros productos visibles. */
export function Featured() {
  const db = useDB();
  return (
    <div className="products" id="featured">
      {db.products.filter((p) => p.active).slice(0, 4).map((p) => <ProductCard key={p.id} p={p} />)}
    </div>
  );
}

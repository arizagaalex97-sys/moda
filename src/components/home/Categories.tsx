"use client";
import Link from "next/link";
import { artUri, type ColorKey, type TypeKey } from "@/lib/art";
import { CATS, useDB, type Category } from "@/lib/store";

const DEMO: Record<Category, [TypeKey, ColorKey]> = {
  "Sastrería": ["blazer", "negro"],
  "Esenciales": ["camisa", "crema"],
  "Edición limitada": ["chaqueta", "lima"],
  "Abrigos": ["abrigo", "arena"],
};
const CLS: Record<Category, string> = { "Sastrería": "", "Esenciales": "", "Edición limitada": "lime", "Abrigos": "dark" };

/** Tarjetas "Colecciones" con el conteo de prendas activas por categoría. */
export function Categories() {
  const db = useDB();
  const counts: Record<string, number> = {};
  db.products.filter((p) => p.active).forEach((p) => { counts[p.category] = (counts[p.category] || 0) + 1; });

  return (
    <div className="cat-grid" id="cats">
      {CATS.map((c) => (
        <Link key={c} className={["cat", CLS[c]].filter(Boolean).join(" ")} href={`/productos?cat=${encodeURIComponent(c)}`}>
          <div>
            <h3>{c}</h3>
            <small>{counts[c] || 0} prendas</small>
          </div>
          <img src={artUri(...DEMO[c])} alt="" width={200} height={267} />
        </Link>
      ))}
    </div>
  );
}

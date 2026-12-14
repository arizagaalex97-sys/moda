"use client";
/* Listado con filtros de /productos (migrado de renderShop()/initShop() en js/client.js). */
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Icon } from "../Icon";
import { ProductCard } from "./ProductCard";
import { CATS, useDB } from "@/lib/store";

const ALL = ["Todos", ...CATS] as const;
type Cat = (typeof ALL)[number];

/** La categoría inicial sale de ?cat=…; si cambia la URL, se vuelve a montar con la nueva. */
export function Catalog() {
  return (
    <Suspense fallback={null}>
      <FromUrl />
    </Suspense>
  );
}

function FromUrl() {
  const raw = useSearchParams().get("cat") ?? "";
  const initial = (ALL as readonly string[]).includes(raw) ? (raw as Cat) : "Todos";
  return <CatalogView key={initial} initialCat={initial} />;
}

function CatalogView({ initialCat }: { initialCat: Cat }) {
  const db = useDB();
  const [cat, setCat] = useState<Cat>(initialCat);
  const [q, setQ] = useState("");
  const [sort, setSort] = useState("nuevo");

  let list = db.products.filter((p) => p.active);
  if (cat !== "Todos") list = list.filter((p) => p.category === cat);
  if (q) list = list.filter((p) => (p.name + " " + p.category).toLowerCase().includes(q.toLowerCase()));
  list = [...list].sort((a, b) => (sort === "menor" ? a.price - b.price : sort === "mayor" ? b.price - a.price : b.id - a.id));

  return (
    <section className="section" style={{ paddingTop: "2.5rem" }} aria-label="Listado de productos">
      <div className="toolbar">
        <div className="chips" id="chips" role="group" aria-label="Filtrar por categoría">
          {ALL.map((c) => (
            <button key={c} className="chip" type="button" aria-pressed={c === cat} onClick={() => setCat(c)}>{c}</button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <label className="field-inline">
            <Icon name="search" size={18} />
            <span className="sr-only">Buscar</span>
            <input id="q" type="search" placeholder="Buscar prenda…" value={q} onChange={(e) => setQ(e.target.value)} />
          </label>
          <label className="field-inline">
            <span className="text-xs font-semibold uppercase" style={{ letterSpacing: ".1em", color: "var(--muted)" }}>Orden</span>
            <select id="sort" value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="nuevo">Novedades</option>
              <option value="menor">Precio: menor a mayor</option>
              <option value="mayor">Precio: mayor a menor</option>
            </select>
          </label>
        </div>
      </div>
      <p className="text-sm" id="result-count" style={{ color: "var(--muted)", marginBottom: "1.5rem" }} aria-live="polite">
        {list.length} {list.length === 1 ? "prenda" : "prendas"}
      </p>
      <div className="products" id="grid">
        {list.length ? (
          list.map((p) => <ProductCard key={p.id} p={p} />)
        ) : (
          <div className="empty" style={{ gridColumn: "1/-1" }}>
            <Icon name="search" size={36} />
            <p>No encontramos prendas con esos filtros.</p>
          </div>
        )}
      </div>
    </section>
  );
}

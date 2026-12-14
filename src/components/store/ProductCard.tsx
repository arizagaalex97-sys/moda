"use client";
import { Icon } from "../Icon";
import { useToast } from "../ToastProvider";
import { useShell } from "./StoreShell";
import { money } from "@/lib/format";
import { Store, productImage, useDB, type Product } from "@/lib/store";

/** Tarjeta de producto (migrado de card() en js/client.js). */
export function ProductCard({ p }: { p: Product }) {
  const db = useDB();
  const toast = useToast();
  const { openCart } = useShell();
  const fav = db.favs.includes(p.id);
  const out = p.stock <= 0;

  return (
    <article className="pcard">
      <div className="media">
        <img src={productImage(p)} alt={`${p.name}, ${p.category}`} loading="lazy" width={300} height={400} />
        {out ? <span className="badge">AGOTADO</span> : p.badge ? <span className="badge">{p.badge}</span> : null}
        <button className="fav" type="button" aria-pressed={fav} aria-label={`Favorito: ${p.name}`} onClick={() => Store.toggleFav(p.id)}>
          <Icon name="heart" size={18} />
        </button>
        <button
          className="add"
          type="button"
          disabled={out}
          onClick={() => { Store.addToCart(p.id); openCart(); toast("Añadido a la bolsa"); }}
        >
          {out ? "Agotado" : "Añadir a la bolsa"}
        </button>
      </div>
      <div className="info">
        <div>
          <h3>{p.name}</h3>
          <p className="cat-name">{p.category}</p>
          {p.stock > 0 && p.stock <= 5 ? <p className="stock-low">Quedan {p.stock}</p> : null}
        </div>
        <p className="price">{money(p.price)}</p>
      </div>
    </article>
  );
}

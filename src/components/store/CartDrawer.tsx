"use client";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Icon } from "../Icon";
import { useShell } from "./StoreShell";
import { useSession } from "@/lib/auth";
import { money } from "@/lib/format";
import { downloadReceipt } from "@/lib/pdf";
import { Store, cartTotal, findProduct, productImage, useDB, type Order } from "@/lib/store";

/** Bolsa lateral: lista, cantidades y checkout (migrado de renderCart() en js/client.js). */
export function CartDrawer() {
  const { cartOpen, cartKey, closeCart } = useShell();
  return (
    <aside className={"drawer" + (cartOpen ? " open" : "")} id="drawer" aria-label="Tu bolsa" aria-hidden={!cartOpen} inert={!cartOpen}>
      <header>
        <h2 className="display">Tu bolsa</h2>
        <button className="icon-btn" id="close-cart" type="button" aria-label="Cerrar bolsa" onClick={closeCart}><Icon name="close" /></button>
      </header>
      {/* key: cada apertura reinicia el panel (vuelve a la lista y borra el recibo anterior) */}
      <CartPanel key={cartKey} />
    </aside>
  );
}

const EMAIL_RE = /^\S+@\S+\.\S+$/;

function CartPanel() {
  const db = useDB();
  const session = useSession();
  const { closeCart } = useShell();
  const [checkout, setCheckout] = useState(false);
  const [receipt, setReceipt] = useState<Order | null>(null);
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});

  const client = session && session.role === "client" ? session : null;

  /* pedido confirmado */
  if (receipt) {
    return (
      <>
        <div className="body" id="cart-body">
          <div className="empty">
            <span className="success-ic"><Icon name="check" size={38} /></span>
            <h3 className="display" style={{ fontSize: "2.2rem" }}>¡Gracias, {receipt.customer.split(" ")[0]}!</h3>
            <p>
              Tu pedido <b>{receipt.id}</b> por {money(receipt.total)} fue registrado.<br />
              Ya aparece en el panel de administración.
            </p>
            <button className="btn btn-primary" type="button" onClick={() => downloadReceipt(receipt)}>
              <Icon name="receipt" size={16} /> Descargar comprobante PDF
            </button>
          </div>
        </div>
        <footer id="cart-foot" />
      </>
    );
  }

  /* bolsa vacía */
  if (!db.cart.length) {
    return (
      <>
        <div className="body" id="cart-body">
          <div className="empty">
            <Icon name="bag" size={38} />
            <p>Tu bolsa todavía está vacía.</p>
            <Link className="btn btn-dark btn-sm" href="/productos" onClick={closeCart}>Ver productos</Link>
          </div>
        </div>
        <footer id="cart-foot" />
      </>
    );
  }

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const name = String(fd.get("name") || "").trim();
    const email = String(fd.get("email") || "").trim();
    const next = {
      name: name.length < 3 ? "Ingresa tu nombre completo." : "",
      email: EMAIL_RE.test(email) ? "" : "Ingresa un correo válido.",
    };
    setErrors(next);
    if (next.name || next.email) return;
    const order = Store.checkout(name, email);
    setCheckout(false);
    setErrors({});
    if (order) setReceipt(order);
  }

  return (
    <>
      <div className="body" id="cart-body">
        {db.cart.map((c) => {
          const p = findProduct(db, c.id);
          if (!p) return null;
          return (
            <div className="line-item" key={c.id}>
              <img src={productImage(p)} alt={p.name} />
              <div className="flex flex-col flex-1">
                <p className="font-semibold text-sm">{p.name}</p>
                <p className="text-xs" style={{ color: "var(--muted)" }}>Talla M · {p.category}</p>
                <div className="flex items-center justify-between" style={{ marginTop: "auto" }}>
                  <div className="qty">
                    <button type="button" aria-label="Quitar uno" onClick={() => Store.setQty(p.id, Math.min(p.stock, c.qty - 1))}>
                      <Icon name="minus" size={14} />
                    </button>
                    <span>{c.qty}</span>
                    <button type="button" aria-label="Añadir uno" onClick={() => Store.setQty(p.id, Math.min(p.stock, c.qty + 1))}>
                      <Icon name="plus" size={14} />
                    </button>
                  </div>
                  <span className="font-semibold text-sm">{money(p.price * c.qty)}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <footer id="cart-foot">
        {!checkout ? (
          <>
            <div className="total"><span>Total</span><span>{money(cartTotal(db))}</span></div>
            <button className="btn btn-primary" type="button" id="go-checkout" onClick={() => setCheckout(true)}>
              Finalizar compra <Icon name="arrow" size={16} />
            </button>
          </>
        ) : (
          <form id="checkout-form" className="grid gap-3" noValidate onSubmit={submit}>
            <div className="field">
              <label htmlFor="cn">Nombre completo</label>
              <input className="input" id="cn" name="name" required autoComplete="name" autoFocus defaultValue={client?.name ?? ""} aria-invalid={!!errors.name} />
              <span className="err" id="cn-e">{errors.name}</span>
            </div>
            <div className="field">
              <label htmlFor="ce">Correo electrónico</label>
              <input className="input" id="ce" name="email" type="email" required autoComplete="email" defaultValue={client?.email ?? ""} aria-invalid={!!errors.email} />
              <span className="err" id="ce-e">{errors.email}</span>
            </div>
            <div className="total"><span>Total</span><span>{money(cartTotal(db))}</span></div>
            <button className="btn btn-primary" type="submit">Confirmar pedido</button>
          </form>
        )}
      </footer>
    </>
  );
}


"use client";
/* Estructura común de la tienda (migrado de shell() en js/client.js):
   cabecera, pie, bolsa lateral y menú móvil, con su estado abierto/cerrado. */
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { CartDrawer } from "./CartDrawer";
import { MobileMenu } from "./MobileMenu";

interface ShellState {
  cartOpen: boolean;
  menuOpen: boolean;
  /** Cambia en cada apertura de la bolsa: reinicia su estado interno (checkout/recibo). */
  cartKey: number;
  openCart(): void;
  closeCart(): void;
  openMenu(): void;
  closeMenu(): void;
  closeAll(): void;
}
const Ctx = createContext<ShellState | null>(null);
export function useShell(): ShellState {
  const v = useContext(Ctx);
  if (!v) throw new Error("useShell debe usarse dentro de <StoreShell>");
  return v;
}

export function StoreShell({ children }: { children: ReactNode }) {
  const [cartOpen, setCartOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [cartKey, setCartKey] = useState(0);

  const openCart = useCallback(() => { setCartKey((k) => k + 1); setCartOpen(true); }, []);
  const closeCart = useCallback(() => setCartOpen(false), []);
  const openMenu = useCallback(() => setMenuOpen(true), []);
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const closeAll = useCallback(() => { setCartOpen(false); setMenuOpen(false); }, []);

  const overlay = cartOpen || menuOpen;

  /* bloquea el scroll mientras hay un panel abierto */
  useEffect(() => {
    document.body.style.overflow = overlay ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [overlay]);

  /* Esc cierra los paneles */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") closeAll(); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [closeAll]);

  const value = useMemo(
    () => ({ cartOpen, menuOpen, cartKey, openCart, closeCart, openMenu, closeMenu, closeAll }),
    [cartOpen, menuOpen, cartKey, openCart, closeCart, openMenu, closeMenu, closeAll],
  );

  return (
    <Ctx.Provider value={value}>
      <a className="skip" href="#main">Saltar al contenido</a>
      <Header />
      {children}
      <Footer />
      <div className={"overlay" + (overlay ? " open" : "")} id="overlay" onClick={closeAll} />
      <CartDrawer />
      <MobileMenu />
    </Ctx.Provider>
  );
}

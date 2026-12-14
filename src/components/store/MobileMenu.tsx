"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { CSSProperties } from "react";
import { Icon } from "../Icon";
import { LogoMark } from "../Logo";
import { useShell } from "./StoreShell";
import { Auth, useSession } from "@/lib/auth";

const small: CSSProperties = {
  fontFamily: "var(--font-sans)", fontSize: ".8rem", letterSpacing: ".14em", textTransform: "uppercase", fontWeight: 700,
};

export function MobileMenu() {
  const { menuOpen, closeMenu } = useShell();
  const router = useRouter();
  const session = useSession();
  const client = session && session.role === "client" ? session : null;

  return (
    <div id="mobile-menu" className={"drawer" + (menuOpen ? " open" : "")} aria-hidden={!menuOpen} inert={!menuOpen}>
      <header>
        <span className="logo"><LogoMark /></span>
        <button className="icon-btn" id="close-menu" type="button" aria-label="Cerrar menú" onClick={closeMenu}><Icon name="close" /></button>
      </header>
      <nav
        className="body"
        aria-label="Móvil"
        style={{ fontFamily: "var(--font-display)", fontSize: "2.8rem", letterSpacing: "-.04em", lineHeight: 1.1 }}
      >
        <Link href="/" onClick={closeMenu}>Inicio</Link>
        <Link href="/productos" onClick={closeMenu}>Productos</Link>
        <Link href="/#manifiesto" onClick={closeMenu}>Nosotros</Link>
        <Link href="/#calificar" onClick={closeMenu}>Califícanos</Link>
        <Link href="/#newsletter" onClick={closeMenu}>Contacto</Link>
        {client ? (
          <a
            href="#"
            style={small}
            onClick={(e) => { e.preventDefault(); Auth.logout(); closeMenu(); router.push("/"); }}
          >
            Cerrar sesión ({client.name.split(" ")[0]})
          </a>
        ) : (
          <Link href="/login-cliente" style={small} onClick={closeMenu}>Ingresar →</Link>
        )}
        <Link href="/admin" style={small} onClick={closeMenu}>Panel administrador →</Link>
      </nav>
    </div>
  );
}

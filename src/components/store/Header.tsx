"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Icon } from "../Icon";
import { LogoMark } from "../Logo";
import { ThemeToggle } from "../ThemeToggle";
import { useShell } from "./StoreShell";
import { Auth, useSession } from "@/lib/auth";
import { cartCount, useDB } from "@/lib/store";

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const session = useSession();
  const db = useDB();
  const { openCart, openMenu } = useShell();
  const n = cartCount(db);
  const client = session && session.role === "client" ? session : null;

  return (
    <>
      <div className="announce">Envío gratis en pedidos superiores a Bs 700</div>
      <header className="site-header">
        <div className="bar">
          <Link className="logo" href="/" aria-label="MODA BIOLET, inicio"><LogoMark /></Link>
          <nav className="nav" aria-label="Principal">
            <Link href="/" aria-current={pathname === "/" ? "page" : undefined}>Inicio</Link>
            <Link href="/productos" aria-current={pathname === "/productos" ? "page" : undefined}>Productos</Link>
            <Link href="/#manifiesto">Nosotros</Link>
            <Link href="/#calificar">Califícanos</Link>
            <Link href="/#newsletter">Contacto</Link>
          </nav>
          <div className="flex items-center gap-1">
            <Link className="icon-btn" href="/productos" aria-label="Buscar productos"><Icon name="search" /></Link>
            <ThemeToggle />
            <Link className="icon-btn hidden md:grid" href="/admin" aria-label="Panel de administración" title="Panel de administración">
              <Icon name="dashboard" />
            </Link>
            {client ? (
              <>
                <span className="user-chip hidden md:inline-flex" title={client.email}>
                  <Icon name="user" size={18} />
                  <b>{client.name.split(" ")[0]}</b>
                </span>
                <button
                  className="icon-btn hidden md:grid"
                  type="button"
                  aria-label="Cerrar sesión"
                  title="Cerrar sesión"
                  onClick={() => { Auth.logout(); router.push("/"); }}
                >
                  <Icon name="logout" />
                </button>
              </>
            ) : (
              <Link className="icon-btn" href="/login-cliente" aria-label="Ingresar" title="Ingresar"><Icon name="user" /></Link>
            )}
            <button className="icon-btn" id="open-cart" type="button" aria-label="Abrir bolsa" onClick={openCart}>
              <Icon name="bag" />
              <span className="count" id="cart-count" hidden={n === 0}>{n}</span>
            </button>
            <button className="icon-btn lg:hidden" id="open-menu" type="button" aria-label="Abrir menú" onClick={openMenu}>
              <Icon name="menu" size={22} />
            </button>
          </div>
        </div>
      </header>
    </>
  );
}

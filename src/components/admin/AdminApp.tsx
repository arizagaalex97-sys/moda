"use client";
/* Panel de administración (migrado de admin.html + route() en js/admin.js).
   La vista activa sale del hash de la URL: #dashboard | #productos | #pedidos. */
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "../Icon";
import { LogoMark } from "../Logo";
import { ThemeToggle } from "../ThemeToggle";
import { useToast } from "../ToastProvider";
import { Dashboard } from "./Dashboard";
import { OrdersView } from "./OrdersView";
import { ProductsView } from "./ProductsView";
import { Auth, useSession } from "@/lib/auth";
import { Store } from "@/lib/store";
import { useHash } from "@/lib/useHash";

const TITLES = { dashboard: "Dashboard", productos: "Productos", pedidos: "Pedidos" } as const;
type View = keyof typeof TITLES;

export function AdminApp() {
  const router = useRouter();
  const session = useSession();
  const isAdmin = session?.role === "admin";

  /* Protege el panel: solo el administrador entra (Auth.guardAdmin del original). */
  useEffect(() => {
    if (session !== undefined && !isAdmin) router.replace("/login-admin");
  }, [session, isAdmin, router]);

  if (!isAdmin) return null; // cargando o redirigiendo
  return <Panel />;
}

function Panel() {
  const router = useRouter();
  const toast = useToast();
  const hash = useHash().slice(1);
  const view: View = hash in TITLES ? (hash as View) : "dashboard";
  const [sideOpen, setSideOpen] = useState(false);
  const closeSide = () => setSideOpen(false);

  const today = new Date().toLocaleDateString("es-BO", { weekday: "long", day: "numeric", month: "long" });

  function logout() {
    Auth.logout();
    router.push("/login-admin");
  }

  return (
    <>
      <a className="skip" href="#main">Saltar al contenido</a>
      <div className="admin">
        {/* Barra lateral: Flexbox en columna */}
        <aside className={"side" + (sideOpen ? " open" : "")} id="side" aria-label="Navegación del panel">
          <div className="logo">
            <Link href="/" aria-label="Ir a la tienda"><LogoMark /></Link>
            <span className="tag">ADMIN</span>
          </div>
          <div>
            <p className="nav-title">Gestión</p>
            <nav id="admin-nav">
              <a href="#dashboard" aria-current={view === "dashboard" ? "page" : undefined} onClick={closeSide}><Icon name="dashboard" />Dashboard</a>
              <a href="#productos" aria-current={view === "productos" ? "page" : undefined} onClick={closeSide}><Icon name="box" />Productos</a>
              <a href="#pedidos" aria-current={view === "pedidos" ? "page" : undefined} onClick={closeSide}><Icon name="receipt" />Pedidos</a>
            </nav>
          </div>
          <div>
            <p className="nav-title">Atajos</p>
            <nav><Link href="/"><Icon name="store" />Ver tienda</Link></nav>
          </div>
          <div className="me">
            <span className="avatar">AA</span>
            <div style={{ minWidth: 0 }}>
              <p className="text-sm font-semibold truncate">Administrador</p>
              <p className="text-xs truncate" style={{ color: "var(--muted)" }}>aarizaga975@gmail.com</p>
            </div>
          </div>
        </aside>
        <div className={"scrim" + (sideOpen ? " open" : "")} id="scrim" onClick={closeSide} />

        <div>
          <header className="topbar">
            <div className="flex items-center gap-2">
              <button className="icon-btn lg:hidden" id="open-side" type="button" aria-label="Abrir menú" style={{ display: "grid" }} onClick={() => setSideOpen(true)}>
                <Icon name="menu" size={22} />
              </button>
              <h1 className="display" id="view-title">{TITLES[view]}</h1>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs hidden md:block" style={{ color: "var(--muted)" }} id="today">{today}</span>
              <ThemeToggle />
              <button
                className="btn btn-ghost btn-sm hidden md:inline-flex"
                id="reset"
                type="button"
                onClick={() => { Store.reset(); toast("Datos de demostración restablecidos"); }}
              >
                Restablecer datos
              </button>
              <button className="btn btn-ghost btn-sm" type="button" onClick={logout}>Cerrar sesión</button>
            </div>
          </header>

          <main className="main" id="main">
            {view === "dashboard" && <Dashboard />}
            {view === "productos" && <ProductsView />}
            {view === "pedidos" && <OrdersView />}
          </main>
        </div>
      </div>
    </>
  );
}

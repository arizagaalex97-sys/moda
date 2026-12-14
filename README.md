# MODA BIOLET (Next.js)

Tienda + panel de administración migrados desde el sitio HTML/CSS/JS original a **Next.js (App Router) + React + TypeScript**.

```bash
npm install
npm run dev     # http://localhost:3000
```

**Acceso demo** — Administrador: `admin` / `1234` en `/login-admin`. Los clientes se registran en `/login-cliente`.
Los datos (productos, pedidos, carrito, sesión) viven en `localStorage`, igual que en el original.

## Rutas

| Antes              | Ahora              |
| ------------------ | ------------------ |
| `index.html`       | `/`                |
| `productos.html`   | `/productos` (`?cat=Sastrería`) |
| `login-cliente.html` | `/login-cliente` (`?next=/productos`, `#registro`) |
| `login-admin.html` | `/login-admin`     |
| `admin.html`       | `/admin` (`#dashboard`, `#productos`, `#pedidos`) |

## Dónde quedó cada cosa

| Original | Ahora |
| --- | --- |
| `css/base.css`, `utilities.css`, `grid-lite.css`, `admin.css` | `src/styles/` (sin cambios, salvo que las fuentes usan `next/font`) |
| `js/store.js` | `src/lib/store.ts` (hook `useDB`) |
| `js/auth.js`, `js/login.js` | `src/lib/auth.ts`, `src/components/auth/` |
| `js/ui.js` (tema, toasts) | `src/lib/theme.ts`, `ThemeToggle`, `ToastProvider` |
| `js/icons.js`, `js/art.js` | `src/components/Icon.tsx`, `src/lib/art.ts` |
| `js/client.js` | `src/components/store/` (Header, Footer, CartDrawer, MobileMenu, ProductCard, Catalog) y `src/components/home/` |
| `js/admin.js` | `src/components/admin/` (Dashboard, charts, ProductsView, OrdersView, AdminApp) |

## Novedades
- Contraseña con botón de ojo (mostrar/ocultar) en todos los formularios; check **Mantener sesión iniciada** (sin marcar, la sesión se cierra al cerrar la pestaña) y check de términos en el registro.
- **PDF**: comprobante del pedido (tras comprar y por fila en Admin → Pedidos) y *Reporte PDF* de los pedidos filtrados. Usa `jspdf` (`src/lib/pdf.ts`).
- Animaciones en `src/styles/motion.css` (se desactivan con "reducir movimiento").

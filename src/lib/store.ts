"use client";
/* Tienda de datos (migrado de js/store.js).
   Persiste en localStorage y expone un hook reactivo basado en useSyncExternalStore,
   de modo que carrito, favoritos, stock y pedidos se actualizan solos en toda la app. */
import { useSyncExternalStore } from "react";
import { artUri, type ColorKey, type TypeKey } from "./art";

const KEY = "nomada.v1";

export const CATS = ["Sastrería", "Esenciales", "Edición limitada", "Abrigos"] as const;
export const STATUS = ["Pendiente", "Enviado", "Entregado", "Cancelado"] as const;
export type Category = (typeof CATS)[number];
export type OrderStatus = (typeof STATUS)[number];

export interface Product {
  id: number;
  name: string;
  category: Category;
  price: number;
  stock: number;
  type: TypeKey;
  color: ColorKey;
  badge: string;
  active: boolean;
  imageUrl?: string;
}
export interface OrderItem { id: number; name: string; qty: number; price: number }
export interface Order {
  id: string;
  customer: string;
  email: string;
  date: string;
  items: OrderItem[];
  total: number;
  status: OrderStatus;
}
export interface CartLine { id: number; qty: number }
export interface DB { products: Product[]; orders: Order[]; cart: CartLine[]; favs: number[] }

const SEED_PRODUCTS: Product[] = [
  { id: 1,  name: "Blazer Estructura",  category: "Sastrería",        price: 890,  stock: 14, type: "blazer",   color: "negro", badge: "NUEVO",            active: true },
  { id: 2,  name: "Chaqueta Nocturna",  category: "Edición limitada", price: 690,  stock: 6,  type: "chaqueta", color: "verde", badge: "EDICIÓN LIMITADA", active: true },
  { id: 3,  name: "Vestido Fluido",     category: "Esenciales",       price: 790,  stock: 3,  type: "vestido",  color: "crema", badge: "ÚLTIMAS UNIDADES", active: true },
  { id: 4,  name: "Camisa Blanca 01",   category: "Esenciales",       price: 320,  stock: 40, type: "camisa",   color: "crema", badge: "",                 active: true },
  { id: 5,  name: "Pantalón Pliegue",   category: "Sastrería",        price: 540,  stock: 22, type: "pantalon", color: "gris",  badge: "",                 active: true },
  { id: 6,  name: "Abrigo Horizonte",   category: "Abrigos",          price: 1290, stock: 8,  type: "abrigo",   color: "arena", badge: "NUEVO",            active: true },
  { id: 7,  name: "Camisa Lima 02",     category: "Edición limitada", price: 360,  stock: 11, type: "camisa",   color: "lima",  badge: "EDICIÓN LIMITADA", active: true },
  { id: 8,  name: "Vestido Arena",      category: "Esenciales",       price: 740,  stock: 17, type: "vestido",  color: "arena", badge: "",                 active: true },
  { id: 9,  name: "Chaqueta Urbana",    category: "Esenciales",       price: 610,  stock: 2,  type: "chaqueta", color: "negro", badge: "ÚLTIMAS UNIDADES", active: true },
  { id: 10, name: "Pantalón Recto",     category: "Esenciales",       price: 480,  stock: 31, type: "pantalon", color: "negro", badge: "",                 active: true },
  { id: 11, name: "Blazer Crudo",       category: "Sastrería",        price: 920,  stock: 9,  type: "blazer",   color: "crema", badge: "",                 active: true },
  { id: 12, name: "Abrigo Medianoche",  category: "Abrigos",          price: 1450, stock: 5,  type: "abrigo",   color: "verde", badge: "NUEVO",            active: true },
];

const NAMES = ["Camila Rojas", "Diego Mamani", "Valeria Quispe", "Andrés Flores", "Lucía Vargas", "Mateo Choque", "Sofía Arce", "Javier Condori", "Daniela Paz", "Rodrigo Salas", "Paola Guzmán", "Fernando Ríos", "Alejandra Cruz", "Gabriel Torrez"];

function rng(seed: number) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

function seedOrders(products: Product[]): Order[] {
  const r = rng(20261103);
  const now = new Date();
  now.setHours(12, 0, 0, 0);
  const t0 = now.getTime();
  const orders: Order[] = [];
  let n = 1000;
  for (let d = 59; d >= 0; d--) {
    const count = Math.floor(r() * 3.2) + (d < 30 ? 1 : 0) + (new Date(t0 - d * 864e5).getDay() % 6 === 0 ? 1 : 0);
    for (let k = 0; k < count; k++) {
      const items: OrderItem[] = [];
      const lines = 1 + Math.floor(r() * 2.4);
      for (let i = 0; i < lines; i++) {
        const p = products[Math.floor(Math.pow(r(), 1.3) * products.length)];
        items.push({ id: p.id, name: p.name, qty: 1 + Math.floor(r() * 1.8), price: p.price });
      }
      const total = items.reduce((a, i) => a + i.qty * i.price, 0);
      const date = new Date(t0 - d * 864e5 + Math.floor(r() * 8) * 36e5);
      const rs = r();
      const status: OrderStatus =
        d > 12 ? (rs < 0.07 ? "Cancelado" : "Entregado")
        : d > 4 ? (rs < 0.1 ? "Cancelado" : rs < 0.55 ? "Entregado" : "Enviado")
        : rs < 0.5 ? "Pendiente" : rs < 0.9 ? "Enviado" : "Cancelado";
      const customer = NAMES[Math.floor(r() * NAMES.length)];
      orders.push({ id: "NM-" + n++, customer, email: customer.split(" ")[0].toLowerCase() + "@correo.com", date: date.toISOString(), items, total, status });
    }
  }
  return orders;
}

/* ---------- estado + suscripción ---------- */
/** Lo que ve el servidor (SSR): catálogo base, sin pedidos ni carrito. */
const SERVER_DB: DB = { products: SEED_PRODUCTS, orders: [], cart: [], favs: [] };

let mem: DB | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

function persist(db: DB) {
  try { localStorage.setItem(KEY, JSON.stringify(db)); } catch { /* modo privado / cuota */ }
}
function load(): DB {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || "null");
    if (raw && raw.products) return raw as DB;
  } catch { /* JSON dañado: se regenera */ }
  const db: DB = { products: SEED_PRODUCTS, orders: seedOrders(SEED_PRODUCTS), cart: [], favs: [] };
  persist(db);
  return db;
}
const getDb = (): DB => (mem = mem || load());
function commit(db: DB) { mem = db; persist(db); emit(); }

function onStorage(e: StorageEvent) {
  if (e.key === KEY || e.key === null) { mem = null; emit(); }
}
function subscribe(cb: () => void) {
  if (listeners.size === 0) window.addEventListener("storage", onStorage);
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
    if (listeners.size === 0) window.removeEventListener("storage", onStorage);
  };
}

/** Hook reactivo: devuelve toda la base de datos y re-renderiza cuando cambia. */
export function useDB(): DB {
  return useSyncExternalStore(subscribe, getDb, () => SERVER_DB);
}

/* ---------- selectores puros (reciben el snapshot) ---------- */
export const findProduct = (db: DB, id: number | string) => db.products.find((p) => p.id === +id);
/** Imagen del producto: URL propia o ilustración generada. */
export const productImage = (p: Product) => p.imageUrl || artUri(p.type, p.color);
export const cartCount = (db: DB) => db.cart.reduce((a, c) => a + c.qty, 0);
export const cartTotal = (db: DB) => db.cart.reduce((a, c) => a + c.qty * (findProduct(db, c.id)?.price || 0), 0);

/* ---------- acciones ---------- */
export const Store = {
  saveProduct(p: Omit<Product, "id"> & { id?: number }): Product {
    const d = getDb();
    let saved: Product;
    let products: Product[];
    if (p.id) {
      saved = p as Product;
      products = d.products.map((x) => (x.id === p.id ? saved : x));
    } else {
      saved = { ...p, id: Math.max(0, ...d.products.map((x) => x.id)) + 1 };
      products = [...d.products, saved];
    }
    commit({ ...d, products });
    return saved;
  },
  deleteProduct(id: number | string) {
    const d = getDb();
    commit({ ...d, products: d.products.filter((p) => p.id !== +id), cart: d.cart.filter((c) => c.id !== +id) });
  },
  setOrderStatus(id: string, status: OrderStatus) {
    const d = getDb();
    commit({ ...d, orders: d.orders.map((o) => (o.id === id ? { ...o, status } : o)) });
  },
  addToCart(id: number | string) {
    const d = getDb();
    const line = d.cart.find((c) => c.id === +id);
    const p = findProduct(d, id);
    let cart: CartLine[];
    if (line) cart = line.qty < (p?.stock ?? 0) ? d.cart.map((c) => (c.id === +id ? { ...c, qty: c.qty + 1 } : c)) : d.cart;
    else cart = [...d.cart, { id: +id, qty: 1 }];
    commit({ ...d, cart });
  },
  setQty(id: number | string, qty: number) {
    const d = getDb();
    if (!d.cart.some((c) => c.id === +id)) return;
    commit({ ...d, cart: qty <= 0 ? d.cart.filter((c) => c.id !== +id) : d.cart.map((c) => (c.id === +id ? { ...c, qty } : c)) });
  },
  checkout(customer: string, email: string): Order | null {
    const d = getDb();
    if (!d.cart.length) return null;
    const items: OrderItem[] = [];
    const products = d.products.map((p) => {
      const line = d.cart.find((c) => c.id === p.id);
      if (!line) return p;
      items.push({ id: p.id, name: p.name, qty: line.qty, price: p.price });
      return { ...p, stock: Math.max(0, p.stock - line.qty) };
    });
    const order: Order = {
      id: "NM-" + (1000 + d.orders.length + 1),
      customer, email, date: new Date().toISOString(), items,
      total: items.reduce((a, i) => a + i.qty * i.price, 0), status: "Pendiente",
    };
    commit({ ...d, products, orders: [...d.orders, order], cart: [] });
    return order;
  },
  toggleFav(id: number | string) {
    const d = getDb();
    commit({ ...d, favs: d.favs.includes(+id) ? d.favs.filter((x) => x !== +id) : [...d.favs, +id] });
  },
  /** Restablece los datos de demostración. */
  reset() {
    try { localStorage.removeItem(KEY); } catch { /* noop */ }
    mem = null;
    emit();
  },
};

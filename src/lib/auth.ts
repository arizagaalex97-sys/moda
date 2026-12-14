"use client";
/* Autenticación demo en el navegador (migrado de js/auth.js):
   administrador fijo + clientes registrados en localStorage. */
import { useMemo, useSyncExternalStore } from "react";

const SK = "biolet.session";
const UK = "biolet.users";
const ADMIN = { user: "admin", pass: "1234" };

export type Session =
  | { role: "admin"; name: string; user: string }
  | { role: "client"; name: string; email: string };
interface User { name: string; email: string; pass: string }

const rd = <T,>(k: string): T | null => {
  try { return JSON.parse(localStorage.getItem(k) || "null"); } catch { return null; }
};
const wr = (k: string, v: unknown) => {
  try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; }
};
const users = () => rd<User[]>(UK) || [];

/* suscripción a cambios de sesión (misma pestaña + otras pestañas) */
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const onStorage = (e: StorageEvent) => { if (e.key === SK || e.key === null) emit(); };
function subscribe(cb: () => void) {
  if (listeners.size === 0) window.addEventListener("storage", onStorage);
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
    if (listeners.size === 0) window.removeEventListener("storage", onStorage);
  };
}
const rawSession = () => {
  try { return sessionStorage.getItem(SK) ?? localStorage.getItem(SK); } catch { return null; }
};
/** Guarda la sesión: persistente (localStorage) si "mantener sesión", si no solo mientras dure la pestaña. */
function saveSession(v: Session, remember: boolean): boolean {
  try {
    sessionStorage.removeItem(SK);
    localStorage.removeItem(SK);
    (remember ? localStorage : sessionStorage).setItem(SK, JSON.stringify(v));
    return true;
  } catch { return false; }
}

/**
 * Sesión actual.
 *  - `undefined` → aún no se sabe (servidor / hidratación)
 *  - `null`      → sin sesión
 *  - Session     → sesión activa
 */
export function useSession(): Session | null | undefined {
  const raw = useSyncExternalStore<string | null | undefined>(subscribe, rawSession, () => undefined);
  return useMemo(() => {
    if (raw === undefined) return undefined;
    if (!raw) return null;
    try { return JSON.parse(raw) as Session; } catch { return null; }
  }, [raw]);
}

export const Auth = {
  loginAdmin(user: string, pass: string, remember = true): boolean {
    if (String(user).trim().toLowerCase() !== ADMIN.user || String(pass) !== ADMIN.pass) return false;
    const ok = saveSession({ role: "admin", name: "Administrador", user: "Admin" }, remember);
    if (ok) emit();
    return ok;
  },
  register(name: string, email: string, pass: string, remember = true): { ok: true } | { error: string } {
    const list = users();
    const mail = email.trim().toLowerCase();
    if (list.some((u) => u.email === mail)) return { error: "Ya existe una cuenta con ese correo." };
    list.push({ name: name.trim(), email: mail, pass });
    if (!wr(UK, list)) return { error: "No se pudo guardar la cuenta en este navegador." };
    saveSession({ role: "client", name: name.trim(), email: mail }, remember);
    emit();
    return { ok: true };
  },
  loginClient(email: string, pass: string, remember = true): boolean {
    const mail = email.trim().toLowerCase();
    const u = users().find((x) => x.email === mail && x.pass === pass);
    if (!u) return false;
    const ok = saveSession({ role: "client", name: u.name, email: u.email }, remember);
    if (ok) emit();
    return ok;
  },
  logout() {
    try { localStorage.removeItem(SK); sessionStorage.removeItem(SK); } catch { /* noop */ }
    emit();
  },
};

/** Destino tras iniciar sesión: solo rutas internas (?next=/productos). */
export function nextPath(): string {
  const n = new URLSearchParams(window.location.search).get("next") || "";
  return /^\/(?!\/)[a-z0-9\-/]*$/i.test(n) ? n : "/";
}

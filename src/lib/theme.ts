"use client";
/* Modo claro/oscuro (migrado de js/ui.js). El atributo data-theme vive en <html>. */
import { useSyncExternalStore } from "react";

export const THEME_KEY = "nomada.theme";

/** Script que se ejecuta antes de pintar para evitar el parpadeo de tema. */
export const themeInitScript = `(function(){try{var t=localStorage.getItem('${THEME_KEY}');if(!t){t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}document.documentElement.setAttribute('data-theme',t)}catch(e){}})();`;

const listeners = new Set<() => void>();
const subscribe = (cb: () => void) => { listeners.add(cb); return () => { listeners.delete(cb); }; };
const getTheme = () => (document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light");

export function useTheme(): "light" | "dark" {
  return useSyncExternalStore(subscribe, getTheme, () => "light");
}

export function toggleTheme() {
  const t = getTheme() === "dark" ? "light" : "dark";
  try { localStorage.setItem(THEME_KEY, t); } catch { /* noop */ }
  document.documentElement.setAttribute("data-theme", t);
  listeners.forEach((l) => l());
  document.dispatchEvent(new CustomEvent("themechange"));
}

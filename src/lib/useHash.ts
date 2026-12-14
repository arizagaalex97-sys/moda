"use client";
import { useSyncExternalStore } from "react";

const subscribe = (cb: () => void) => {
  window.addEventListener("hashchange", cb);
  return () => window.removeEventListener("hashchange", cb);
};

/** Hash actual de la URL (p. ej. "#pedidos"). En el servidor es "". */
export function useHash(): string {
  return useSyncExternalStore(subscribe, () => window.location.hash, () => "");
}

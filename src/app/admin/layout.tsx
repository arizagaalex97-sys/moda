import React from "react";
import Link from "next/link";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "0.5rem 1rem",
          borderBottom: "1px solid rgba(128,128,128,0.25)",
          fontSize: "0.85rem",
        }}
      >
        <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
          <Link href="/admin">Panel Principal</Link>
          <Link href="/admin/bd">Base de Datos (bd.json)</Link>
        </div>
        <Link href="/">Tienda</Link>
      </div>
      {children}
    </>
  );
}

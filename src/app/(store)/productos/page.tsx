import type { Metadata } from "next";
import { Catalog } from "@/components/store/Catalog";

export const metadata: Metadata = {
  title: "Productos — MODA BIOLET",
  description: "Catálogo completo de MODA BIOLET: sastrería, esenciales, abrigos y ediciones limitadas.",
};

export default function ProductosPage() {
  return (
    <main id="main">
      <div className="page-title">
        <p className="eyebrow">Catálogo</p>
        <h1 className="display" style={{ marginTop: ".6rem" }}>Productos</h1>
      </div>
      <Catalog />
    </main>
  );
}

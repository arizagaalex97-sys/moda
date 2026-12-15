import Link from "next/link";
import ProAdminPanel from "@/components/admin/ProAdminPanel";

export default function AdminBdPage() {
  return (
    <main style={{ padding: "1rem 1.25rem" }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "1rem" }}>
        <Link href="/admin">← Volver a Administración</Link>
        <Link href="/">Ir a la Tienda</Link>
      </div>
      <ProAdminPanel />
    </main>
  );
}

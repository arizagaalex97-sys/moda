import "@/styles/admin.css";
import Link from "next/link";
import { AdminApp } from "@/components/admin/AdminApp";

export default function AdminPage() {
  return (
    <>
      <div style={{ padding: "0.5rem 1rem", textAlign: "right", background: "#0d0916" }}>
        <Link href="/admin/bd" style={{ color: "#fff", fontSize: "0.85rem", textDecoration: "underline" }}>
          Ir al Apartado bd.json →
        </Link>
      </div>
      <AdminApp />
    </>
  );
}

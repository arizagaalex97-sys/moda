import type { Metadata } from "next";
import { AdminLoginForm } from "@/components/auth/AdminLoginForm";

export const metadata: Metadata = { title: "Acceso administrador — MODA BIOLET" };

export default function LoginAdminPage() {
  return <AdminLoginForm />;
}

import type { Metadata } from "next";
import { ClientAuthForm } from "@/components/auth/ClientAuthForm";

export const metadata: Metadata = { title: "Acceso clientes — MODA BIOLET" };

export default function LoginClientePage() {
  return <ClientAuthForm />;
}

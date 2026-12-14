import { StoreShell } from "@/components/store/StoreShell";

/* Todo lo que está en este grupo lleva cabecera, pie, bolsa y menú móvil. */
export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return <StoreShell>{children}</StoreShell>;
}

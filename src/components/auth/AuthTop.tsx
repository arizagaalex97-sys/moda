import Link from "next/link";
import { LogoMark } from "../Logo";
import { ThemeToggle } from "../ThemeToggle";

export function AuthTop() {
  return (
    <div className="auth-top">
      <Link className="logo" href="/" aria-label="MODA BIOLET, inicio"><LogoMark /></Link>
      <ThemeToggle />
    </div>
  );
}

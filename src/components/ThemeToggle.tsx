"use client";
import { Icon } from "./Icon";
import { toggleTheme, useTheme } from "@/lib/theme";

/** Botón claro/oscuro (reemplaza [data-theme-toggle] de ui.js). */
export function ThemeToggle() {
  const theme = useTheme();
  const dark = theme === "dark";
  return (
    <button
      className="icon-btn"
      type="button"
      onClick={toggleTheme}
      aria-label={dark ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
      aria-pressed={dark}
      suppressHydrationWarning
    >
      <Icon name={dark ? "sun" : "moon"} />
    </button>
  );
}

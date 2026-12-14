/* Formato de dinero determinista (mismo resultado en servidor y navegador → sin errores de hidratación).
   Equivale a 'es-BO': punto como separador de miles y coma decimal. */
export function money(n: number | string): string {
  const num = Number(n);
  const [int, dec] = Math.abs(num).toString().split(".");
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return "Bs " + (num < 0 ? "-" : "") + grouped + (dec ? "," + dec : "");
}

/** Fecha corta tipo "13 nov" (solo se usa en el panel, que renderiza en el cliente). */
export function fmtDate(iso: string | Date): string {
  return new Date(iso).toLocaleDateString("es-BO", { day: "2-digit", month: "short" });
}

/* Ilustraciones SVG de prendas (migrado de js/art.js). Genera data-URIs sin red. */
export type ColorKey = "negro" | "crema" | "lima" | "arena" | "gris" | "verde";
export type TypeKey = "camisa" | "blazer" | "chaqueta" | "vestido" | "pantalon" | "abrigo";

export const COLORS: Record<ColorKey, { name: string; g: string; s: string; bg: string }> = {
  negro: { name: "Negro", g: "#1b1340", s: "#352a6e", bg: "#ecdff0" },
  crema: { name: "Crema", g: "#f7e6ef", s: "#dcbfd0", bg: "#2a1f52" },
  lima: { name: "Fucsia", g: "#d1359f", s: "#9e1f77", bg: "#1b1340" },
  arena: { name: "Lila", g: "#cfa4d2", s: "#a877ad", bg: "#f6ecf3" },
  gris: { name: "Violeta", g: "#8a7fa8", s: "#6a5f88", bg: "#ece4ee" },
  verde: { name: "Azul", g: "#2d4aa0", s: "#1c3278", bg: "#efe6f1" },
};

export const TYPES: Record<TypeKey, string> = {
  camisa: "Camisa",
  blazer: "Blazer",
  chaqueta: "Chaqueta",
  vestido: "Vestido",
  pantalon: "Pantalón",
  abrigo: "Abrigo",
};

function body(type: string, g: string, s: string): string {
  const st = `stroke="${s}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"`;
  const dot = (x: number, y: number) => `<circle cx="${x}" cy="${y}" r="4" fill="${s}"/>`;
  switch (type) {
    case "camisa":
      return `
        <path d="M100 74 L72 88 L38 156 L66 174 L86 142 L86 346 L214 346 L214 142 L234 174 L262 156 L228 88 L200 74 L176 92 Q150 104 124 92 Z" fill="${g}"/>
        <path d="M124 92 L150 124 L176 92" ${st}/><path d="M150 124 L150 346" ${st}/>
        ${[150, 190, 230, 270, 310].map((y) => dot(158, y)).join("")}
        <path d="M86 142 L86 200 M214 142 L214 200" ${st} opacity=".5"/>`;
    case "blazer":
      return `
        <path d="M98 66 L62 88 L36 214 L64 222 L86 156 L86 356 L214 356 L214 156 L236 222 L264 214 L238 88 L202 66 L150 214 Z" fill="${g}"/>
        <path d="M98 66 L128 150 L116 176 L150 214 L184 176 L172 150 L202 66" ${st}/>
        <path d="M150 214 L150 356" ${st}/><path d="M104 270 H134 M166 270 H196" ${st}/>${dot(142, 236)}${dot(142, 282)}`;
    case "chaqueta":
      return `
        <path d="M98 68 L56 92 L34 236 L64 242 L86 168 L86 334 L214 334 L214 168 L236 242 L266 236 L244 92 L202 68 Q150 108 98 68 Z" fill="${g}"/>
        <path d="M150 104 L150 334" ${st}/><path d="M98 68 Q150 108 202 68" ${st}/>
        <path d="M100 250 H132 M168 250 H200" ${st}/><path d="M86 334 H214" ${st} opacity=".6"/>${dot(150, 128)}`;
    case "vestido":
      return `
        <path d="M124 56 L106 56 L116 116 L98 160 L70 366 L230 366 L202 160 L184 116 L194 56 L176 56 Q150 96 124 56 Z" fill="${g}"/>
        <path d="M108 172 H192" ${st}/><path d="M124 56 Q150 96 176 56" ${st}/>
        <path d="M122 172 L104 366 M150 172 V366 M178 172 L196 366" ${st} opacity=".35"/>`;
    case "pantalon":
      return `
        <path d="M96 64 H204 L224 356 H166 L150 150 L134 356 H76 Z" fill="${g}"/>
        <path d="M96 84 H204" ${st}/><path d="M150 84 V150" ${st}/>
        <path d="M110 100 Q122 124 124 142 M190 100 Q178 124 176 142" ${st} opacity=".7"/>
        <path d="M86 330 H137 M163 330 H214" ${st} opacity=".4"/>`;
    case "abrigo":
      return `
        <path d="M98 58 L56 82 L34 264 L64 270 L86 176 L82 376 L218 376 L214 176 L236 270 L266 264 L244 82 L202 58 L150 200 Z" fill="${g}"/>
        <path d="M98 58 L126 140 L112 170 L150 200 L188 170 L174 140 L202 58" ${st}/>
        <path d="M150 200 V376" ${st}/><path d="M84 230 H216" ${st} opacity=".6"/>${dot(140, 246)}${dot(140, 296)}${dot(140, 346)}`;
    default:
      return "";
  }
}

function svg(type: string, color: string): string {
  const c = COLORS[color as ColorKey] || COLORS.negro;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 400" preserveAspectRatio="xMidYMid slice">
      <rect width="300" height="400" fill="${c.bg}"/>
      <ellipse cx="150" cy="378" rx="82" ry="7" fill="#000" opacity=".12"/>
      <path d="M128 64 L150 46 L172 64" stroke="${c.g === "#f7e6ef" || c.bg === "#2a1f52" ? "#8a7fa8" : "#6a5f88"}" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".0"/>
      ${body(type, c.g, c.s)}</svg>`;
}

/** data-URI de la ilustración de una prenda. */
export function artUri(type: string, color: string): string {
  return "data:image/svg+xml;utf8," + encodeURIComponent(svg(type, color));
}

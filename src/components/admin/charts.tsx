/* Gráficos SVG del dashboard (migrado de lineChart() y donut() en js/admin.js). */
import { fmtDate, money } from "@/lib/format";
import { STATUS, type OrderStatus } from "@/lib/store";

export interface DailyPoint { d: Date; v: number }

export function LineChart({ daily }: { daily: DailyPoint[] }) {
  const W = 640, H = 250, L = 46, R = 10, T = 12, B = 28;
  const max = Math.max(1, ...daily.map((x) => x.v));
  const mag = Math.pow(10, Math.floor(Math.log10(max)));
  const step = mag / (max / mag < 3 ? 2 : 1);
  const top = Math.ceil(max / step) * step;
  const x = (i: number) => L + (i * (W - L - R)) / (daily.length - 1);
  const y = (v: number) => T + (1 - v / top) * (H - T - B);
  const pts = daily.map((p, i) => [x(i), y(p.v)]);
  const path = pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" ");

  const grid = [];
  for (let v = 0; v <= top; v += step) {
    grid.push(
      <g key={v}>
        <line className="grid" x1={L} x2={W - R} y1={y(v)} y2={y(v)} />
        <text x={L - 8} y={y(v) + 4} textAnchor="end">{v >= 1000 ? v / 1000 + "k" : v}</text>
      </g>,
    );
  }

  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Gráfico de líneas con las ventas diarias de los últimos 30 días">
      {grid}
      {daily.map((p, i) =>
        i % 5 === 0 || i === daily.length - 1 ? (
          <text key={i} x={x(i)} y={H - 6} textAnchor="middle">{p.d.getDate()}/{p.d.getMonth() + 1}</text>
        ) : null,
      )}
      <path className="area" d={`${path} L ${x(daily.length - 1)} ${y(0)} L ${L} ${y(0)} Z`} />
      <path className="line" d={path} />
      {daily.map((p, i) => (
        <g key={i}>
          <rect className="hit" x={x(i) - 9} y={T} width={18} height={H - T - B}>
            <title>{`${fmtDate(p.d)}: ${money(p.v)}`}</title>
          </rect>
          <circle className="dotx" cx={x(i)} cy={y(p.v)} r={4.5} pointerEvents="none" />
        </g>
      ))}
    </svg>
  );
}

const COLORS: Record<OrderStatus, string> = {
  Entregado: "var(--ok)", Enviado: "var(--info)", Pendiente: "var(--warn)", Cancelado: "var(--bad)",
};

export function Donut({ byStatus }: { byStatus: Record<OrderStatus, number> }) {
  const total = Object.values(byStatus).reduce((a, b) => a + b, 0) || 1;
  const R = 62, C = 2 * Math.PI * R;
  const lens = STATUS.map((s) => (byStatus[s] / total) * C);
  const segs = STATUS.map((s, i) => {
    const len = lens[i];
    const off = lens.slice(0, i).reduce((a, b) => a + b, 0); // inicio del arco = suma de los anteriores
    return (
      <circle
        key={s} r={R} cx={90} cy={90} fill="none" stroke={COLORS[s]} strokeWidth={22}
        strokeDasharray={`${len.toFixed(2)} ${(C - len).toFixed(2)}`} strokeDashoffset={(-off).toFixed(2)}
        transform="rotate(-90 90 90)"
      >
        <title>{`${s}: ${byStatus[s]}`}</title>
      </circle>
    );
  });

  return (
    <div className="donut-wrap">
      <svg className="donut" viewBox="0 0 180 180" role="img" aria-label="Distribución de pedidos por estado">
        <circle r={R} cx={90} cy={90} fill="none" stroke="var(--surface-2)" strokeWidth={22} />
        {segs}
        <text className="c" x={90} y={94}>{total}</text>
        <text className="s" x={90} y={110}>pedidos</text>
      </svg>
      <div className="legend" style={{ flexDirection: "column", gap: ".55rem" }}>
        {STATUS.map((s) => (
          <span key={s}><i style={{ background: COLORS[s] }} />{s} · <b style={{ color: "var(--ink)" }}>{byStatus[s]}</b></span>
        ))}
      </div>
    </div>
  );
}

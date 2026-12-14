import type { OrderStatus } from "@/lib/store";

const statusClass: Record<OrderStatus, string> = { Pendiente: "warn", Enviado: "info", Entregado: "ok", Cancelado: "bad" };

export function Pill({ status }: { status: OrderStatus }) {
  return <span className={`pill ${statusClass[status] || "mute"}`}>{status}</span>;
}

export function StockBar({ n }: { n: number }) {
  return (
    <div className="stockbar">
      <div className="t"><b style={{ width: `${Math.min(100, n * 2.5)}%` }} /></div>
      <span>{n}</span>
    </div>
  );
}

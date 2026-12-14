"use client";
import { useState } from "react";
import { useToast } from "../ToastProvider";
import { Icon } from "../Icon";
import { fmtDate, money } from "@/lib/format";
import { downloadOrdersReport, downloadReceipt } from "@/lib/pdf";
import { STATUS, Store, useDB, type OrderStatus } from "@/lib/store";

export function OrdersView() {
  const db = useDB();
  const toast = useToast();
  const [filter, setFilter] = useState("Todos");

  const all = [...db.orders]
    .filter((o) => filter === "Todos" || o.status === filter)
    .sort((a, b) => +new Date(b.date) - +new Date(a.date));
  const list = all.slice(0, 40);

  return (
    <section className="view" id="v-pedidos" aria-label="Pedidos">
      <div className="panel">
        <div className="panel-head">
          <div><h2>Pedidos</h2><p className="sub">Cambia el estado de cada pedido; el dashboard se actualiza al instante.</p></div>
          <div className="flex flex-wrap items-center gap-3">
          <button className="btn btn-dark btn-sm" type="button" disabled={!list.length}
            onClick={() => { downloadOrdersReport(all, filter); toast("Reporte PDF generado"); }}>
            <Icon name="receipt" size={15} /> Reporte PDF
          </button>
          <label className="field-inline">
            <span className="text-xs font-semibold uppercase" style={{ color: "var(--muted)", letterSpacing: ".1em" }}>Estado</span>
            <select id="o-filter" value={filter} onChange={(e) => setFilter(e.target.value)}>
              {["Todos", ...STATUS].map((s) => <option key={s}>{s}</option>)}
            </select>
          </label>
          </div>
        </div>
        <div className="table-wrap">
          <table className="t" id="t-orders">
            <thead>
              <tr><th>Pedido</th><th>Cliente</th><th>Artículos</th><th>Fecha</th><th className="num">Total</th><th>Estado</th><th>PDF</th></tr>
            </thead>
            <tbody>
              {list.map((o) => (
                <tr key={o.id}>
                  <td><b>{o.id}</b></td>
                  <td>{o.customer}<br /><small style={{ color: "var(--muted)" }}>{o.email}</small></td>
                  <td>{o.items.reduce((a, i) => a + i.qty, 0)} · {o.items[0]?.name}{o.items.length > 1 ? " +" + (o.items.length - 1) : ""}</td>
                  <td>{fmtDate(o.date)}</td>
                  <td className="num">{money(o.total)}</td>
                  <td>
                    <select
                      className="mini"
                      aria-label={`Estado del pedido ${o.id}`}
                      value={o.status}
                      onChange={(e) => { Store.setOrderStatus(o.id, e.target.value as OrderStatus); toast("Estado actualizado"); }}
                    >
                      {STATUS.map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </td>
                  <td>
                    <button className="icon-btn" type="button" aria-label={`Descargar comprobante ${o.id}`} title="Descargar comprobante PDF"
                      onClick={() => { downloadReceipt(o); toast("Comprobante descargado"); }}>
                      <Icon name="receipt" size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

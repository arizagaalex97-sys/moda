"use client";
import { Icon, type IconName } from "../Icon";
import { Donut, LineChart } from "./charts";
import { Pill, StockBar } from "./shared";
import { fmtDate, money } from "@/lib/format";
import { STATUS, findProduct, productImage, useDB, type DB, type Order, type OrderStatus } from "@/lib/store";

const DAY = 864e5;
const startOfDay = (d: string | number | Date) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };

/** KPIs y series de los últimos 30 días vs. los 30 previos (migrado de metrics() en js/admin.js). */
function metrics(db: DB) {
  const orders = db.orders;
  const today = startOfDay(new Date());
  const inRange = (o: Order, from: number, to: number) => {
    const t = +startOfDay(o.date);
    return t >= +today - from * DAY && t <= +today - to * DAY;
  };
  const cur = orders.filter((o) => inRange(o, 29, 0));
  const prev = orders.filter((o) => inRange(o, 59, 30));
  const sale = (a: Order[]) => a.filter((o) => o.status !== "Cancelado");
  const rev = (a: Order[]) => sale(a).reduce((s, o) => s + o.total, 0);
  const emails = (a: Order[]) => new Set(a.map((o) => o.email));
  const delta = (c: number, p: number) => (p ? ((c - p) / p) * 100 : 0);

  const revC = rev(cur), revP = rev(prev), nC = sale(cur).length, nP = sale(prev).length;
  const ticketC = nC ? revC / nC : 0, ticketP = nP ? revP / nP : 0;
  const newCust = emails(sale(cur)).size, newPrev = emails(sale(prev)).size;

  const daily = Array.from({ length: 30 }, (_, i) => ({ d: new Date(+today - (29 - i) * DAY), v: 0 }));
  sale(cur).forEach((o) => {
    const i = 29 - Math.round((+today - +startOfDay(o.date)) / DAY);
    if (daily[i]) daily[i].v += o.total;
  });

  const byStatus = Object.fromEntries(STATUS.map((s) => [s, 0])) as Record<OrderStatus, number>;
  cur.forEach((o) => byStatus[o.status]++);

  const cat: Record<string, number> = {};
  const units: Record<number, number> = {};
  sale(cur).forEach((o) => o.items.forEach((it) => {
    const p = findProduct(db, it.id);
    const c = p ? p.category : "Otros";
    cat[c] = (cat[c] || 0) + it.qty * it.price;
    units[it.id] = (units[it.id] || 0) + it.qty;
  }));

  return { newPrev, revC, revP, nC, nP, ticketC, ticketP, newCust, daily, byStatus, cat, units, delta };
}

function Kpi({ label, value, d, icon, hl }: { label: string; value: string | number; d: number; icon: IconName; hl?: boolean }) {
  const up = d >= 0;
  return (
    <div className="col-6 col-lg-3">
      <div className={"panel kpi" + (hl ? " hl" : "")}>
        <div className="top"><span>{label}</span><span className="ic"><Icon name={icon} size={20} /></span></div>
        <div className="val">{value}</div>
        <span className={"delta " + (up ? "up" : "down")}>
          <Icon name="trending" size={14} />{up ? "+" : ""}{d.toFixed(1)}% <small>vs. 30 días previos</small>
        </span>
      </div>
    </div>
  );
}

export function Dashboard() {
  const db = useDB();
  const m = metrics(db);

  const totalCat = Object.values(m.cat).reduce((a, b) => a + b, 0) || 1;
  const cats = Object.entries(m.cat).sort((a, b) => b[1] - a[1]);
  const top = Object.entries(m.units)
    .sort((a, b) => b[1] - a[1]).slice(0, 5)
    .map(([id, u]) => [findProduct(db, id), u] as const)
    .filter((x): x is readonly [NonNullable<typeof x[0]>, number] => !!x[0]);
  const recent = [...db.orders].sort((a, b) => +new Date(b.date) - +new Date(a.date)).slice(0, 6);
  const low = db.products.filter((p) => p.stock <= 5).sort((a, b) => a.stock - b.stock).slice(0, 5);

  return (
    <section className="view" id="v-dashboard" aria-label="Dashboard">
      <div className="row g-3" id="kpis">
        <Kpi label="Ingresos" value={money(m.revC)} d={m.delta(m.revC, m.revP)} icon="cash" hl />
        <Kpi label="Pedidos" value={m.nC} d={m.delta(m.nC, m.nP)} icon="receipt" />
        <Kpi label="Ticket promedio" value={money(Math.round(m.ticketC))} d={m.delta(m.ticketC, m.ticketP)} icon="trending" />
        <Kpi label="Clientes activos" value={m.newCust} d={m.delta(m.newCust, m.newPrev)} icon="users" />
      </div>

      <div className="row g-3" style={{ marginTop: ".25rem" }}>
        <div className="col-12 col-lg-8">
          <div className="panel chart">
            <div className="panel-head">
              <div><h2>Ventas diarias</h2><p className="sub">Ingresos de los últimos 30 días (sin pedidos cancelados)</p></div>
              <div className="legend"><span><i style={{ background: "var(--ink)" }} />Ingresos</span></div>
            </div>
            <div id="c-sales"><LineChart daily={m.daily} /></div>
          </div>
        </div>

        <div className="col-12 col-lg-4">
          <div className="panel">
            <div className="panel-head"><div><h2>Estado de pedidos</h2><p className="sub">Últimos 30 días</p></div></div>
            <div id="c-status"><Donut byStatus={m.byStatus} /></div>
          </div>
        </div>

        <div className="col-12 col-lg-5">
          <div className="panel">
            <div className="panel-head"><div><h2>Ventas por categoría</h2><p className="sub">Participación en ingresos</p></div></div>
            <div className="hbar" id="c-cats">
              {cats.length ? cats.map(([c, v]) => (
                <div className="r" key={c}>
                  <div className="l"><span>{c}</span><span>{money(v)} · {Math.round((v / totalCat) * 100)}%</span></div>
                  <div className="t"><b style={{ width: `${(v / totalCat) * 100}%` }} /></div>
                </div>
              )) : <p className="empty">Sin ventas.</p>}
            </div>
          </div>
        </div>

        <div className="col-12 col-lg-7">
          <div className="panel">
            <div className="panel-head"><div><h2>Más vendidos</h2><p className="sub">Top 5 por unidades</p></div></div>
            <div className="table-wrap">
              <table className="t" id="t-top">
                <thead><tr><th>Producto</th><th className="num">Unidades</th><th className="num">Precio</th><th>Stock</th></tr></thead>
                <tbody>
                  {top.map(([p, u]) => (
                    <tr key={p.id}>
                      <td><div className="prod"><img src={productImage(p)} alt="" /><div><b>{p.name}</b><small>{p.category}</small></div></div></td>
                      <td className="num">{u}</td>
                      <td className="num">{money(p.price)}</td>
                      <td><StockBar n={p.stock} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="col-12 col-lg-8">
          <div className="panel">
            <div className="panel-head"><div><h2>Pedidos recientes</h2></div><a className="link-arrow" href="#pedidos">Ver todos</a></div>
            <div className="table-wrap">
              <table className="t" id="t-recent">
                <thead><tr><th>Pedido</th><th>Cliente</th><th>Fecha</th><th className="num">Total</th><th>Estado</th></tr></thead>
                <tbody>
                  {recent.map((o) => (
                    <tr key={o.id}>
                      <td><b>{o.id}</b></td><td>{o.customer}</td><td>{fmtDate(o.date)}</td>
                      <td className="num">{money(o.total)}</td><td><Pill status={o.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="col-12 col-lg-4">
          <div className="panel">
            <div className="panel-head"><div><h2>Stock bajo</h2><p className="sub">Reponer pronto</p></div></div>
            <div className="list-low" id="low">
              {low.length ? low.map((p) => (
                <div className="it" key={p.id}>
                  <img src={productImage(p)} alt="" />
                  <div><b>{p.name}</b><span style={{ color: "var(--muted)" }}>{p.stock === 0 ? "Agotado" : p.stock + " unidades"}</span></div>
                  <span className={"pill " + (p.stock === 0 ? "bad" : "warn")}>{p.stock === 0 ? "Agotado" : "Bajo"}</span>
                </div>
              )) : <p className="empty">Todo el stock está en orden.</p>}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

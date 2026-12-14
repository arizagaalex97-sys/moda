"use client";
/* Generación de PDF en el navegador (jsPDF se carga solo al pulsar "Descargar"). */
import { money } from "./format";
import type { Order } from "./store";

const ACCENT: [number, number, number] = [196, 42, 147];
const INK: [number, number, number] = [27, 19, 64];
const MUTED: [number, number, number] = [94, 85, 120];
const LINE: [number, number, number] = [225, 215, 232];

const fmtLong = (iso: string) =>
  new Date(iso).toLocaleString("es-BO", { day: "2-digit", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" });
const fmtShort = (iso: string) => new Date(iso).toLocaleDateString("es-BO", { day: "2-digit", month: "2-digit", year: "numeric" });

async function newDoc() {
  const { jsPDF } = await import("jspdf");
  return new jsPDF({ unit: "mm", format: "a4" });
}

type Doc = Awaited<ReturnType<typeof newDoc>>;

function header(doc: Doc, title: string, sub: string) {
  doc.setFillColor(...ACCENT);
  doc.rect(0, 0, 210, 34, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.text("MODA BIOLET", 15, 17);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.text("Forma libre  |  Tienda de moda contemporanea", 15, 24);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text(title, 195, 16, { align: "right" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.text(sub, 195, 23, { align: "right" });
}

function footer(doc: Doc) {
  const pages = doc.getNumberOfPages();
  for (let i = 1; i <= pages; i++) {
    doc.setPage(i);
    doc.setDrawColor(...LINE);
    doc.line(15, 281, 195, 281);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(...MUTED);
    doc.text("MODA BIOLET - Documento generado desde el sistema de la tienda", 15, 287);
    doc.text(`Pagina ${i} de ${pages}`, 195, 287, { align: "right" });
  }
}

/** Comprobante de un pedido (cliente o administrador). */
export async function downloadReceipt(o: Order) {
  const doc = await newDoc();
  header(doc, "COMPROBANTE DE PEDIDO", o.id);

  doc.setTextColor(...INK);
  let y = 50;
  const row = (label: string, value: string) => {
    doc.setFont("helvetica", "bold"); doc.setFontSize(8); doc.setTextColor(...MUTED);
    doc.text(label.toUpperCase(), 15, y);
    doc.setFont("helvetica", "normal"); doc.setFontSize(11); doc.setTextColor(...INK);
    doc.text(value, 60, y);
    y += 8;
  };
  row("Pedido", o.id);
  row("Fecha", fmtLong(o.date));
  row("Cliente", o.customer);
  row("Correo", o.email);
  row("Estado", o.status);

  y += 6;
  doc.setFillColor(...INK);
  doc.roundedRect(15, y, 180, 9, 2, 2, "F");
  doc.setTextColor(255, 255, 255); doc.setFont("helvetica", "bold"); doc.setFontSize(8.5);
  doc.text("PRODUCTO", 19, y + 6);
  doc.text("CANT.", 120, y + 6, { align: "right" });
  doc.text("PRECIO", 153, y + 6, { align: "right" });
  doc.text("SUBTOTAL", 191, y + 6, { align: "right" });
  y += 16;

  doc.setFont("helvetica", "normal"); doc.setFontSize(10.5); doc.setTextColor(...INK);
  for (const it of o.items) {
    if (y > 250) { doc.addPage(); y = 25; }
    doc.text(it.name, 19, y);
    doc.text(String(it.qty), 120, y, { align: "right" });
    doc.text(money(it.price), 153, y, { align: "right" });
    doc.text(money(it.qty * it.price), 191, y, { align: "right" });
    doc.setDrawColor(...LINE); doc.line(15, y + 3.5, 195, y + 3.5);
    y += 9;
  }

  y += 4;
  doc.setFillColor(...ACCENT);
  doc.roundedRect(115, y, 80, 14, 3, 3, "F");
  doc.setTextColor(255, 255, 255); doc.setFont("helvetica", "bold"); doc.setFontSize(11);
  doc.text("TOTAL", 120, y + 9);
  doc.setFontSize(14);
  doc.text(money(o.total), 190, y + 9.3, { align: "right" });

  doc.setTextColor(...MUTED); doc.setFont("helvetica", "normal"); doc.setFontSize(9);
  doc.text("Gracias por tu compra. Cambios dentro de los 30 dias, sin preguntas.", 15, y + 28);

  footer(doc);
  doc.save(`Comprobante ${o.id}.pdf`);
}

/** Reporte de varios pedidos (lo que muestra la tabla del panel). */
export async function downloadOrdersReport(orders: Order[], filtro: string) {
  const doc = await newDoc();
  const sorted = [...orders].sort((a, b) => +new Date(b.date) - +new Date(a.date));
  header(doc, "REPORTE DE PEDIDOS", `Filtro: ${filtro}  |  ${new Date().toLocaleDateString("es-BO")}`);

  const cols = { id: 15, cli: 38, fec: 100, est: 128, tot: 195 };
  let y = 44;
  const head = () => {
    doc.setFillColor(...INK);
    doc.roundedRect(15, y, 180, 9, 2, 2, "F");
    doc.setTextColor(255, 255, 255); doc.setFont("helvetica", "bold"); doc.setFontSize(8.5);
    doc.text("PEDIDO", cols.id + 3, y + 6);
    doc.text("CLIENTE", cols.cli, y + 6);
    doc.text("FECHA", cols.fec, y + 6);
    doc.text("ESTADO", cols.est, y + 6);
    doc.text("TOTAL", cols.tot - 3, y + 6, { align: "right" });
    y += 15;
  };
  head();

  doc.setFont("helvetica", "normal"); doc.setFontSize(9.5);
  for (const o of sorted) {
    if (y > 266) { doc.addPage(); y = 20; head(); doc.setFont("helvetica", "normal"); doc.setFontSize(9.5); }
    doc.setTextColor(...INK);
    doc.text(o.id, cols.id + 3, y);
    doc.text(o.customer, cols.cli, y);
    doc.text(fmtShort(o.date), cols.fec, y);
    doc.text(o.status, cols.est, y);
    doc.text(money(o.total), cols.tot - 3, y, { align: "right" });
    doc.setDrawColor(...LINE); doc.line(15, y + 3, 195, y + 3);
    y += 8;
  }

  const vendidos = sorted.filter((o) => o.status !== "Cancelado");
  const suma = vendidos.reduce((a, o) => a + o.total, 0);
  if (y > 250) { doc.addPage(); y = 25; }
  y += 6;
  doc.setFillColor(...ACCENT);
  doc.roundedRect(95, y, 100, 18, 3, 3, "F");
  doc.setTextColor(255, 255, 255); doc.setFont("helvetica", "normal"); doc.setFontSize(9);
  doc.text(`${sorted.length} pedidos  |  ${vendidos.length} sin cancelar`, 100, y + 7);
  doc.setFont("helvetica", "bold"); doc.setFontSize(12);
  doc.text(`Ventas: ${money(suma)}`, 190, y + 13.5, { align: "right" });

  footer(doc);
  doc.save(`Reporte de pedidos ${new Date().toISOString().slice(0, 10)}.pdf`);
}

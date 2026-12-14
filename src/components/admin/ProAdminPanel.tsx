'use client';

import React, { useEffect, useState } from 'react';
import { getFinalPrice, getTotalStock, OrderStatus, StoreDatabase } from '@/lib/store-types';

export default function ProAdminPanel() {
  const [db, setDb] = useState<StoreDatabase | null>(null);
  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [categorySlug, setCategorySlug] = useState('blusas');
  const [price, setPrice] = useState('150');
  const [discountPercent, setDiscountPercent] = useState('0');
  const [stockM, setStockM] = useState('10');

  async function refresh() {
    const res = await fetch('/api/store', { cache: 'no-store' });
    const data = await res.json();
    setDb(data);
  }

  useEffect(() => {
    refresh();
  }, []);

  async function handleStatusChange(orderId: string, status: OrderStatus) {
    await fetch('/api/store', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'update-order-status', orderId, status }),
    });
    await refresh();
  }

  async function handleCreateProduct(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    await fetch('/api/store', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'upsert-product',
        product: {
          id: `prod-${Date.now().toString().slice(-4)}`,
          sku: sku.trim() || `MB-${Date.now().toString().slice(-4)}`,
          name: name.trim(),
          categorySlug,
          price: Number(price) || 100,
          discountPercent: Number(discountPercent) || 0,
          badge: 'Nuevo',
          featured: true,
          image: '/img/logo.png',
          description: 'Prenda agregada desde el panel administrativo Moda Biolet.',
          variants: [
            { size: 'S', color: 'Negro', stock: 5 },
            { size: 'M', color: 'Negro', stock: Number(stockM) || 10 },
            { size: 'L', color: 'Crema', stock: 5 },
          ],
        },
      }),
    });
    setName('');
    setSku('');
    await refresh();
  }

  async function handleDeleteProduct(productId: string) {
    await fetch('/api/store', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'delete-product', productId }),
    });
    await refresh();
  }

  function downloadBackup() {
    if (!db) return;
    const blob = new Blob([JSON.stringify(db, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bd-moda-biolet-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  if (!db) return <p style={{ padding: '2rem' }}>Cargando datos administrativos...</p>;

  const symbol = db.meta.currencySymbol;
  const totalRevenue = db.orders
    .filter((o) => o.status !== 'cancelado')
    .reduce((acc, o) => acc + o.total, 0);

  return (
    <section style={{ maxWidth: '1220px', margin: '0 auto', padding: '2rem 1.25rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
        <div>
          <h2 style={{ margin: 0 }}>Centro de Control Administrativo (bd.json)</h2>
          <small style={{ opacity: 0.7 }}>Última sincronización: {new Date(db.meta.updatedAt).toLocaleString()}</small>
        </div>
        <button
          type="button"
          onClick={downloadBackup}
          style={{ padding: '0.6rem 1rem', borderRadius: '8px', border: '1px solid #111', background: '#111', color: '#fff', cursor: 'pointer' }}
        >
          Descargar Respaldo bd.json
        </button>
      </div>

      {/* KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
        <div style={{ padding: '1rem', borderRadius: '12px', border: '1px solid rgba(128,128,128,0.25)' }}>
          <small>Ingresos Activos</small>
          <h3 style={{ margin: '0.25rem 0 0' }}>{symbol} {totalRevenue.toFixed(2)}</h3>
        </div>
        <div style={{ padding: '1rem', borderRadius: '12px', border: '1px solid rgba(128,128,128,0.25)' }}>
          <small>Pedidos Totales</small>
          <h3 style={{ margin: '0.25rem 0 0' }}>{db.orders.length}</h3>
        </div>
        <div style={{ padding: '1rem', borderRadius: '12px', border: '1px solid rgba(128,128,128,0.25)' }}>
          <small>Prendas en Catálogo</small>
          <h3 style={{ margin: '0.25rem 0 0' }}>{db.products.length}</h3>
        </div>
        <div style={{ padding: '1rem', borderRadius: '12px', border: '1px solid rgba(128,128,128,0.25)' }}>
          <small>Reseñas Publicadas</small>
          <h3 style={{ margin: '0.25rem 0 0' }}>{db.ratings.length}</h3>
        </div>
      </div>

      {/* Gestión de Pedidos */}
      <h3>Pedidos Recientes</h3>
      <div style={{ overflowX: 'auto', marginBottom: '2rem' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
          <thead>
            <tr style={{ borderBottom: '2px solid rgba(128,128,128,0.3)', textAlign: 'left' }}>
              <th style={{ padding: '0.6rem' }}>ID</th>
              <th style={{ padding: '0.6rem' }}>Cliente</th>
              <th style={{ padding: '0.6rem' }}>Entrega / Pago</th>
              <th style={{ padding: '0.6rem' }}>Total</th>
              <th style={{ padding: '0.6rem' }}>Estado</th>
            </tr>
          </thead>
          <tbody>
            {db.orders.map((order) => (
              <tr key={order.id} style={{ borderBottom: '1px solid rgba(128,128,128,0.2)' }}>
                <td style={{ padding: '0.6rem', fontWeight: 600 }}>{order.id}</td>
                <td style={{ padding: '0.6rem' }}>{order.customerName} ({order.customerPhone})</td>
                <td style={{ padding: '0.6rem' }}>{order.deliveryMethod} · {order.paymentMethod}</td>
                <td style={{ padding: '0.6rem', fontWeight: 600 }}>{symbol} {order.total.toFixed(2)}</td>
                <td style={{ padding: '0.6rem' }}>
                  <select
                    value={order.status}
                    onChange={(e) => handleStatusChange(order.id, e.target.value as OrderStatus)}
                    style={{ padding: '0.35rem', borderRadius: '6px' }}
                  >
                    <option value="pendiente">Pendiente</option>
                    <option value="confirmado">Confirmado</option>
                    <option value="enviado">Enviado</option>
                    <option value="entregado">Entregado</option>
                    <option value="cancelado">Cancelado</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Agregar Nuevo Producto */}
      <h3>Agregar Prenda al Catálogo</h3>
      <form
        onSubmit={handleCreateProduct}
        style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '0.75rem', marginBottom: '1.5rem' }}
      >
        <input required placeholder="Nombre de la prenda" value={name} onChange={(e) => setName(e.target.value)} style={{ padding: '0.6rem', borderRadius: '8px', border: '1px solid #ccc' }} />
        <input placeholder="SKU (ej. MB-005)" value={sku} onChange={(e) => setSku(e.target.value)} style={{ padding: '0.6rem', borderRadius: '8px', border: '1px solid #ccc' }} />
        <select value={categorySlug} onChange={(e) => setCategorySlug(e.target.value)} style={{ padding: '0.6rem', borderRadius: '8px', border: '1px solid #ccc' }}>
          {db.categories.map((c) => <option key={c.id} value={c.slug}>{c.name}</option>)}
        </select>
        <input type="number" placeholder="Precio Bs." value={price} onChange={(e) => setPrice(e.target.value)} style={{ padding: '0.6rem', borderRadius: '8px', border: '1px solid #ccc' }} />
        <input type="number" placeholder="% Descuento" value={discountPercent} onChange={(e) => setDiscountPercent(e.target.value)} style={{ padding: '0.6rem', borderRadius: '8px', border: '1px solid #ccc' }} />
        <input type="number" placeholder="Stock inicial" value={stockM} onChange={(e) => setStockM(e.target.value)} style={{ padding: '0.6rem', borderRadius: '8px', border: '1px solid #ccc' }} />
        <button type="submit" style={{ padding: '0.6rem', borderRadius: '8px', border: 'none', background: '#111', color: '#fff', fontWeight: 600 }}>
          Guardar Prenda
        </button>
      </form>

      {/* Inventario Actual */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '0.85rem' }}>
        {db.products.map((p) => (
          <div key={p.id} style={{ padding: '0.85rem', borderRadius: '10px', border: '1px solid rgba(128,128,128,0.25)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <strong>{p.name}</strong>
              <div style={{ fontSize: '0.8rem', opacity: 0.75 }}>
                {symbol} {getFinalPrice(p.price, p.discountPercent).toFixed(2)} · Stock: {getTotalStock(p)}
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleDeleteProduct(p.id)}
              style={{ padding: '0.35rem 0.6rem', borderRadius: '6px', border: '1px solid #dc2626', color: '#dc2626', background: 'transparent', cursor: 'pointer' }}
            >
              Eliminar
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}

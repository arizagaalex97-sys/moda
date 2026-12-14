'use client';

import React, { useEffect, useState } from 'react';
import type { StoreDatabase } from '@/lib/store-types';

export default function BdJsonCard() {
  const [db, setDb] = useState<StoreDatabase | null>(null);
  const [statusMsg, setStatusMsg] = useState('');

  async function loadDb() {
    setStatusMsg('');
    const res = await fetch('/api/store', { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      setDb(data);
    }
  }

  useEffect(() => {
    loadDb();
  }, []);

  function handleDownloadJson() {
    if (!db) return;
    const blob = new Blob([JSON.stringify(db, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'bd.json';
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg('Respaldo bd.json descargado.');
  }

  return (
    <div
      style={{
        margin: '1rem auto',
        maxWidth: '1200px',
        padding: '1rem 1.25rem',
        borderRadius: '10px',
        border: '1px solid rgba(128,128,128,0.28)',
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: '0.75rem',
      }}
    >
      <div>
        <strong>Base de datos JSON (src/data/bd.json)</strong>
        <div style={{ fontSize: '0.85rem', opacity: 0.8 }}>
          {db
            ? `Productos: ${db.products.length} · Pedidos: ${db.orders.length} · Reseñas: ${db.ratings.length} · Actualizado: ${new Date(db.meta.updatedAt).toLocaleString()}`
            : 'Cargando bd.json...'}
        </div>
        {statusMsg && <div style={{ fontSize: '0.82rem', marginTop: '0.25rem' }}>{statusMsg}</div>}
      </div>

      <div style={{ display: 'flex', gap: '0.5rem' }}>
        <button
          type="button"
          onClick={loadDb}
          style={{
            padding: '0.5rem 0.85rem',
            borderRadius: '8px',
            border: '1px solid rgba(128,128,128,0.4)',
            background: 'transparent',
            cursor: 'pointer',
          }}
        >
          Actualizar vista
        </button>
        <button
          type="button"
          onClick={handleDownloadJson}
          disabled={!db}
          style={{
            padding: '0.5rem 0.85rem',
            borderRadius: '8px',
            border: 'none',
            background: '#111',
            color: '#fff',
            cursor: 'pointer',
          }}
        >
          Descargar bd.json
        </button>
      </div>
    </div>
  );
}

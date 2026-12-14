import React from 'react';
import Link from 'next/link';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <nav
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '0.65rem 1.25rem',
          borderBottom: '1px solid rgba(128,128,128,0.25)',
          fontSize: '0.88rem',
        }}
      >
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <Link href="/admin" style={{ fontWeight: 600, textDecoration: 'none' }}>
            Administración
          </Link>
          <Link
            href="/admin/bd"
            style={{
              padding: '0.3rem 0.75rem',
              borderRadius: '999px',
              border: '1px solid rgba(128,128,128,0.4)',
              textDecoration: 'none',
            }}
          >
            Apartado bd.json
          </Link>
        </div>
        <Link href="/" style={{ textDecoration: 'none', opacity: 0.8 }}>
          Ver Tienda →
        </Link>
      </nav>
      {children}
    </>
  );
}

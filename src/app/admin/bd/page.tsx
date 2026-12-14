import type { Metadata } from 'next';
import Link from 'next/link';
import ProAdminPanel from '@/components/admin/ProAdminPanel';

export const metadata: Metadata = {
  title: 'Base de Datos bd.json | Moda Biolet',
  description: 'Gestión y respaldo de bd.json para Moda Biolet.',
};

export default function AdminBdPage() {
  return (
    <main>
      <div
        style={{
          maxWidth: '1220px',
          margin: '0 auto',
          padding: '1rem 1.25rem 0',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '1rem',
        }}
      >
        <Link href="/admin" style={{ fontSize: '0.9rem', fontWeight: 600, textDecoration: 'underline' }}>
          ← Volver a Administración Original
        </Link>
        <Link href="/" style={{ fontSize: '0.9rem', textDecoration: 'underline' }}>
          Ir a la Tienda
        </Link>
      </div>
      <ProAdminPanel />
    </main>
  );
}

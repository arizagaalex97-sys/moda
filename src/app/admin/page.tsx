import type { Metadata } from 'next';
import Link from 'next/link';
import ProAdminPanel from '@/components/admin/ProAdminPanel';

export const metadata: Metadata = {
  title: 'Panel Administrativo | Moda Biolet',
  description: 'Gestión de inventario, pedidos, métricas y respaldo de base de datos de Moda Biolet.',
};

export default function AdminPage() {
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
        }}
      >
        <span style={{ fontSize: '0.85rem', opacity: 0.75 }}>Moda Biolet · Administración</span>
        <Link
          href="/"
          style={{
            fontSize: '0.88rem',
            fontWeight: 600,
            textDecoration: 'underline',
          }}
        >
          ← Ir a la Tienda
        </Link>
      </div>

      <ProAdminPanel />
    </main>
  );
}

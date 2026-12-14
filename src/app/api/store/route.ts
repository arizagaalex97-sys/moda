import { NextRequest, NextResponse } from 'next/server';
import {
  getFinalPrice,
  OrderRecord,
  OrderStatus,
  ProductItem,
  readDatabase,
  writeDatabase,
} from '@/lib/db';

export async function GET() {
  const db = await readDatabase();
  return NextResponse.json(db);
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const db = await readDatabase();

    if (body.action === 'create-order') {
      const items = Array.isArray(body.items) ? body.items : [];
      if (!body.customerName || items.length === 0) {
        return NextResponse.json(
          { error: 'Faltan datos del cliente o productos en el pedido.' },
          { status: 400 }
        );
      }

      let computedTotal = 0;
      const normalizedItems = items.map(
        (item: { productId: string; size?: string; color?: string; quantity?: number }) => {
          const product = db.products.find((p) => p.id === item.productId);
          const qty = Math.max(1, Number(item.quantity ?? 1));
          const basePrice = product ? getFinalPrice(product.price, product.discountPercent) : 0;

          if (product) {
            const variant = product.variants.find(
              (v) => (!item.size || v.size === item.size) && (!item.color || v.color === item.color)
            );
            if (variant) {
              variant.stock = Math.max(0, variant.stock - qty);
            }
          }

          computedTotal += basePrice * qty;
          return {
            productId: item.productId,
            name: product?.name ?? 'Producto',
            size: item.size ?? 'Única',
            color: item.color ?? 'Estándar',
            quantity: qty,
            unitPrice: basePrice,
          };
        }
      );

      const newOrder: OrderRecord = {
        id: `ORD-${Date.now().toString().slice(-6)}`,
        customerName: String(body.customerName).trim(),
        customerPhone: String(body.customerPhone ?? '').trim(),
        status: 'pendiente',
        createdAt: new Date().toISOString(),
        items: normalizedItems,
        total: Number(computedTotal.toFixed(2)),
        notes: body.notes ? String(body.notes).trim() : undefined,
      };

      db.orders.unshift(newOrder);
      const saved = await writeDatabase(db);
      return NextResponse.json({ order: newOrder, db: saved }, { status: 201 });
    }

    if (body.action === 'update-order-status') {
      const validStatuses: OrderStatus[] = [
        'pendiente',
        'confirmado',
        'enviado',
        'entregado',
        'cancelado',
      ];
      const nextStatus = body.status as OrderStatus;
      if (!validStatuses.includes(nextStatus)) {
        return NextResponse.json({ error: 'Estado de pedido inválido.' }, { status: 400 });
      }
      const order = db.orders.find((o) => o.id === body.orderId);
      if (!order) {
        return NextResponse.json({ error: 'Pedido no encontrado.' }, { status: 404 });
      }
      order.status = nextStatus;
      const saved = await writeDatabase(db);
      return NextResponse.json({ order, db: saved });
    }

    if (body.action === 'upsert-product') {
      const incoming = body.product as ProductItem;
      if (!incoming?.id || !incoming?.name) {
        return NextResponse.json({ error: 'Datos de producto incompletos.' }, { status: 400 });
      }
      const idx = db.products.findIndex((p) => p.id === incoming.id);
      if (idx >= 0) {
        db.products[idx] = incoming;
      } else {
        db.products.unshift(incoming);
      }
      const saved = await writeDatabase(db);
      return NextResponse.json({ product: incoming, db: saved });
    }

    if (body.action === 'add-rating') {
      const stars = Math.min(5, Math.max(1, Number(body.stars ?? 5)));
      const newRating = {
        id: `rat-${Date.now()}`,
        productId: String(body.productId ?? 'prod-001'),
        author: String(body.author ?? 'Cliente').trim() || 'Cliente',
        stars,
        comment: String(body.comment ?? '').trim(),
        date: new Date().toISOString().slice(0, 10),
      };
      db.ratings.unshift(newRating);
      const saved = await writeDatabase(db);
      return NextResponse.json({ rating: newRating, db: saved }, { status: 201 });
    }

    if (body.action === 'subscribe-newsletter') {
      const email = String(body.email ?? '').trim().toLowerCase();
      if (!email.includes('@')) {
        return NextResponse.json({ error: 'Correo inválido.' }, { status: 400 });
      }
      const exists = db.subscribers.some((s) => s.email === email);
      if (!exists) {
        db.subscribers.push({ email, createdAt: new Date().toISOString() });
      }
      const saved = await writeDatabase(db);
      return NextResponse.json({ subscribed: true, db: saved });
    }

    return NextResponse.json({ error: 'Acción no reconocida.' }, { status: 400 });
  } catch {
    return NextResponse.json({ error: 'Error al procesar la solicitud.' }, { status: 500 });
  }
}

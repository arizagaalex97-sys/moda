import { promises as fs } from 'node:fs';
import path from 'node:path';
import initialDb from '@/data/bd.json';

export interface ProductVariant {
  size: string;
  color: string;
  stock: number;
}

export interface ProductItem {
  id: string;
  sku: string;
  name: string;
  categorySlug: string;
  price: number;
  discountPercent: number;
  featured: boolean;
  image: string;
  description: string;
  variants: ProductVariant[];
}

export interface OrderItem {
  productId: string;
  name: string;
  size: string;
  color: string;
  quantity: number;
  unitPrice: number;
}

export type OrderStatus = 'pendiente' | 'confirmado' | 'enviado' | 'entregado' | 'cancelado';

export interface OrderRecord {
  id: string;
  customerName: string;
  customerPhone: string;
  status: OrderStatus;
  createdAt: string;
  items: OrderItem[];
  total: number;
  notes?: string;
}

export interface RatingRecord {
  id: string;
  productId: string;
  author: string;
  stars: number;
  comment: string;
  date: string;
}

export interface StoreDatabase {
  meta: {
    storeName: string;
    currency: string;
    currencySymbol: string;
    updatedAt: string;
  };
  categories: { id: string; slug: string; name: string }[];
  products: ProductItem[];
  orders: OrderRecord[];
  ratings: RatingRecord[];
  subscribers: { email: string; createdAt: string }[];
}

const DB_PATH = path.join(process.cwd(), 'src', 'data', 'bd.json');

export function getFinalPrice(price: number, discountPercent = 0): number {
  const safeDiscount = Math.min(Math.max(discountPercent, 0), 90);
  return Number((price * (1 - safeDiscount / 100)).toFixed(2));
}

export function getTotalStock(product: ProductItem): number {
  return product.variants.reduce((acc, v) => acc + Math.max(0, v.stock), 0);
}

export async function readDatabase(): Promise<StoreDatabase> {
  try {
    const raw = await fs.readFile(DB_PATH, 'utf-8');
    return JSON.parse(raw) as StoreDatabase;
  } catch {
    return structuredClone(initialDb) as StoreDatabase;
  }
}

export async function writeDatabase(data: StoreDatabase): Promise<StoreDatabase> {
  const nextData: StoreDatabase = {
    ...data,
    meta: {
      ...data.meta,
      updatedAt: new Date().toISOString(),
    },
  };
  await fs.mkdir(path.dirname(DB_PATH), { recursive: true });
  await fs.writeFile(DB_PATH, JSON.stringify(nextData, null, 2), 'utf-8');
  return nextData;
}

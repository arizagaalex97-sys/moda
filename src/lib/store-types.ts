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
  badge?: string;
  featured: boolean;
  image: string;
  description: string;
  material?: string;
  variants: ProductVariant[];
}

export interface CouponItem {
  code: string;
  discountPercent: number;
  minPurchase: number;
  active: boolean;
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
  deliveryMethod: 'envio' | 'retiro';
  address?: string;
  paymentMethod: string;
  couponApplied?: string;
  discountAmount: number;
  shippingCost: number;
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
    tagline?: string;
    currency: string;
    currencySymbol: string;
    whatsappNumber?: string;
    freeShippingThreshold: number;
    shippingCost: number;
    updatedAt: string;
  };
  coupons: CouponItem[];
  categories: { id: string; slug: string; name: string }[];
  products: ProductItem[];
  orders: OrderRecord[];
  ratings: RatingRecord[];
  subscribers: { email: string; createdAt: string }[];
}

export function getFinalPrice(price: number, discountPercent = 0): number {
  const safeDiscount = Math.min(Math.max(discountPercent, 0), 90);
  return Number((price * (1 - safeDiscount / 100)).toFixed(2));
}

export function getTotalStock(product: ProductItem): number {
  return product.variants.reduce((acc, v) => acc + Math.max(0, v.stock), 0);
}

'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { getFinalPrice, getTotalStock, ProductItem, StoreDatabase } from '@/lib/store-types';

interface CartEntry {
  key: string;
  productId: string;
  name: string;
  image: string;
  size: string;
  color: string;
  unitPrice: number;
  quantity: number;
  maxStock: number;
}

export default function ProStoreExperience() {
  const [db, setDb] = useState<StoreDatabase | null>(null);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'discount'>('featured');
  const [onlyDiscount, setOnlyDiscount] = useState(false);

  const [wishlist, setWishlist] = useState<string[]>([]);
  const [cart, setCart] = useState<CartEntry[]>([]);
  const [cartOpen, setCartOpen] = useState(false);

  const [quickViewProduct, setQuickViewProduct] = useState<ProductItem | null>(null);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [showSizeGuide, setShowSizeGuide] = useState(false);

  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discountPercent: number } | null>(null);
  const [couponMsg, setCouponMsg] = useState('');

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryMethod, setDeliveryMethod] = useState<'envio' | 'retiro'>('envio');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('QR / Transferencia');
  const [notes, setNotes] = useState('');
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState<{ id: string; total: number } | null>(null);

  const [ratingAuthor, setRatingAuthor] = useState('');
  const [ratingProductId, setRatingProductId] = useState('prod-001');
  const [ratingStars, setRatingStars] = useState(5);
  const [ratingComment, setRatingComment] = useState('');

  async function loadStore() {
    try {
      const res = await fetch('/api/store', { cache: 'no-store' });
      const data = await res.json();
      setDb(data);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadStore();
    try {
      const savedWish = localStorage.getItem('mb_wishlist');
      const savedCart = localStorage.getItem('mb_cart');
      if (savedWish) setWishlist(JSON.parse(savedWish));
      if (savedCart) setCart(JSON.parse(savedCart));
    } catch {}
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('mb_wishlist', JSON.stringify(wishlist));
    } catch {}
  }, [wishlist]);

  useEffect(() => {
    try {
      localStorage.setItem('mb_cart', JSON.stringify(cart));
    } catch {}
  }, [cart]);

  const filteredProducts = useMemo(() => {
    if (!db) return [];
    return db.products
      .filter((p) => {
        if (selectedCategory !== 'all' && p.categorySlug !== selectedCategory) return false;
        if (onlyDiscount && p.discountPercent <= 0) return false;
        if (search.trim()) {
          const q = search.toLowerCase();
          const matchName = p.name.toLowerCase().includes(q);
          const matchDesc = p.description.toLowerCase().includes(q);
          const matchSku = p.sku.toLowerCase().includes(q);
          if (!matchName && !matchDesc && !matchSku) return false;
        }
        return true;
      })
      .sort((a, b) => {
        const priceA = getFinalPrice(a.price, a.discountPercent);
        const priceB = getFinalPrice(b.price, b.discountPercent);
        if (sortBy === 'price-asc') return priceA - priceB;
        if (sortBy === 'price-desc') return priceB - priceA;
        if (sortBy === 'discount') return b.discountPercent - a.discountPercent;
        return Number(b.featured) - Number(a.featured);
      });
  }, [db, selectedCategory, onlyDiscount, search, sortBy]);

  function openProductModal(product: ProductItem) {
    setQuickViewProduct(product);
    const firstAvailable = product.variants.find((v) => v.stock > 0) ?? product.variants[0];
    setSelectedSize(firstAvailable?.size ?? 'M');
    setSelectedColor(firstAvailable?.color ?? 'Estándar');
    setShowSizeGuide(false);
  }

  function toggleWishlist(productId: string) {
    setWishlist((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  }

  function addToCart(product: ProductItem, size: string, color: string) {
    const variant = product.variants.find((v) => v.size === size && v.color === color);
    const maxStock = variant ? variant.stock : getTotalStock(product);
    if (maxStock <= 0) return;

    const unitPrice = getFinalPrice(product.price, product.discountPercent);
    const key = `${product.id}-${size}-${color}`;

    setCart((prev) => {
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) =>
          i.key === key ? { ...i, quantity: Math.min(i.maxStock, i.quantity + 1) } : i
        );
      }
      return [
        ...prev,
        {
          key,
          productId: product.id,
          name: product.name,
          image: product.image,
          size,
          color,
          unitPrice,
          quantity: 1,
          maxStock,
        },
      ];
    });
    setQuickViewProduct(null);
    setCartOpen(true);
  }

  function updateCartQty(key: string, delta: number) {
    setCart((prev) =>
      prev
        .map((item) =>
          item.key === key
            ? { ...item, quantity: Math.min(item.maxStock, Math.max(0, item.quantity + delta)) }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }

  const subtotal = useMemo(
    () => Number(cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0).toFixed(2)),
    [cart]
  );

  const discountAmount = useMemo(() => {
    if (!appliedCoupon) return 0;
    return Number(((subtotal * appliedCoupon.discountPercent) / 100).toFixed(2));
  }, [subtotal, appliedCoupon]);

  const freeThreshold = db?.meta.freeShippingThreshold ?? 300;
  const shippingCost =
    cart.length === 0 || deliveryMethod === 'retiro' || subtotal >= freeThreshold
      ? 0
      : (db?.meta.shippingCost ?? 20);

  const finalTotal = Number(Math.max(0, subtotal - discountAmount + shippingCost).toFixed(2));
  const freeShippingProgress = Math.min(100, Math.round((subtotal / freeThreshold) * 100));

  async function handleApplyCoupon() {
    setCouponMsg('');
    if (!couponCode.trim()) return;
    const res = await fetch('/api/store', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'validate-coupon', code: couponCode, subtotal }),
    });
    const data = await res.json();
    if (!res.ok) {
      setAppliedCoupon(null);
      setCouponMsg(data.error || 'Cupón inválido');
      return;
    }
    setAppliedCoupon(data.coupon);
    setCouponMsg(`Cupón ${data.coupon.code} aplicado (-${data.coupon.discountPercent}%)`);
  }

  async function handleCheckout(e: React.FormEvent) {
    e.preventDefault();
    if (!customerName.trim() || cart.length === 0) return;
    setSubmittingOrder(true);
    try {
      const res = await fetch('/api/store', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'create-order',
          customerName,
          customerPhone,
          deliveryMethod,
          address,
          paymentMethod,
          couponCode: appliedCoupon?.code,
          notes,
          items: cart.map((c) => ({
            productId: c.productId,
            size: c.size,
            color: c.color,
            quantity: c.quantity,
          })),
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setOrderSuccess({ id: data.order.id, total: data.order.total });
        setCart([]);
        setAppliedCoupon(null);
        setCouponCode('');
        await loadStore();
      }
    } finally {
      setSubmittingOrder(false);
    }
  }

  async function handleAddRating(e: React.FormEvent) {
    e.preventDefault();
    if (!ratingComment.trim()) return;
    const res = await fetch('/api/store', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'add-rating',
        productId: ratingProductId,
        author: ratingAuthor || 'Cliente Verificado',
        stars: ratingStars,
        comment: ratingComment,
      }),
    });
    if (res.ok) {
      setRatingAuthor('');
      setRatingComment('');
      await loadStore();
    }
  }

  if (loading || !db) {
    return (
      <section style={{ padding: '3rem 1.5rem', textAlign: 'center' }}>
        <p>Cargando colección Moda Biolet...</p>
      </section>
    );
  }

  const symbol = db.meta.currencySymbol;
  const cartCount = cart.reduce((acc, i) => acc + i.quantity, 0);

  return (
    <section id="catalogo-pro" style={{ maxWidth: '1220px', margin: '0 auto', padding: '2rem 1.25rem' }}>
      {/* Barra superior de herramientas */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '1rem',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '1rem 1.25rem',
          borderRadius: '14px',
          border: '1px solid rgba(128,128,128,0.22)',
          marginBottom: '1.5rem',
        }}
      >
        <div>
          <span style={{ fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.08em', opacity: 0.75 }}>
            Colección Oficial · Envío gratis desde {symbol} {freeThreshold}
          </span>
          <h2 style={{ margin: '0.2rem 0 0', fontSize: '1.6rem' }}>Catálogo Interactivo Moda Biolet</h2>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <span style={{ fontSize: '0.9rem', opacity: 0.85 }}>
            Favoritos: <strong>{wishlist.length}</strong>
          </span>
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            style={{
              padding: '0.65rem 1.1rem',
              borderRadius: '999px',
              border: 'none',
              background: '#111',
              color: '#fff',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Bolsa ({cartCount}) · {symbol} {subtotal.toFixed(2)}
          </button>
        </div>
      </div>

      {/* Filtros y Buscador */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '0.85rem',
          marginBottom: '1.5rem',
        }}
      >
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar prenda, tela o código SKU..."
          style={{
            padding: '0.7rem 0.9rem',
            borderRadius: '10px',
            border: '1px solid rgba(128,128,128,0.3)',
          }}
        />

        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          style={{
            padding: '0.7rem 0.9rem',
            borderRadius: '10px',
            border: '1px solid rgba(128,128,128,0.3)',
          }}
        >
          <option value="all">Todas las categorías</option>
          {db.categories.map((cat) => (
            <option key={cat.id} value={cat.slug}>
              {cat.name}
            </option>
          ))}
        </select>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
          style={{
            padding: '0.7rem 0.9rem',
            borderRadius: '10px',
            border: '1px solid rgba(128,128,128,0.3)',
          }}
        >
          <option value="featured">Ordenar: Destacados</option>
          <option value="price-asc">Precio: Menor a Mayor</option>
          <option value="price-desc">Precio: Mayor a Menor</option>
          <option value="discount">Mayor Descuento</option>
        </select>

        <label
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.7rem 0.9rem',
            borderRadius: '10px',
            border: '1px solid rgba(128,128,128,0.3)',
            cursor: 'pointer',
          }}
        >
          <input
            type="checkbox"
            checked={onlyDiscount}
            onChange={(e) => setOnlyDiscount(e.target.checked)}
          />
          <span>Solo ofertas activas</span>
        </label>
      </div>

      {/* Grid de Productos */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
          gap: '1.25rem',
        }}
      >
        {filteredProducts.map((product) => {
          const finalPrice = getFinalPrice(product.price, product.discountPercent);
          const totalStock = getTotalStock(product);
          const isFav = wishlist.includes(product.id);

          return (
            <article
              key={product.id}
              style={{
                borderRadius: '14px',
                border: '1px solid rgba(128,128,128,0.22)',
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <div>
                <div style={{ position: 'relative', background: 'rgba(128,128,128,0.08)', padding: '1.5rem', textAlign: 'center' }}>
                  {product.badge && (
                    <span
                      style={{
                        position: 'absolute',
                        top: '10px',
                        left: '10px',
                        background: '#111',
                        color: '#fff',
                        fontSize: '0.72rem',
                        padding: '0.25rem 0.6rem',
                        borderRadius: '999px',
                      }}
                    >
                      {product.badge}
                    </span>
                  )}
                  {product.discountPercent > 0 && (
                    <span
                      style={{
                        position: 'absolute',
                        top: '10px',
                        right: '46px',
                        background: '#b91c1c',
                        color: '#fff',
                        fontSize: '0.72rem',
                        padding: '0.25rem 0.55rem',
                        borderRadius: '999px',
                      }}
                    >
                      -{product.discountPercent}%
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => toggleWishlist(product.id)}
                    aria-label="Favorito"
                    style={{
                      position: 'absolute',
                      top: '8px',
                      right: '10px',
                      background: '#fff',
                      border: '1px solid rgba(0,0,0,0.15)',
                      borderRadius: '50%',
                      width: '30px',
                      height: '30px',
                      cursor: 'pointer',
                      color: isFav ? '#dc2626' : '#333',
                    }}
                  >
                    {isFav ? '♥' : '♡'}
                  </button>
                  <img
                    src={product.image}
                    alt={product.name}
                    style={{ width: '110px', height: '110px', objectFit: 'contain', margin: '0 auto' }}
                  />
                </div>

                <div style={{ padding: '1rem' }}>
                  <div style={{ fontSize: '0.75rem', opacity: 0.65 }}>{product.sku}</div>
                  <h3 style={{ margin: '0.25rem 0', fontSize: '1.1rem' }}>{product.name}</h3>
                  <p style={{ fontSize: '0.88rem', opacity: 0.8, margin: '0.35rem 0 0.75rem' }}>
                    {product.description}
                  </p>

                  <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
                    {product.variants.map((v, i) => (
                      <span
                        key={i}
                        style={{
                          fontSize: '0.74rem',
                          padding: '0.2rem 0.5rem',
                          borderRadius: '6px',
                          border: '1px solid rgba(128,128,128,0.3)',
                          opacity: v.stock > 0 ? 1 : 0.45,
                        }}
                      >
                        {v.size} · {v.color} ({v.stock})
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div style={{ padding: '0 1rem 1rem' }}>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem', marginBottom: '0.75rem' }}>
                  <strong style={{ fontSize: '1.2rem' }}>
                    {symbol} {finalPrice.toFixed(2)}
                  </strong>
                  {product.discountPercent > 0 && (
                    <span style={{ textDecoration: 'line-through', opacity: 0.55, fontSize: '0.9rem' }}>
                      {symbol} {product.price.toFixed(2)}
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  disabled={totalStock === 0}
                  onClick={() => openProductModal(product)}
                  style={{
                    width: '100%',
                    padding: '0.65rem',
                    borderRadius: '10px',
                    border: 'none',
                    background: totalStock > 0 ? '#111' : '#888',
                    color: '#fff',
                    fontWeight: 600,
                    cursor: totalStock > 0 ? 'pointer' : 'not-allowed',
                  }}
                >
                  {totalStock > 0 ? 'Elegir Talla y Agregar' : 'Agotado'}
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* Modal de Vista Rápida y Guía de Tallas */}
      {quickViewProduct && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.55)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem',
            zIndex: 60,
          }}
        >
          <div
            style={{
              background: '#fff',
              color: '#111',
              borderRadius: '16px',
              maxWidth: '500px',
              width: '100%',
              padding: '1.5rem',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0 }}>{quickViewProduct.name}</h3>
              <button
                type="button"
                onClick={() => setQuickViewProduct(null)}
                style={{ border: 'none', background: 'transparent', fontSize: '1.25rem', cursor: 'pointer' }}
              >
                ✕
              </button>
            </div>
            <p style={{ fontSize: '0.9rem', color: '#444' }}>{quickViewProduct.description}</p>
            {quickViewProduct.material && (
              <p style={{ fontSize: '0.82rem', color: '#666' }}>
                <strong>Composición:</strong> {quickViewProduct.material}
              </p>
            )}

            <div style={{ margin: '1rem 0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
                <strong>Selecciona variante:</strong>
                <button
                  type="button"
                  onClick={() => setShowSizeGuide((s) => !s)}
                  style={{ fontSize: '0.8rem', textDecoration: 'underline', background: 'none', border: 'none', cursor: 'pointer' }}
                >
                  {showSizeGuide ? 'Ocultar guía de tallas' : 'Ver guía de tallas'}
                </button>
              </div>

              {showSizeGuide && (
                <table style={{ width: '100%', fontSize: '0.8rem', borderCollapse: 'collapse', marginBottom: '0.75rem' }}>
                  <thead>
                    <tr style={{ background: '#f3f4f6' }}>
                      <th style={{ padding: '4px', border: '1px solid #ddd' }}>Talla</th>
                      <th style={{ padding: '4px', border: '1px solid #ddd' }}>Busto (cm)</th>
                      <th style={{ padding: '4px', border: '1px solid #ddd' }}>Cintura (cm)</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr><td style={{ padding: '4px', border: '1px solid #ddd' }}>S</td><td style={{ padding: '4px', border: '1px solid #ddd' }}>84 - 88</td><td style={{ padding: '4px', border: '1px solid #ddd' }}>64 - 68</td></tr>
                    <tr><td style={{ padding: '4px', border: '1px solid #ddd' }}>M</td><td style={{ padding: '4px', border: '1px solid #ddd' }}>89 - 94</td><td style={{ padding: '4px', border: '1px solid #ddd' }}>69 - 74</td></tr>
                    <tr><td style={{ padding: '4px', border: '1px solid #ddd' }}>L</td><td style={{ padding: '4px', border: '1px solid #ddd' }}>95 - 100</td><td style={{ padding: '4px', border: '1px solid #ddd' }}>75 - 80</td></tr>
                  </tbody>
                </table>
              )}

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                {quickViewProduct.variants.map((v, idx) => {
                  const active = selectedSize === v.size && selectedColor === v.color;
                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={v.stock <= 0}
                      onClick={() => {
                        setSelectedSize(v.size);
                        setSelectedColor(v.color);
                      }}
                      style={{
                        padding: '0.5rem 0.75rem',
                        borderRadius: '8px',
                        border: active ? '2px solid #111' : '1px solid #ccc',
                        background: active ? '#111' : '#fff',
                        color: active ? '#fff' : '#111',
                        cursor: v.stock > 0 ? 'pointer' : 'not-allowed',
                      }}
                    >
                      {v.size} - {v.color} ({v.stock} disp.)
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={() => addToCart(quickViewProduct, selectedSize, selectedColor)}
              style={{
                width: '100%',
                padding: '0.75rem',
                borderRadius: '10px',
                border: 'none',
                background: '#111',
                color: '#fff',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Añadir a la Bolsa · {symbol} {getFinalPrice(quickViewProduct.price, quickViewProduct.discountPercent).toFixed(2)}
            </button>
          </div>
        </div>
      )}

      {/* Drawer Lateral de Carrito y Checkout */}
      {cartOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.5)',
            display: 'flex',
            justifyContent: 'flex-end',
            zIndex: 70,
          }}
        >
          <div
            style={{
              background: '#fff',
              color: '#111',
              width: '100%',
              maxWidth: '430px',
              height: '100%',
              overflowY: 'auto',
              padding: '1.25rem',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ margin: 0 }}>Tu Bolsa de Compra ({cartCount})</h3>
                <button
                  type="button"
                  onClick={() => setCartOpen(false)}
                  style={{ border: 'none', background: 'transparent', fontSize: '1.2rem', cursor: 'pointer' }}
                >
                  ✕
                </button>
              </div>

              {/* Barra de Envío Gratis */}
              <div style={{ margin: '0.85rem 0', padding: '0.65rem', background: '#f8fafc', borderRadius: '10px', fontSize: '0.82rem' }}>
                {subtotal >= freeThreshold ? (
                  <span>¡Felicidades! Tienes <strong>Envío Gratis</strong> asegurado.</span>
                ) : (
                  <span>
                    Te faltan <strong>{symbol} {(freeThreshold - subtotal).toFixed(2)}</strong> para Envío Gratis.
                  </span>
                )}
                <div style={{ height: '6px', background: '#e2e8f0', borderRadius: '999px', marginTop: '6px', overflow: 'hidden' }}>
                  <div style={{ width: `${freeShippingProgress}%`, height: '100%', background: '#111' }} />
                </div>
              </div>

              {cart.length === 0 ? (
                <p style={{ opacity: 0.7, margin: '2rem 0' }}>Aún no agregaste prendas a tu bolsa.</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {cart.map((item) => (
                    <div
                      key={item.key}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        borderBottom: '1px solid #eee',
                        paddingBottom: '0.6rem',
                      }}
                    >
                      <div>
                        <strong style={{ fontSize: '0.92rem' }}>{item.name}</strong>
                        <div style={{ fontSize: '0.78rem', color: '#555' }}>
                          Talla: {item.size} · Color: {item.color}
                        </div>
                        <div style={{ fontSize: '0.85rem', fontWeight: 600 }}>
                          {symbol} {(item.unitPrice * item.quantity).toFixed(2)}
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        <button type="button" onClick={() => updateCartQty(item.key, -1)} style={{ padding: '0.2rem 0.55rem' }}>-</button>
                        <span>{item.quantity}</span>
                        <button type="button" onClick={() => updateCartQty(item.key, 1)} style={{ padding: '0.2rem 0.55rem' }}>+</button>
                      </div>
                    </div>
                  ))}

                  {/* Cupón de Descuento */}
                  <div style={{ display: 'flex', gap: '0.4rem', marginTop: '0.5rem' }}>
                    <input
                      type="text"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      placeholder="Cupón (ej. BIOLET10)"
                      style={{ flex: 1, padding: '0.5rem', borderRadius: '8px', border: '1px solid #ccc' }}
                    />
                    <button
                      type="button"
                      onClick={handleApplyCoupon}
                      style={{ padding: '0.5rem 0.85rem', borderRadius: '8px', background: '#111', color: '#fff', border: 'none' }}
                    >
                      Aplicar
                    </button>
                  </div>
                  {couponMsg && <div style={{ fontSize: '0.8rem', color: '#0f766e' }}>{couponMsg}</div>}

                  {/* Resumen de Totales */}
                  <div style={{ fontSize: '0.88rem', borderTop: '1px solid #ddd', paddingTop: '0.6rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>Subtotal:</span>
                      <span>{symbol} {subtotal.toFixed(2)}</span>
                    </div>
                    {discountAmount > 0 && (
                      <div style={{ display: 'flex', justifyContent: 'space-between', color: '#15803d' }}>
                        <span>Descuento:</span>
                        <span>- {symbol} {discountAmount.toFixed(2)}</span>
                      </div>
                    )}
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>Envío:</span>
                      <span>{shippingCost === 0 ? 'Gratis' : `${symbol} ${shippingCost.toFixed(2)}`}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '1.05rem', marginTop: '0.35rem' }}>
                      <span>Total Final:</span>
                      <span>{symbol} {finalTotal.toFixed(2)}</span>
                    </div>
                  </div>

                  {/* Formulario de Pedido */}
                  <form onSubmit={handleCheckout} style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', marginTop: '0.75rem' }}>
                    <input
                      required
                      type="text"
                      placeholder="Tu nombre completo"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      style={{ padding: '0.55rem', borderRadius: '8px', border: '1px solid #ccc' }}
                    />
                    <input
                      required
                      type="tel"
                      placeholder="Celular / WhatsApp"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      style={{ padding: '0.55rem', borderRadius: '8px', border: '1px solid #ccc' }}
                    />
                    <select
                      value={deliveryMethod}
                      onChange={(e) => setDeliveryMethod(e.target.value as 'envio' | 'retiro')}
                      style={{ padding: '0.55rem', borderRadius: '8px', border: '1px solid #ccc' }}
                    >
                      <option value="envio">Envío a domicilio</option>
                      <option value="retiro">Retiro en tienda (Sin costo)</option>
                    </select>
                    {deliveryMethod === 'envio' && (
                      <input
                        required
                        type="text"
                        placeholder="Dirección de entrega"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        style={{ padding: '0.55rem', borderRadius: '8px', border: '1px solid #ccc' }}
                      />
                    )}
                    <select
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      style={{ padding: '0.55rem', borderRadius: '8px', border: '1px solid #ccc' }}
                    >
                      <option value="QR / Transferencia">Pago con QR / Transferencia</option>
                      <option value="Efectivo contra entrega">Efectivo contra entrega</option>
                    </select>
                    <input
                      type="text"
                      placeholder="Nota opcional (horario, referencia...)"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      style={{ padding: '0.55rem', borderRadius: '8px', border: '1px solid #ccc' }}
                    />
                    <button
                      type="submit"
                      disabled={submittingOrder}
                      style={{
                        padding: '0.75rem',
                        borderRadius: '10px',
                        border: 'none',
                        background: '#111',
                        color: '#fff',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      {submittingOrder ? 'Registrando pedido...' : 'Confirmar Pedido'}
                    </button>
                  </form>
                </div>
              )}

              {orderSuccess && (
                <div style={{ marginTop: '1rem', padding: '0.9rem', background: '#ecfdf5', borderRadius: '10px', border: '1px solid #10b981' }}>
                  <strong>¡Pedido registrado ({orderSuccess.id})!</strong>
                  <p style={{ fontSize: '0.85rem', margin: '0.35rem 0' }}>
                    Total: {symbol} {orderSuccess.total.toFixed(2)}. Guardado en bd.json.
                  </p>
                  <a
                    href={`https://wa.me/${db.meta.whatsappNumber ?? '59170000000'}?text=${encodeURIComponent(
                      `Hola Moda Biolet, acabo de registrar mi pedido ${orderSuccess.id} por ${symbol} ${orderSuccess.total.toFixed(2)}.`
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    style={{ display: 'inline-block', marginTop: '0.3rem', fontWeight: 600, color: '#047857' }}
                  >
                    Enviar confirmación por WhatsApp →
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Sección de Reseñas Dinámicas */}
      <div style={{ marginTop: '3rem', paddingTop: '2rem', borderTop: '1px solid rgba(128,128,128,0.22)' }}>
        <h3 style={{ marginBottom: '1rem' }}>Opiniones de Nuestras Clientas ({db.ratings.length})</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
          {db.ratings.slice(0, 6).map((r) => (
            <div key={r.id} style={{ padding: '1rem', borderRadius: '12px', border: '1px solid rgba(128,128,128,0.22)' }}>
              <div style={{ color: '#eab308', fontSize: '0.95rem' }}>{'★'.repeat(r.stars)}{'☆'.repeat(5 - r.stars)}</div>
              <p style={{ fontSize: '0.9rem', margin: '0.4rem 0' }}>"{r.comment}"</p>
              <small style={{ opacity: 0.7 }}>{r.author} · {r.date}</small>
            </div>
          ))}
        </div>

        <form
          onSubmit={handleAddRating}
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '0.75rem',
            padding: '1rem',
            borderRadius: '12px',
            border: '1px solid rgba(128,128,128,0.22)',
          }}
        >
          <input
            type="text"
            placeholder="Tu nombre"
            value={ratingAuthor}
            onChange={(e) => setRatingAuthor(e.target.value)}
            style={{ padding: '0.6rem', borderRadius: '8px', border: '1px solid rgba(128,128,128,0.3)' }}
          />
          <select
            value={ratingProductId}
            onChange={(e) => setRatingProductId(e.target.value)}
            style={{ padding: '0.6rem', borderRadius: '8px', border: '1px solid rgba(128,128,128,0.3)' }}
          >
            {db.products.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
          <select
            value={ratingStars}
            onChange={(e) => setRatingStars(Number(e.target.value))}
            style={{ padding: '0.6rem', borderRadius: '8px', border: '1px solid rgba(128,128,128,0.3)' }}
          >
            <option value={5}>5 Estrellas</option>
            <option value={4}>4 Estrellas</option>
            <option value={3}>3 Estrellas</option>
          </select>
          <input
            required
            type="text"
            placeholder="Escribe tu experiencia..."
            value={ratingComment}
            onChange={(e) => setRatingComment(e.target.value)}
            style={{ padding: '0.6rem', borderRadius: '8px', border: '1px solid rgba(128,128,128,0.3)' }}
          />
          <button
            type="submit"
            style={{ padding: '0.6rem 1rem', borderRadius: '8px', border: 'none', background: '#111', color: '#fff', fontWeight: 600, cursor: 'pointer' }}
          >
            Publicar Reseña
          </button>
        </form>
      </div>
    </section>
  );
}

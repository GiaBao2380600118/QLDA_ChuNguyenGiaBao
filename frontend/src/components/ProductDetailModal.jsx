import React, { useEffect, useState } from 'react';
import { X, Plus, Minus, ShoppingCart, Zap } from 'lucide-react';
import { formatVnd, resolveImageUrl } from '../api';

export default function ProductDetailModal({ product, emoji, canBuy, onClose, onAddToCart }) {
  const [qty, setQty] = useState(1);

  useEffect(() => {
    setQty(1);
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [product?.productId]);

  if (!product) return null;

  const hasDiscount = product.salePrice && product.salePrice < product.price;
  const discountPct = hasDiscount
    ? Math.round(((product.price - product.salePrice) / product.price) * 100)
    : 0;
  const tags = (product.tags || '')
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <button
          onClick={onClose}
          aria-label="Đóng"
          style={{
            position: 'absolute',
            top: 14,
            right: 14,
            background: '#f3f4f6',
            border: 'none',
            borderRadius: 9999,
            width: 32,
            height: 32,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <X size={18} />
        </button>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 18 }}>
          <div
            style={{
              background: '#f0fdf4',
              borderRadius: 12,
              minHeight: 220,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 14,
              position: 'relative',
            }}
          >
            {product.imageUrl ? (
              <img
                src={resolveImageUrl(product.imageUrl)}
                alt={product.name}
                style={{ maxWidth: '100%', maxHeight: 200, objectFit: 'contain', borderRadius: 10 }}
              />
            ) : (
              <span style={{ fontSize: 64 }}>{emoji}</span>
            )}
            {hasDiscount && <span className="sale-badge">-{discountPct}%</span>}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ fontSize: 12.5, color: '#6b7280' }}>
              {product.categoryName} · {product.brand || 'MiniGo'} · {product.unit}
            </div>

            <h2 style={{ margin: 0, fontSize: 20, lineHeight: 1.3 }}>{product.name}</h2>

            <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
              <span style={{ fontSize: 22, fontWeight: 700, color: '#16a34a' }}>
                {formatVnd(product.effectivePrice)}
              </span>
              {hasDiscount && (
                <span style={{ fontSize: 14, color: '#6b7280', textDecoration: 'line-through' }}>
                  {formatVnd(product.price)}
                </span>
              )}
            </div>

            <div>
              <span className={`stock-badge ${product.availableStock > 0 ? 'stock-ok' : 'stock-out'}`} style={{ position: 'static' }}>
                {product.availableStock > 0 ? `Còn ${product.availableStock} sản phẩm tại chi nhánh` : 'Tạm hết hàng'}
              </span>
            </div>

            <p style={{ margin: 0, fontSize: 13.5, color: '#374151' }}>
              {product.description || 'Sản phẩm chính hãng, đảm bảo chất lượng và hạn sử dụng mới tại MiniGo.'}
            </p>

            {tags.length > 0 && (
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {tags.map((t) => (
                  <span key={t} className="prompt-chip" style={{ cursor: 'default' }}>
                    #{t}
                  </span>
                ))}
              </div>
            )}

            <div
              style={{
                background: '#f0fdf4',
                border: '1px solid #bbf7d0',
                borderRadius: 8,
                padding: '7px 10px',
                fontSize: 12.5,
                color: '#166534',
                display: 'flex',
                alignItems: 'center',
                gap: 6,
              }}
            >
              <Zap size={14} /> Cam kết giao nhanh trong 2 giờ tại khu vực hỗ trợ.
            </div>

            {canBuy && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 'auto', paddingTop: 6 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <button
                    className="btn-outline"
                    onClick={() => setQty(Math.max(1, qty - 1))}
                    disabled={product.availableStock <= 0}
                  >
                    <Minus size={14} />
                  </button>
                  <span style={{ minWidth: 24, textAlign: 'center', fontWeight: 700 }}>{qty}</span>
                  <button
                    className="btn-outline"
                    onClick={() => setQty(Math.min(product.availableStock || 1, qty + 1))}
                    disabled={product.availableStock <= 0}
                  >
                    <Plus size={14} />
                  </button>
                </div>

                <button
                  className="btn-cta"
                  style={{ flex: 1, justifyContent: 'center' }}
                  disabled={product.availableStock <= 0}
                  onClick={() => onAddToCart(product.productId, qty)}
                >
                  <ShoppingCart size={16} /> Thêm vào giỏ ({formatVnd(product.effectivePrice * qty)})
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

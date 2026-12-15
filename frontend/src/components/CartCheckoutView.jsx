import React, { useState, useEffect } from 'react';
import { Trash2, Plus, Minus, Truck, CheckCircle2, AlertTriangle } from 'lucide-react';
import { api, formatVnd, resolveImageUrl } from '../api';

const ZONES = [
  { district: 'Quận 1', ward: 'Phường Bến Thành' },
  { district: 'Quận 1', ward: 'Phường Bến Nghé' },
  { district: 'Quận 1', ward: 'Phường Nguyễn Cư Trinh' },
  { district: 'Quận 3', ward: 'Phường Võ Thị Sáu' },
  { district: 'Quận 4', ward: 'Phường 12' },
  { district: 'Quận 10', ward: 'Phường 12' },
  { district: 'Bình Thạnh', ward: 'Phường 25' },
];

export default function CartCheckoutView({ userId, cart, onRefreshCart, onOrderCreated }) {
  const [promoCode, setPromoCode] = useState('');
  const [address, setAddress] = useState('120 Nguyễn Thị Minh Khai');
  const [selectedZoneIdx, setSelectedZoneIdx] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [deliveryStatus, setDeliveryStatus] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const zone = ZONES[selectedZoneIdx];

  useEffect(() => {
    if (!cart?.items?.length) {
      setDeliveryStatus(null);
      return;
    }
    const items = cart.items.map((i) => ({ productId: i.productId, quantity: i.quantity }));
    api
      .checkDelivery(zone.district, zone.ward, items)
      .then(setDeliveryStatus)
      .catch(() => setDeliveryStatus(null));
  }, [cart, selectedZoneIdx]);

  const handleQty = async (productId, qty) => {
    await api.updateCartItem(userId, productId, qty);
    onRefreshCart(promoCode);
  };

  const handleApplyPromo = () => {
    onRefreshCart(promoCode);
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (!cart?.items?.length) return;
    setSubmitting(true);
    try {
      const order = await api.createOrder({
        userId,
        shippingAddress: address,
        ward: zone.ward,
        district: zone.district,
        paymentMethod,
        promoCode: promoCode || null,
      });
      onRefreshCart('');
      onOrderCreated(order);
    } catch (err) {
      alert(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (!cart?.items?.length) {
    return (
      <div className="panel" style={{ textAlign: 'center', padding: 40 }}>
        <h3>Giỏ hàng của bạn đang trống</h3>
        <p style={{ color: '#6b7280' }}>
          Hãy chọn sản phẩm hoặc nhờ <strong>MiniGo AI</strong> gợi ý giỏ hàng theo ngân sách!
        </p>
      </div>
    );
  }

  const shippingFee = cart.subTotal >= 150000 ? 0 : 15000;
  const finalTotal = Math.max(0, cart.totalAmount + shippingFee);

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 16 }}>
      <div className="panel">
        <h2 style={{ marginTop: 0 }}>Giỏ hàng ({cart.items.length} mặt hàng)</h2>
        {cart.items.map((item) => (
          <div
            key={item.productId}
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '10px 0',
              borderBottom: '1px solid #e5e7eb',
              gap: 10,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: 1 }}>
              {item.imageUrl && (
                <img
                  src={resolveImageUrl(item.imageUrl)}
                  alt={item.name}
                  style={{ width: 44, height: 44, objectFit: 'contain', borderRadius: 6, flexShrink: 0 }}
                />
              )}
              <div>
                <div style={{ fontWeight: 600, fontSize: 14 }}>{item.name}</div>
                <div style={{ fontSize: 12.5, color: '#6b7280' }}>
                  {item.unit} · {formatVnd(item.unitPrice)}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <button className="btn-outline" onClick={() => handleQty(item.productId, item.quantity - 1)}>
                <Minus size={14} />
              </button>
              <span style={{ minWidth: 22, textAlign: 'center', fontWeight: 600 }}>{item.quantity}</span>
              <button className="btn-outline" onClick={() => handleQty(item.productId, item.quantity + 1)}>
                <Plus size={14} />
              </button>
            </div>

            <div style={{ fontWeight: 700, color: '#16a34a', minWidth: 85, textAlign: 'right' }}>
              {formatVnd(item.lineTotal)}
            </div>

            <button
              className="btn-outline"
              style={{ color: '#dc2626', borderColor: '#fecaca' }}
              onClick={() => handleQty(item.productId, 0)}
            >
              <Trash2 size={14} />
            </button>
          </div>
        ))}

        <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
          <input
            value={promoCode}
            onChange={(e) => setPromoCode(e.target.value)}
            placeholder="Mã giảm giá (MINIGO2H hoặc SANGKHOE10)"
            style={{ flex: 1, padding: '8px 10px', border: '1px solid #e5e7eb', borderRadius: 8 }}
          />
          <button className="btn-primary" onClick={handleApplyPromo}>
            Áp dụng
          </button>
        </div>
      </div>

      <form className="panel" onSubmit={handlePlaceOrder}>
        <h2 style={{ marginTop: 0 }}>Thanh toán & Giao nhanh 2 giờ</h2>

        <div className="form-grid">
          <div className="field">
            <label>Khu vực giao hàng (Quận / Phường)</label>
            <select value={selectedZoneIdx} onChange={(e) => setSelectedZoneIdx(Number(e.target.value))}>
              {ZONES.map((z, idx) => (
                <option key={idx} value={idx}>
                  {z.ward}, {z.district}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label>Địa chỉ cụ thể</label>
            <input value={address} onChange={(e) => setAddress(e.target.value)} required />
          </div>

          <div className="field">
            <label>Phương thức thanh toán</label>
            <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
              <option value="COD">Thanh toán khi nhận hàng (COD)</option>
              <option value="MockOnline">Thanh toán Online mô phỏng</option>
            </select>
          </div>
        </div>

        {deliveryStatus && (
          <div
            style={{
              marginTop: 14,
              padding: 12,
              borderRadius: 10,
              background: deliveryStatus.is2HourDelivery ? '#f0fdf4' : '#fef3c7',
              border: `1px solid ${deliveryStatus.is2HourDelivery ? '#86efac' : '#fcd34d'}`,
              display: 'flex',
              alignItems: 'flex-start',
              gap: 8,
              fontSize: 13.5,
            }}
          >
            {deliveryStatus.is2HourDelivery ? (
              <CheckCircle2 size={18} color="#16a34a" style={{ flexShrink: 0, marginTop: 2 }} />
            ) : (
              <AlertTriangle size={18} color="#d97706" style={{ flexShrink: 0, marginTop: 2 }} />
            )}
            <div>
              <strong>
                <Truck size={14} style={{ verticalAlign: 'middle' }} />{' '}
                {deliveryStatus.is2HourDelivery ? 'Đủ điều kiện Giao nhanh 2H' : 'Lưu ý thời gian giao'}
              </strong>
              <div>{deliveryStatus.message}</div>
            </div>
          </div>
        )}

        <div style={{ marginTop: 16, borderTop: '1px solid #e5e7eb', paddingTop: 12, fontSize: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
            <span>Tạm tính</span>
            <span>{formatVnd(cart.subTotal)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
            <span>Giảm giá</span>
            <span style={{ color: '#16a34a' }}>-{formatVnd(cart.discountAmount)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
            <span>Phí giao hàng (Miễn phí từ 150K)</span>
            <span>{shippingFee === 0 ? 'Miễn phí' : formatVnd(shippingFee)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 17, fontWeight: 700 }}>
            <span>Tổng thanh toán</span>
            <span style={{ color: '#f97316' }}>{formatVnd(finalTotal)}</span>
          </div>
        </div>

        <button
          type="submit"
          className="btn-cta"
          style={{ width: '100%', justifyContent: 'center', marginTop: 14, padding: 12 }}
          disabled={submitting || !deliveryStatus?.hasEnoughStock}
        >
          {submitting ? 'Đang xử lý đơn hàng...' : 'Xác nhận đặt hàng'}
        </button>
      </form>
    </div>
  );
}

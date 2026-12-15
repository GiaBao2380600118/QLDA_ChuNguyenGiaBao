import React, { useState } from 'react';
import { Bot, Send, X, ShoppingBag, Sparkles, Plus, Minus } from 'lucide-react';
import { api, formatVnd, resolveImageUrl } from '../api';

const SUGGESTED_PROMPTS = [
  'Tôi muốn mua sữa tươi',
  'Có nước ngọt ít đường nào dưới 15K không?',
  'Tôi có 200K, hãy mua giúp tôi đồ ăn sáng cho 2 người',
  'Mì Hảo Hảo còn hàng không?',
  'Tôi ở Phường Bến Thành, Quận 1 có giao trong 2 giờ không?',
];

export default function ChatWidget({
  userId,
  storeId,
  isAuthenticated,
  onRequireAuth,
  onCartUpdated,
  onGoCheckout,
}) {
  const [open, setOpen] = useState(false);
  const [showGreeting, setShowGreeting] = useState(true);
  const [sessionId] = useState(() => crypto.randomUUID());
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [qtyMap, setQtyMap] = useState({});
  const [messages, setMessages] = useState([
    {
      sender: 'ai',
      text: 'Xin chào! Mình là MiniGo AI – Trợ lý mua sắm giao nhanh 2 giờ. Bạn muốn tìm sản phẩm hay gợi ý giỏ hàng theo ngân sách?',
      products: [],
      cartSummary: null,
    },
  ]);

  const sendMessage = async (textToSend) => {
    const text = (textToSend ?? input).trim();
    if (!text || loading) return;

    setMessages((prev) => [...prev, { sender: 'user', text }]);
    if (!textToSend) setInput('');
    setLoading(true);

    try {
      const res = await api.sendChat(text, sessionId, userId, storeId);
      setMessages((prev) => [
        ...prev,
        {
          sender: 'ai',
          text: res.replyText,
          products: res.recommendedProducts || [],
          cartSummary: res.cartSummary || null,
          deliveryInfo: res.deliveryInfo || null,
        },
      ]);
      if (res.cartSummary && onCartUpdated) {
        onCartUpdated();
      }
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          sender: 'ai',
          text: `Không kết nối được AI Service (${err.message}). Hãy chắc chắn Backend (5055) và AI Service (8000) đang chạy.`,
          products: [],
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleAddProduct = async (productId) => {
    if (!isAuthenticated) {
      setOpen(false);
      onRequireAuth('Vui lòng đăng nhập hoặc đăng ký tài khoản để thêm sản phẩm vào giỏ hàng.');
      return;
    }
    const qty = qtyMap[productId] || 1;
    try {
      await api.addToCart(userId, productId, qty);
      if (onCartUpdated) onCartUpdated();
      setMessages((prev) => [
        ...prev,
        { sender: 'ai', text: `Đã thêm ${qty} sản phẩm vào giỏ hàng của bạn!`, products: [] },
      ]);
    } catch (err) {
      alert(err.message);
    }
  };

  const handleAddAll = async (products) => {
    if (!isAuthenticated) {
      setOpen(false);
      onRequireAuth('Vui lòng đăng nhập hoặc đăng ký tài khoản để thêm sản phẩm vào giỏ hàng.');
      return;
    }
    try {
      for (const p of products) {
        await api.addToCart(userId, p.productId, qtyMap[p.productId] || 1);
      }
      if (onCartUpdated) onCartUpdated();
      setMessages((prev) => [
        ...prev,
        { sender: 'ai', text: `Đã thêm toàn bộ ${products.length} sản phẩm đề xuất vào giỏ hàng!`, products: [] },
      ]);
    } catch (err) {
      alert(err.message);
    }
  };

  if (!open) {
    return (
      <div className="chat-fab">
        {showGreeting && (
          <div className="chat-greeting">
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 6 }}>
              <span>
                <strong>MiniGo AI:</strong> Cần gợi ý đồ ăn sáng 200K giao 2h?
              </span>
              <button
                onClick={() => setShowGreeting(false)}
                style={{ border: 'none', background: 'none', padding: 0, color: '#6b7280' }}
                aria-label="Đóng lời chào"
              >
                ×
              </button>
            </div>
          </div>
        )}
        <button className="chat-fab-btn" onClick={() => setOpen(true)} title="Mở MiniGo AI">
          <Bot size={26} />
        </button>
      </div>
    );
  }

  return (
    <div className="chat-window">
      <div className="chat-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Sparkles size={18} />
          <div>
            <div style={{ fontWeight: 700, fontSize: 14 }}>MiniGo AI – Trợ lý mua sắm</div>
            <div style={{ fontSize: 11, opacity: 0.9 }}>Tư vấn · Tồn kho thực tế · Giao nhanh 2h</div>
          </div>
        </div>
        <button
          onClick={() => setOpen(false)}
          style={{ background: 'none', border: 'none', color: '#fff', padding: 4 }}
          aria-label="Thu nhỏ"
        >
          <X size={20} />
        </button>
      </div>

      <div className="chat-messages">
        {messages.map((m, idx) => (
          <div key={idx} className={m.sender === 'user' ? 'msg-user' : 'msg-ai'}>
            <div style={{ whiteSpace: 'pre-wrap' }}>{m.text}</div>

            {m.products && m.products.length > 0 && (
              <div style={{ marginTop: 8 }}>
                {m.products.map((p) => {
                  const qty = qtyMap[p.productId] || 1;
                  const price = p.effectivePrice ?? p.salePrice ?? p.price;
                  return (
                    <div key={p.productId} className="ai-rec-card">
                      {p.imageUrl && (
                        <img
                          src={resolveImageUrl(p.imageUrl)}
                          alt={p.name}
                          style={{ width: 46, height: 46, objectFit: 'contain', borderRadius: 6, flexShrink: 0 }}
                        />
                      )}
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 600, fontSize: 13 }}>{p.name}</div>
                        <div style={{ fontSize: 12, color: '#6b7280' }}>
                          {p.unit} · {p.brand || 'MiniGo'} ·{' '}
                          <span style={{ color: p.availableStock > 0 ? '#16a34a' : '#dc2626', fontWeight: 600 }}>
                            {p.availableStock > 0 ? `Còn ${p.availableStock}` : 'Hết hàng'}
                          </span>
                        </div>
                        <div style={{ color: '#16a34a', fontWeight: 700, fontSize: 13 }}>{formatVnd(price)}</div>
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                          <button
                            className="btn-outline"
                            style={{ padding: '2px 6px' }}
                            onClick={() => setQtyMap({ ...qtyMap, [p.productId]: Math.max(1, qty - 1) })}
                          >
                            <Minus size={12} />
                          </button>
                          <span style={{ fontSize: 12, minWidth: 16, textAlign: 'center' }}>{qty}</span>
                          <button
                            className="btn-outline"
                            style={{ padding: '2px 6px' }}
                            onClick={() => setQtyMap({ ...qtyMap, [p.productId]: qty + 1 })}
                          >
                            <Plus size={12} />
                          </button>
                        </div>
                        <button
                          className="btn-cta"
                          style={{ padding: '5px 8px', fontSize: 11.5 }}
                          disabled={p.availableStock <= 0}
                          onClick={() => handleAddProduct(p.productId)}
                        >
                          <ShoppingBag size={12} /> Thêm giỏ
                        </button>
                      </div>
                    </div>
                  );
                })}

                {m.products.length > 1 && (
                  <button
                    className="btn-primary"
                    style={{ width: '100%', marginTop: 8 }}
                    onClick={() => handleAddAll(m.products)}
                  >
                    Thêm tất cả ({m.products.length} món) vào giỏ hàng
                  </button>
                )}
              </div>
            )}

            {m.cartSummary && (
              <div
                style={{
                  marginTop: 8,
                  padding: 8,
                  background: '#fff',
                  borderRadius: 8,
                  border: '1px solid #bbf7d0',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <div style={{ fontSize: 12 }}>
                  <div>
                    Tạm tính ({m.cartSummary.itemCount} món):{' '}
                    <strong>{formatVnd(m.cartSummary.estimatedTotal)}</strong>
                  </div>
                </div>
                <button className="btn-cta" style={{ padding: '5px 10px', fontSize: 12 }} onClick={onGoCheckout}>
                  Thanh toán
                </button>
              </div>
            )}
          </div>
        ))}

        {loading && <div className="msg-ai">MiniGo AI đang phân tích và kiểm tra tồn kho...</div>}
      </div>

      <div className="chat-prompts">
        {SUGGESTED_PROMPTS.map((p) => (
          <button key={p} className="prompt-chip" onClick={() => sendMessage(p)}>
            {p}
          </button>
        ))}
      </div>

      <form
        className="chat-input-bar"
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage();
        }}
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Nhập nhu cầu (VD: 200K đồ ăn sáng)..."
        />
        <button type="submit" className="btn-primary" disabled={loading}>
          <Send size={16} />
        </button>
      </form>
    </div>
  );
}

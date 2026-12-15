import React, { useEffect, useState } from 'react';
import {
  ShoppingCart,
  Search,
  Store,
  Package,
  ShieldCheck,
  Zap,
  Plus,
  LogIn,
  UserPlus,
  LogOut,
  User,
  Truck,
} from 'lucide-react';
import { api, formatVnd, resolveImageUrl } from './api';
import ChatWidget from './components/ChatWidget';
import CartCheckoutView from './components/CartCheckoutView';
import { OrderTrackingView, AdminDashboardView, ShipperView } from './components/OrderTrackingAdminView';
import AuthView from './components/AuthView';
import ProductDetailModal from './components/ProductDetailModal';

const CATEGORY_EMOJI = {
  1: '🥛',
  2: '🥤',
  3: '🍜',
  4: '🥖',
  5: '🍌',
  6: '🍪',
  7: '🧻',
};

const STORAGE_KEY = 'minigo_user';

export default function App() {
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [tab, setTab] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      const u = saved ? JSON.parse(saved) : null;
      if (u?.role === 'Admin') return 'admin';
      if (u?.role === 'Shipper') return 'shipper';
    } catch {
      // ignore
    }
    return 'shop';
  });
  const [authMode, setAuthMode] = useState('login');
  const [authNotice, setAuthNotice] = useState('');

  const [stores, setStores] = useState([]);
  const [storeId, setStoreId] = useState(1);
  const [categories, setCategories] = useState([]);
  const [selectedCat, setSelectedCat] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [products, setProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [cart, setCart] = useState({ items: [], subTotal: 0, discountAmount: 0, totalAmount: 0 });
  const [errorMsg, setErrorMsg] = useState('');

  const userId = currentUser?.userId;
  const role = currentUser?.role; // Customer | Admin | Shipper

  const loadProducts = async (q = searchQuery, cat = selectedCat, st = storeId) => {
    try {
      setErrorMsg('');
      const data = await api.getProducts({ q, categoryId: cat, storeId: st });
      setProducts(data);
    } catch (err) {
      setErrorMsg(`Không kết nối được Backend ASP.NET Core (${err.message})`);
    }
  };

  const refreshCart = async (promoCode = '', uid = userId) => {
    if (!uid || role !== 'Customer') {
      setCart({ items: [], subTotal: 0, discountAmount: 0, totalAmount: 0 });
      return;
    }
    try {
      const data = await api.getCart(uid, promoCode);
      setCart(data);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    api.getCategories().then(setCategories).catch(() => {});
    api.getStores().then(setStores).catch(() => {});
  }, []);

  useEffect(() => {
    refreshCart('', userId);
  }, [userId, role]);

  useEffect(() => {
    loadProducts(searchQuery, selectedCat, storeId);
  }, [selectedCat, storeId]);

  const requireAuth = (message, targetMode = 'login') => {
    if (currentUser) return true;
    setAuthNotice(message);
    setAuthMode(targetMode);
    setTab('auth');
    return false;
  };

  const openProtectedTab = (targetTab, message) => {
    if (!requireAuth(message)) return;
    setTab(targetTab);
  };

  const handleAuthSuccess = async (user) => {
    setCurrentUser(user);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    setAuthNotice('');
    if (user.role === 'Admin') setTab('admin');
    else if (user.role === 'Shipper') setTab('shipper');
    else setTab('shop');
    await refreshCart('', user.userId);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem(STORAGE_KEY);
    setCart({ items: [], subTotal: 0, discountAmount: 0, totalAmount: 0 });
    setTab('shop');
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setTab('shop');
    loadProducts(searchQuery, selectedCat, storeId);
  };

  const handleAddToCart = async (productId, quantity = 1) => {
    if (!requireAuth('Bạn cần đăng nhập hoặc đăng ký tài khoản để thêm sản phẩm vào giỏ hàng.')) {
      setSelectedProduct(null);
      return;
    }
    if (role !== 'Customer') {
      alert('Chỉ tài khoản Khách hàng mới thực hiện mua hàng.');
      return;
    }
    try {
      await api.addToCart(userId, productId, quantity);
      await refreshCart('', userId);
      setSelectedProduct(null);
    } catch (err) {
      alert(err.message);
    }
  };

  const cartCount = (cart.items || []).reduce((sum, i) => sum + i.quantity, 0);

  return (
    <div>
      <header className="topbar">
        <div className="container topbar-inner">
          <button className="logo" onClick={() => setTab(role === 'Shipper' ? 'shipper' : 'shop')}>
            <Zap size={22} />
            <span>MiniGo</span>
            <span className="badge-2h">Giao 2H</span>
          </button>

          {role !== 'Shipper' && (
            <form className="search-box" onSubmit={handleSearchSubmit}>
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm sữa tươi, mì gói, nước ngọt ít đường..."
              />
              <button type="submit" className="btn-cta" style={{ borderRadius: 0 }}>
                <Search size={16} />
              </button>
            </form>
          )}

          <div className="nav-actions">
            {role !== 'Shipper' && (
              <select
                value={storeId}
                onChange={(e) => setStoreId(Number(e.target.value))}
                style={{
                  padding: '7px 10px',
                  borderRadius: 8,
                  border: 'none',
                  fontSize: 12.5,
                  fontWeight: 600,
                }}
                title="Chọn chi nhánh MiniGo"
              >
                {stores.length > 0 ? (
                  stores.map((s) => (
                    <option key={s.storeId} value={s.storeId}>
                      📍 {s.storeName}
                    </option>
                  ))
                ) : (
                  <option value={1}>📍 MiniGo Quận 1</option>
                )}
              </select>
            )}

            {role !== 'Shipper' && (
              <button className={`nav-btn ${tab === 'shop' ? 'active' : ''}`} onClick={() => setTab('shop')}>
                <Store size={15} /> Siêu thị
              </button>
            )}

            {(!currentUser || role === 'Customer') && (
              <>
                <button
                  className={`nav-btn ${tab === 'cart' ? 'active' : ''}`}
                  onClick={() => openProtectedTab('cart', 'Vui lòng đăng nhập hoặc đăng ký để xem giỏ hàng và thanh toán.')}
                >
                  <ShoppingCart size={15} /> Giỏ ({cartCount})
                </button>
                <button
                  className={`nav-btn ${tab === 'orders' ? 'active' : ''}`}
                  onClick={() => openProtectedTab('orders', 'Vui lòng đăng nhập hoặc đăng ký để theo dõi đơn hàng của bạn.')}
                >
                  <Package size={15} /> Đơn hàng
                </button>
              </>
            )}

            {role === 'Admin' && (
              <button className={`nav-btn ${tab === 'admin' ? 'active' : ''}`} onClick={() => setTab('admin')}>
                <ShieldCheck size={15} /> Quản trị Admin
              </button>
            )}

            {role === 'Shipper' && (
              <button className={`nav-btn ${tab === 'shipper' ? 'active' : ''}`} onClick={() => setTab('shipper')}>
                <Truck size={15} /> Giao hàng (Shipper)
              </button>
            )}

            {currentUser ? (
              <>
                <span className="nav-btn" style={{ cursor: 'default', background: 'rgba(0,0,0,0.2)' }}>
                  <User size={15} /> {currentUser.fullName} ({role})
                </span>
                <button className="nav-btn" onClick={handleLogout} title="Đăng xuất">
                  <LogOut size={15} /> Thoát
                </button>
              </>
            ) : (
              <>
                <button
                  className={`nav-btn ${tab === 'auth' && authMode === 'login' ? 'active' : ''}`}
                  onClick={() => {
                    setAuthNotice('');
                    setAuthMode('login');
                    setTab('auth');
                  }}
                >
                  <LogIn size={15} /> Đăng nhập
                </button>
                <button
                  className={`nav-btn ${tab === 'auth' && authMode === 'register' ? 'active' : ''}`}
                  onClick={() => {
                    setAuthNotice('');
                    setAuthMode('register');
                    setTab('auth');
                  }}
                  style={{ background: '#f97316' }}
                >
                  <UserPlus size={15} /> Đăng ký
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="container" style={{ paddingBottom: 90, paddingTop: 14 }}>
        {errorMsg && (
          <div className="panel" style={{ background: '#fef2f2', borderColor: '#fecaca', color: '#991b1b' }}>
            {errorMsg}
          </div>
        )}

        {tab === 'auth' && (
          <AuthView
            mode={authMode}
            onSwitchMode={setAuthMode}
            notice={authNotice}
            onAuthSuccess={handleAuthSuccess}
          />
        )}

        {tab === 'shop' && (
          <>
            <section className="hero">
              <div>
                <h1>Siêu thị mini thông minh – Giao nhanh trong 2 giờ</h1>
                <p>
                  {currentUser
                    ? `Xin chào ${currentUser.fullName}! Dùng MiniGo AI ở góc phải để gợi ý giỏ hàng 100K/200K/500K và giao nhanh 2h.`
                    : 'Đăng nhập hoặc đăng ký tài khoản để thêm sản phẩm vào giỏ hàng, đặt hàng giao nhanh 2h và theo dõi đơn.'}
                </p>
              </div>
              {(!currentUser || role === 'Customer') && (
                <button
                  className="btn-cta"
                  onClick={() =>
                    openProtectedTab('cart', 'Vui lòng đăng nhập hoặc đăng ký tài khoản để xem giỏ hàng.')
                  }
                >
                  <ShoppingCart size={16} /> Xem giỏ hàng ({formatVnd(cart.totalAmount)})
                </button>
              )}
            </section>

            <div className="categories-bar">
              <button
                className={`cat-pill ${selectedCat === '' ? 'active' : ''}`}
                onClick={() => setSelectedCat('')}
              >
                Tất cả
              </button>
              {categories.map((c) => (
                <button
                  key={c.categoryId}
                  className={`cat-pill ${selectedCat === c.categoryId ? 'active' : ''}`}
                  onClick={() => setSelectedCat(c.categoryId)}
                >
                  {CATEGORY_EMOJI[c.categoryId] || '🛒'} {c.name}
                </button>
              ))}
            </div>

            <div className="products-grid">
              {products.map((p) => {
                const hasDiscount = p.salePrice && p.salePrice < p.price;
                const discountPct = hasDiscount
                  ? Math.round(((p.price - p.salePrice) / p.price) * 100)
                  : 0;
                return (
                  <div key={p.productId} className="product-card">
                    <div
                      className="product-thumb"
                      style={{ padding: 6, cursor: 'pointer' }}
                      onClick={() => setSelectedProduct(p)}
                      title="Xem chi tiết sản phẩm"
                    >
                      {p.imageUrl ? (
                        <img
                          src={resolveImageUrl(p.imageUrl)}
                          alt={p.name}
                          style={{ width: '100%', height: '100%', objectFit: 'contain', borderRadius: 6 }}
                        />
                      ) : (
                        <span>{CATEGORY_EMOJI[p.categoryId] || '🛒'}</span>
                      )}
                      {hasDiscount && <span className="sale-badge">-{discountPct}%</span>}
                      <span className={`stock-badge ${p.availableStock > 0 ? 'stock-ok' : 'stock-out'}`}>
                        {p.availableStock > 0 ? `Còn ${p.availableStock}` : 'Hết hàng'}
                      </span>
                    </div>

                    <div className="product-meta">
                      {p.brand || 'MiniGo'} · {p.unit}
                    </div>
                    <h3
                      className="product-title"
                      style={{ cursor: 'pointer' }}
                      onClick={() => setSelectedProduct(p)}
                      title="Xem chi tiết sản phẩm"
                    >
                      {p.name}
                    </h3>

                    <div className="price-row">
                      <span className="price-now">{formatVnd(p.effectivePrice)}</span>
                      {hasDiscount && <span className="price-old">{formatVnd(p.price)}</span>}
                    </div>

                    {(!currentUser || role === 'Customer') && (
                      <button
                        className="btn-primary"
                        disabled={p.availableStock <= 0}
                        onClick={() => handleAddToCart(p.productId)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: 6,
                          opacity: p.availableStock > 0 ? 1 : 0.5,
                        }}
                      >
                        <Plus size={15} /> {p.availableStock > 0 ? 'Thêm vào giỏ' : 'Tạm hết hàng'}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </>
        )}

        {tab === 'cart' && role === 'Customer' && (
          <CartCheckoutView
            userId={userId}
            cart={cart}
            onRefreshCart={(promo) => refreshCart(promo, userId)}
            onOrderCreated={() => setTab('orders')}
          />
        )}

        {tab === 'orders' && role === 'Customer' && <OrderTrackingView userId={userId} />}

        {tab === 'admin' && role === 'Admin' && (
          <AdminDashboardView
            storeId={storeId}
            categories={categories}
            onCatalogChanged={() => loadProducts(searchQuery, selectedCat, storeId)}
          />
        )}

        {tab === 'shipper' && role === 'Shipper' && (
          <ShipperView shipperId={userId} shipperName={currentUser.fullName} />
        )}
      </main>

      <ProductDetailModal
        product={selectedProduct}
        emoji={CATEGORY_EMOJI[selectedProduct?.categoryId] || '🛒'}
        canBuy={!currentUser || role === 'Customer'}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddToCart}
      />

      {(!currentUser || role === 'Customer') && (
        <ChatWidget
          userId={userId || 0}
          storeId={storeId}
          isAuthenticated={Boolean(currentUser)}
          onRequireAuth={(msg) => requireAuth(msg)}
          onCartUpdated={() => refreshCart('', userId)}
          onGoCheckout={() =>
            openProtectedTab('cart', 'Vui lòng đăng nhập hoặc đăng ký tài khoản để thanh toán.')
          }
        />
      )}
    </div>
  );
}

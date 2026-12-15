import React, { useEffect, useState } from 'react';
import {
  Clock,
  PackageCheck,
  Truck,
  CheckCircle,
  RefreshCw,
  XCircle,
  PlusCircle,
  Boxes,
  Save,
  Pencil,
  Trash2,
} from 'lucide-react';
import { api, formatVnd, resolveImageUrl } from '../api';
import { useOrderSignalR } from '../useOrderSignalR';

const STATUS_STEPS = ['Pending', 'Confirmed', 'Preparing', 'Delivering', 'Completed'];
const STATUS_LABELS = {
  Pending: 'Chờ xác nhận',
  Confirmed: 'Đã xác nhận',
  Preparing: 'Đang đóng gói',
  Delivering: 'Đang giao hàng',
  Completed: 'Hoàn tất',
  Cancelled: 'Đã hủy',
};

export function OrderTrackingView({ userId }) {
  const [orders, setOrders] = useState([]);

  const load = () => {
    api.getUserOrders(userId).then(setOrders).catch(console.error);
  };

  useEffect(() => {
    load();
  }, [userId]);

  const realtimeConnected = useOrderSignalR({ userId, onUpdate: load });

  return (
    <div className="panel">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <h2 style={{ margin: 0 }}>Theo dõi đơn hàng & Lịch sử mua</h2>
          <span
            style={{
              fontSize: 11.5,
              fontWeight: 600,
              padding: '2px 8px',
              borderRadius: 9999,
              background: realtimeConnected ? '#dcfce7' : '#f3f4f6',
              color: realtimeConnected ? '#166534' : '#6b7280',
            }}
          >
            {realtimeConnected ? '● Realtime SignalR' : '○ Đang kết nối...'}
          </span>
        </div>
        <button className="btn-outline" onClick={load}>
          <RefreshCw size={14} /> Làm mới
        </button>
      </div>

      {orders.length === 0 ? (
        <p style={{ color: '#6b7280' }}>Bạn chưa có đơn hàng nào.</p>
      ) : (
        orders.map((o) => {
          const stepIdx = STATUS_STEPS.indexOf(o.orderStatus);
          return (
            <div
              key={o.orderId}
              style={{ border: '1px solid #e5e7eb', borderRadius: 12, padding: 14, marginBottom: 12 }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                <div>
                  <strong>Mã đơn: {o.orderCode}</strong> ·{' '}
                  <span className="badge-2h">
                    {o.is2HourDelivery
                      ? `Giao 2H (${o.estimatedDeliveryMinutes} phút)`
                      : `Dự kiến ${o.estimatedDeliveryMinutes} phút`}
                  </span>
                </div>
                <div style={{ fontWeight: 700, color: '#f97316' }}>{formatVnd(o.totalAmount)}</div>
              </div>

              <div style={{ fontSize: 13, color: '#6b7280', margin: '6px 0 12px' }}>
                Giao tới: {o.shippingAddress}, {o.ward}, {o.district} · Cửa hàng: {o.store?.storeName}
              </div>

              {o.orderStatus === 'Cancelled' ? (
                <div style={{ color: '#dc2626', fontWeight: 600, fontSize: 13 }}>Đơn hàng đã bị hủy</div>
              ) : (
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {STATUS_STEPS.map((st, idx) => {
                    const active = idx <= stepIdx;
                    return (
                      <div
                        key={st}
                        style={{
                          flex: 1,
                          minWidth: 100,
                          padding: '6px 8px',
                          borderRadius: 8,
                          fontSize: 12,
                          textAlign: 'center',
                          fontWeight: active ? 700 : 400,
                          background: active ? '#dcfce7' : '#f3f4f6',
                          color: active ? '#166534' : '#6b7280',
                        }}
                      >
                        {STATUS_LABELS[st]}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })
      )}
    </div>
  );
}

export function AdminDashboardView({ storeId, categories, onCatalogChanged }) {
  const [subTab, setSubTab] = useState('orders'); // orders | inventory
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [editMap, setEditMap] = useState({});

  const [editingId, setEditingId] = useState(null);
  const [newName, setNewName] = useState('');
  const [newBrand, setNewBrand] = useState('');
  const [newUnit, setNewUnit] = useState('Hộp');
  const [newCategoryId, setNewCategoryId] = useState(1);
  const [newPrice, setNewPrice] = useState('');
  const [newSalePrice, setNewSalePrice] = useState('');
  const [newStock, setNewStock] = useState(30);
  const [newTags, setNewTags] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newImageUrl, setNewImageUrl] = useState('');
  const [uploadingImg, setUploadingImg] = useState(false);

  const loadOrders = () => {
    api.getAllOrders().then(setOrders).catch(console.error);
  };

  const loadProducts = () => {
    api.getProducts({ storeId }).then((list) => {
      setProducts(list);
      const map = {};
      list.forEach((p) => {
        map[p.productId] = {
          price: p.price,
          salePrice: p.salePrice ?? '',
          quantity: p.availableStock,
        };
      });
      setEditMap(map);
    });
  };

  useEffect(() => {
    loadOrders();
    loadProducts();
  }, [storeId]);

  useOrderSignalR({ role: 'Admin', onUpdate: loadOrders });

  const changeStatus = async (orderId, status) => {
    await api.updateOrderStatus(orderId, status, status === 'Delivering' ? 3 : null);
    loadOrders();
  };

  const handleSaveProduct = async (productId) => {
    const row = editMap[productId];
    if (!row) return;
    await api.updateProductInventory(productId, {
      storeId,
      price: Number(row.price),
      salePrice: row.salePrice === '' ? null : Number(row.salePrice),
      quantity: Number(row.quantity),
    });
    loadProducts();
    if (onCatalogChanged) onCatalogChanged();
    alert('Đã cập nhật giá và tồn kho!');
  };

  const resetForm = () => {
    setEditingId(null);
    setNewName('');
    setNewBrand('');
    setNewUnit('Hộp');
    setNewCategoryId(1);
    setNewPrice('');
    setNewSalePrice('');
    setNewStock(30);
    setNewTags('');
    setNewDesc('');
    setNewImageUrl('');
  };

  const handleEditClick = (p) => {
    setEditingId(p.productId);
    setNewName(p.name);
    setNewBrand(p.brand || '');
    setNewUnit(p.unit);
    setNewCategoryId(p.categoryId);
    setNewPrice(p.price);
    setNewSalePrice(p.salePrice ?? '');
    setNewStock(p.availableStock);
    setNewTags(p.tags || '');
    setNewDesc(p.description || '');
    setNewImageUrl(p.imageUrl || '');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUploadImage = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImg(true);
    try {
      const res = await api.uploadProductImage(file);
      setNewImageUrl(res.imageUrl);
    } catch (err) {
      alert(err.message);
    } finally {
      setUploadingImg(false);
    }
  };

  const handleDownloadFromUrl = async () => {
    if (!newImageUrl || !newImageUrl.startsWith('http')) {
      alert('Hãy dán link ảnh bắt đầu bằng http:// hoặc https:// trước.');
      return;
    }
    setUploadingImg(true);
    try {
      const res = await api.uploadProductImageFromUrl(newImageUrl.trim());
      setNewImageUrl(res.imageUrl);
      alert('Đã tải ảnh từ link và lưu vào SQL Server!');
    } catch (err) {
      alert(err.message);
    } finally {
      setUploadingImg(false);
    }
  };

  const handleDeleteProduct = async (p) => {
    if (!window.confirm(`Bạn có chắc muốn xóa sản phẩm "${p.name}" không?`)) return;
    try {
      const res = await api.deleteProduct(p.productId);
      if (editingId === p.productId) resetForm();
      loadProducts();
      if (onCatalogChanged) onCatalogChanged();
      alert(res.message || 'Đã xóa sản phẩm!');
    } catch (err) {
      alert(err.message);
    }
  };

  const handleSubmitProduct = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.updateProduct(editingId, {
          categoryId: Number(newCategoryId),
          name: newName,
          brand: newBrand || null,
          unit: newUnit,
          price: Number(newPrice),
          salePrice: newSalePrice === '' ? null : Number(newSalePrice),
          description: newDesc || null,
          tags: newTags || newName.toLowerCase(),
          imageUrl: newImageUrl || null,
          storeId,
          quantity: Number(newStock),
        });
        alert('Đã cập nhật thông tin sản phẩm!');
      } else {
        await api.createProduct({
          categoryId: Number(newCategoryId),
          name: newName,
          brand: newBrand || null,
          unit: newUnit,
          price: Number(newPrice),
          salePrice: newSalePrice === '' ? null : Number(newSalePrice),
          description: newDesc || '',
          tags: newTags || newName.toLowerCase(),
          imageUrl: newImageUrl || null,
          initialStock: Number(newStock),
        });
        alert('Đã thêm sản phẩm mới vào hệ thống!');
      }
      resetForm();
      loadProducts();
      if (onCatalogChanged) onCatalogChanged();
    } catch (err) {
      alert(err.message);
    }
  };

  const totalRevenue = orders
    .filter((o) => o.orderStatus !== 'Cancelled')
    .reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);
  const lowStockCount = products.filter((p) => p.availableStock <= 5).length;

  return (
    <div>
      <div className="panel" style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ margin: 0 }}>Bảng điều khiển Admin</h2>
          <div style={{ fontSize: 13, color: '#6b7280' }}>
            Quản lý đơn hàng, phân công Shipper, thêm sản phẩm & cập nhật tồn kho chi nhánh
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            className={subTab === 'orders' ? 'btn-primary' : 'btn-outline'}
            onClick={() => setSubTab('orders')}
          >
            📦 Đơn hàng ({orders.length})
          </button>
          <button
            className={subTab === 'inventory' ? 'btn-primary' : 'btn-outline'}
            onClick={() => setSubTab('inventory')}
          >
            <Boxes size={14} style={{ verticalAlign: 'middle' }} /> Sản phẩm & Kho ({products.length})
          </button>
        </div>
      </div>

      <div className="form-grid" style={{ marginBottom: 16 }}>
        <div className="panel" style={{ marginBottom: 0 }}>
          <div style={{ fontSize: 12.5, color: '#6b7280' }}>Tổng đơn hàng</div>
          <div style={{ fontSize: 22, fontWeight: 700, color: '#16a34a' }}>{orders.length}</div>
        </div>
        <div className="panel" style={{ marginBottom: 0 }}>
          <div style={{ fontSize: 12.5, color: '#6b7280' }}>Doanh thu dự kiến</div>
          <div style={{ fontSize: 22, fontWeight: 700, color: '#f97316' }}>{formatVnd(totalRevenue)}</div>
        </div>
        <div className="panel" style={{ marginBottom: 0 }}>
          <div style={{ fontSize: 12.5, color: '#6b7280' }}>Sản phẩm sắp hết/hết hàng</div>
          <div style={{ fontSize: 22, fontWeight: 700, color: lowStockCount > 0 ? '#dc2626' : '#16a34a' }}>
            {lowStockCount}
          </div>
        </div>
      </div>

      {subTab === 'orders' && (
        <div className="panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <h3 style={{ margin: 0 }}>Danh sách đơn hàng</h3>
            <button className="btn-outline" onClick={loadOrders}>
              <RefreshCw size={14} /> Làm mới
            </button>
          </div>

          {orders.length === 0 ? (
            <p style={{ color: '#6b7280' }}>Chưa có đơn hàng nào trong hệ thống.</p>
          ) : (
            orders.map((o) => (
              <div
                key={o.orderId}
                style={{
                  border: '1px solid #e5e7eb',
                  borderRadius: 10,
                  padding: 12,
                  marginBottom: 10,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 10,
                }}
              >
                <div>
                  <div>
                    <strong>{o.orderCode}</strong> ·{' '}
                    <span style={{ color: o.orderStatus === 'Cancelled' ? '#dc2626' : '#16a34a', fontWeight: 600 }}>
                      {STATUS_LABELS[o.orderStatus] || o.orderStatus}
                    </span>
                  </div>
                  <div style={{ fontSize: 12.5, color: '#6b7280' }}>
                    {o.shippingAddress}, {o.ward}, {o.district} · Tổng: <strong>{formatVnd(o.totalAmount)}</strong>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {o.orderStatus === 'Pending' && (
                    <button className="btn-primary" onClick={() => changeStatus(o.orderId, 'Confirmed')}>
                      <Clock size={13} /> Xác nhận
                    </button>
                  )}
                  {o.orderStatus === 'Confirmed' && (
                    <button className="btn-primary" onClick={() => changeStatus(o.orderId, 'Preparing')}>
                      <PackageCheck size={13} /> Đóng gói
                    </button>
                  )}
                  {o.orderStatus === 'Preparing' && (
                    <button className="btn-cta" onClick={() => changeStatus(o.orderId, 'Delivering')}>
                      <Truck size={13} /> Giao Shipper Shin
                    </button>
                  )}
                  {['Pending', 'Confirmed', 'Preparing'].includes(o.orderStatus) && (
                    <button
                      className="btn-outline"
                      style={{ color: '#dc2626', borderColor: '#fecaca' }}
                      onClick={() => changeStatus(o.orderId, 'Cancelled')}
                    >
                      <XCircle size={13} /> Hủy đơn
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {subTab === 'inventory' && (
        <>
          <form className="panel" onSubmit={handleSubmitProduct}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <h3 style={{ margin: 0 }}>
                {editingId ? (
                  <>
                    <Pencil size={16} style={{ verticalAlign: 'middle' }} /> Chỉnh sửa sản phẩm #{editingId}
                  </>
                ) : (
                  <>
                    <PlusCircle size={16} style={{ verticalAlign: 'middle' }} /> Thêm sản phẩm mới
                  </>
                )}
              </h3>
              {editingId && (
                <button type="button" className="btn-outline" onClick={resetForm}>
                  Hủy sửa
                </button>
              )}
            </div>
            <div className="form-grid">
              <div className="field">
                <label>Tên sản phẩm</label>
                <input value={newName} onChange={(e) => setNewName(e.target.value)} required />
              </div>
              <div className="field">
                <label>Danh mục</label>
                <select value={newCategoryId} onChange={(e) => setNewCategoryId(e.target.value)}>
                  {categories.map((c) => (
                    <option key={c.categoryId} value={c.categoryId}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label>Thương hiệu</label>
                <input value={newBrand} onChange={(e) => setNewBrand(e.target.value)} />
              </div>
              <div className="field">
                <label>Đơn vị tính</label>
                <input value={newUnit} onChange={(e) => setNewUnit(e.target.value)} required />
              </div>
              <div className="field">
                <label>Giá gốc (VNĐ)</label>
                <input type="number" value={newPrice} onChange={(e) => setNewPrice(e.target.value)} required />
              </div>
              <div className="field">
                <label>Giá khuyến mãi (nếu có)</label>
                <input type="number" value={newSalePrice} onChange={(e) => setNewSalePrice(e.target.value)} />
              </div>
              <div className="field">
                <label>Tồn kho (Chi nhánh #{storeId})</label>
                <input type="number" value={newStock} onChange={(e) => setNewStock(e.target.value)} required />
              </div>
              <div className="field">
                <label>Tags tìm kiếm (AI/RAG)</label>
                <input value={newTags} onChange={(e) => setNewTags(e.target.value)} placeholder="VD: sữa, ăn sáng" />
              </div>
              <div className="field">
                <label>Mô tả ngắn</label>
                <input value={newDesc} onChange={(e) => setNewDesc(e.target.value)} placeholder="Mô tả sản phẩm" />
              </div>
              <div className="field">
                <label>Link ảnh (dán URL https://... hoặc dùng nút tải về)</label>
                <div style={{ display: 'flex', gap: 6 }}>
                  <input
                    value={newImageUrl}
                    onChange={(e) => setNewImageUrl(e.target.value)}
                    placeholder="https://... hoặc /images/products/..."
                  />
                  <button
                    type="button"
                    className="btn-outline"
                    onClick={handleDownloadFromUrl}
                    disabled={uploadingImg}
                    style={{ whiteSpace: 'nowrap' }}
                    title="Tải ảnh từ link ngoài về lưu vào SQL Server"
                  >
                    Lưu vào SQL
                  </button>
                </div>
              </div>
              <div className="field">
                <label>Tải ảnh từ máy tính</label>
                <input type="file" accept="image/*" onChange={handleUploadImage} disabled={uploadingImg} />
              </div>
            </div>
            {newImageUrl && (
              <div style={{ marginTop: 10, display: 'flex', alignItems: 'center', gap: 10 }}>
                <img
                  src={resolveImageUrl(newImageUrl)}
                  alt="Preview"
                  style={{ width: 64, height: 64, objectFit: 'contain', borderRadius: 8, border: '1px solid #e5e7eb' }}
                />
                <span style={{ fontSize: 12, color: '#6b7280' }}>Ảnh xem trước</span>
              </div>
            )}
            <button type="submit" className="btn-cta" style={{ marginTop: 12 }}>
              {editingId ? 'Lưu thay đổi sản phẩm' : 'Thêm sản phẩm'}
            </button>
          </form>

          <div className="panel">
            <h3 style={{ marginTop: 0 }}>Cập nhật Giá & Tồn kho (Chi nhánh #{storeId})</h3>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid #e5e7eb', textAlign: 'left' }}>
                    <th style={{ padding: 8 }}>Sản phẩm</th>
                    <th style={{ padding: 8 }}>Giá gốc</th>
                    <th style={{ padding: 8 }}>Giá KM</th>
                    <th style={{ padding: 8 }}>Tồn kho</th>
                    <th style={{ padding: 8 }}>Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((p) => {
                    const row = editMap[p.productId] || { price: p.price, salePrice: '', quantity: p.availableStock };
                    return (
                      <tr key={p.productId} style={{ borderBottom: '1px solid #f3f4f6' }}>
                        <td style={{ padding: 8 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            {p.imageUrl && (
                              <img
                                src={resolveImageUrl(p.imageUrl)}
                                alt={p.name}
                                style={{ width: 38, height: 38, objectFit: 'contain', borderRadius: 6, flexShrink: 0 }}
                              />
                            )}
                            <div>
                              <strong>{p.name}</strong>
                              <div style={{ fontSize: 11.5, color: '#6b7280' }}>{p.unit}</div>
                            </div>
                          </div>
                        </td>
                        <td style={{ padding: 8 }}>
                          <input
                            type="number"
                            value={row.price}
                            onChange={(e) =>
                              setEditMap({ ...editMap, [p.productId]: { ...row, price: e.target.value } })
                            }
                            style={{ width: 95, padding: 5, borderRadius: 6, border: '1px solid #d1d5db' }}
                          />
                        </td>
                        <td style={{ padding: 8 }}>
                          <input
                            type="number"
                            value={row.salePrice}
                            onChange={(e) =>
                              setEditMap({ ...editMap, [p.productId]: { ...row, salePrice: e.target.value } })
                            }
                            style={{ width: 95, padding: 5, borderRadius: 6, border: '1px solid #d1d5db' }}
                          />
                        </td>
                        <td style={{ padding: 8 }}>
                          <input
                            type="number"
                            value={row.quantity}
                            onChange={(e) =>
                              setEditMap({ ...editMap, [p.productId]: { ...row, quantity: e.target.value } })
                            }
                            style={{ width: 70, padding: 5, borderRadius: 6, border: '1px solid #d1d5db' }}
                          />
                        </td>
                        <td style={{ padding: 8, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                          <button className="btn-primary" onClick={() => handleSaveProduct(p.productId)} title="Lưu nhanh giá & tồn kho">
                            <Save size={13} /> Lưu
                          </button>
                          <button className="btn-outline" onClick={() => handleEditClick(p)} title="Sửa đầy đủ thông tin">
                            <Pencil size={13} /> Sửa
                          </button>
                          <button
                            className="btn-outline"
                            style={{ color: '#dc2626', borderColor: '#fecaca' }}
                            onClick={() => handleDeleteProduct(p)}
                            title="Xóa sản phẩm"
                          >
                            <Trash2 size={13} /> Xóa
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export function ShipperView({ shipperId, shipperName }) {
  const [orders, setOrders] = useState([]);

  const load = () => {
    api.getShipperOrders(shipperId).then(setOrders).catch(console.error);
  };

  useEffect(() => {
    load();
  }, [shipperId]);

  const realtimeConnected = useOrderSignalR({ role: 'Shipper', onUpdate: load });

  const handleAction = async (orderId, status) => {
    await api.updateOrderStatus(orderId, status, shipperId);
    load();
  };

  return (
    <div className="panel">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <h2 style={{ margin: 0 }}>Giao diện Shipper – {shipperName}</h2>
            <span
              style={{
                fontSize: 11.5,
                fontWeight: 600,
                padding: '2px 8px',
                borderRadius: 9999,
                background: realtimeConnected ? '#dcfce7' : '#f3f4f6',
                color: realtimeConnected ? '#166534' : '#6b7280',
              }}
            >
              {realtimeConnected ? '● Realtime SignalR' : '○ Đang kết nối...'}
            </span>
          </div>
          <div style={{ fontSize: 13, color: '#6b7280' }}>
            Nhận đơn đã đóng gói, giao đến khách trong cam kết 2 giờ và xác nhận hoàn tất
          </div>
        </div>
        <button className="btn-outline" onClick={load}>
          <RefreshCw size={14} /> Làm mới
        </button>
      </div>

      {orders.length === 0 ? (
        <p style={{ color: '#6b7280' }}>Hiện chưa có đơn nào sẵn sàng để giao.</p>
      ) : (
        orders.map((o) => (
          <div
            key={o.orderId}
            style={{
              border: '1px solid #e5e7eb',
              borderRadius: 10,
              padding: 12,
              marginBottom: 10,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 10,
            }}
          >
            <div>
              <div>
                <strong>{o.orderCode}</strong> ·{' '}
                <span className="badge-2h">
                  {o.is2HourDelivery ? `Cam kết ${o.estimatedDeliveryMinutes} phút` : `${o.estimatedDeliveryMinutes} phút`}
                </span>{' '}
                · <strong style={{ color: '#16a34a' }}>{STATUS_LABELS[o.orderStatus] || o.orderStatus}</strong>
              </div>
              <div style={{ fontSize: 13, color: '#374151', marginTop: 4 }}>
                Địa chỉ: <strong>{o.shippingAddress}, {o.ward}, {o.district}</strong>
              </div>
              <div style={{ fontSize: 12.5, color: '#6b7280' }}>
                Thanh toán: {o.paymentMethod === 'COD' ? `Thu hộ COD ${formatVnd(o.totalAmount)}` : 'Đã thanh toán Online'}
              </div>
            </div>

            <div style={{ display: 'flex', gap: 8 }}>
              {o.orderStatus === 'Preparing' && (
                <button className="btn-cta" onClick={() => handleAction(o.orderId, 'Delivering')}>
                  <Truck size={14} /> Nhận đơn đi giao
                </button>
              )}
              {o.orderStatus === 'Delivering' && (
                <button className="btn-primary" onClick={() => handleAction(o.orderId, 'Completed')}>
                  <CheckCircle size={14} /> Đã giao thành công
                </button>
              )}
            </div>
          </div>
        ))
      )}
    </div>
  );
}

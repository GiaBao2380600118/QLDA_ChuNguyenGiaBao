import React, { useState } from 'react';
import { LogIn, UserPlus, AlertCircle } from 'lucide-react';
import { api } from '../api';

export default function AuthView({ mode, onSwitchMode, notice, onAuthSuccess }) {
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  const [fullName, setFullName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await api.login(loginEmail.trim(), loginPassword);
      onAuthSuccess(user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    if (regPassword.length < 6) {
      setError('Mật khẩu phải có ít nhất 6 ký tự.');
      return;
    }
    if (regPassword !== confirmPassword) {
      setError('Mật khẩu xác nhận không khớp.');
      return;
    }

    setLoading(true);
    try {
      const user = await api.register({
        fullName: fullName.trim(),
        email: regEmail.trim(),
        phone: phone.trim(),
        password: regPassword,
      });
      onAuthSuccess(user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 460, margin: '24px auto' }}>
      {notice && (
        <div
          className="panel"
          style={{
            background: '#fef3c7',
            borderColor: '#fcd34d',
            color: '#92400e',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            fontSize: 13.5,
          }}
        >
          <AlertCircle size={18} style={{ flexShrink: 0 }} />
          <span>{notice}</span>
        </div>
      )}

      <div className="panel" style={{ padding: 22 }}>
        <div style={{ display: 'flex', gap: 8, marginBottom: 18 }}>
          <button
            type="button"
            className={mode === 'login' ? 'btn-primary' : 'btn-outline'}
            style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
            onClick={() => {
              setError('');
              onSwitchMode('login');
            }}
          >
            <LogIn size={15} /> Đăng nhập
          </button>
          <button
            type="button"
            className={mode === 'register' ? 'btn-primary' : 'btn-outline'}
            style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
            onClick={() => {
              setError('');
              onSwitchMode('register');
            }}
          >
            <UserPlus size={15} /> Đăng ký
          </button>
        </div>

        {error && (
          <div
            style={{
              background: '#fef2f2',
              border: '1px solid #fecaca',
              color: '#991b1b',
              padding: '9px 12px',
              borderRadius: 8,
              fontSize: 13,
              marginBottom: 12,
            }}
          >
            {error}
          </div>
        )}

        {mode === 'login' ? (
          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h2 style={{ margin: 0, fontSize: 19 }}>Đăng nhập MiniGo</h2>

            <div className="field">
              <label>Email</label>
              <input
                type="email"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="VD: an.nguyen@minigo.vn"
                required
              />
            </div>

            <div className="field">
              <label>Mật khẩu</label>
              <input
                type="password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="Nhập mật khẩu"
                required
              />
            </div>

            <button
              type="submit"
              className="btn-cta"
              style={{ justifyContent: 'center', padding: 11, marginTop: 4 }}
              disabled={loading}
            >
              {loading ? 'Đang đăng nhập...' : 'Đăng nhập'}
            </button>

            <div style={{ fontSize: 12.5, color: '#374151', background: '#f9fafb', padding: 12, borderRadius: 10, border: '1px solid #e5e7eb' }}>
              <div style={{ fontWeight: 700, marginBottom: 8 }}>Tài khoản test nhanh (bấm để tự điền):</div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
                <button
                  type="button"
                  className="btn-outline"
                  style={{ fontSize: 12, padding: '5px 9px' }}
                  onClick={() => {
                    setLoginEmail('an.nguyen@minigo.vn');
                    setLoginPassword('123456');
                  }}
                >
                  👤 Khách (Bin)
                </button>
                <button
                  type="button"
                  className="btn-outline"
                  style={{ fontSize: 12, padding: '5px 9px' }}
                  onClick={() => {
                    setLoginEmail('admin@minigo.vn');
                    setLoginPassword('123456');
                  }}
                >
                  🛡️ Admin (Chu Nguyễn Gia Bảo)
                </button>
                <button
                  type="button"
                  className="btn-outline"
                  style={{ fontSize: 12, padding: '5px 9px' }}
                  onClick={() => {
                    setLoginEmail('shipper1@minigo.vn');
                    setLoginPassword('123');
                  }}
                >
                  🚚 Shipper (Shin)
                </button>
              </div>
              <div style={{ fontSize: 11.5, color: '#6b7280', lineHeight: 1.6 }}>
                • Khách (<strong>Bin</strong>): <strong>an.nguyen@minigo.vn</strong> / <strong>123456</strong>
                <br />
                • Admin (<strong>Chu Nguyễn Gia Bảo</strong>): <strong>admin@minigo.vn</strong> / <strong>123456</strong>
                <br />
                • Shipper (<strong>Shin</strong>): <strong>shipper1@minigo.vn</strong> / <strong>123</strong>
              </div>
            </div>

            <div style={{ textAlign: 'center', fontSize: 13 }}>
              Chưa có tài khoản?{' '}
              <button
                type="button"
                onClick={() => {
                  setError('');
                  onSwitchMode('register');
                }}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#16a34a',
                  fontWeight: 700,
                  padding: 0,
                }}
              >
                Đăng ký ngay
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h2 style={{ margin: 0, fontSize: 19 }}>Đăng ký tài khoản mới</h2>

            <div className="field">
              <label>Họ và tên</label>
              <input
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="VD: Nguyễn Minh Anh"
                required
              />
            </div>

            <div className="field">
              <label>Email</label>
              <input
                type="email"
                value={regEmail}
                onChange={(e) => setRegEmail(e.target.value)}
                placeholder="email@domain.com"
                required
              />
            </div>

            <div className="field">
              <label>Số điện thoại</label>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="09xxxxxxxx"
                required
              />
            </div>

            <div className="field">
              <label>Mật khẩu</label>
              <input
                type="password"
                value={regPassword}
                onChange={(e) => setRegPassword(e.target.value)}
                placeholder="Tối thiểu 6 ký tự"
                required
              />
            </div>

            <div className="field">
              <label>Xác nhận mật khẩu</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Nhập lại mật khẩu"
                required
              />
            </div>

            <button
              type="submit"
              className="btn-cta"
              style={{ justifyContent: 'center', padding: 11, marginTop: 4 }}
              disabled={loading}
            >
              {loading ? 'Đang tạo tài khoản...' : 'Tạo tài khoản & Mua sắm'}
            </button>

            <div style={{ textAlign: 'center', fontSize: 13 }}>
              Đã có tài khoản?{' '}
              <button
                type="button"
                onClick={() => {
                  setError('');
                  onSwitchMode('login');
                }}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#16a34a',
                  fontWeight: 700,
                  padding: 0,
                }}
              >
                Đăng nhập
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

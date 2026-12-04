import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import {
  CapIcon,
  CardIdIcon,
  LockIcon,
  EyeIcon,
  EyeOffIcon,
  ArrowRightIcon,
  SearchIcon,
} from '../components/Icons';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPass, setShowPass] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!username.trim() || !password) {
      setError('Vui lòng nhập đầy đủ mã số sinh viên / email và mật khẩu.');
      return;
    }
    setLoading(true);
    try {
      const user = await login(username.trim(), password);
      toast.success(`Chào mừng, ${user.fullName || user.username}!`);
      if (user.role === 'Admin' || user.role === 'Staff') {
        navigate('/admin', { replace: true });
      } else {
        navigate('/', { replace: true });
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Đăng nhập thất bại. Vui lòng kiểm tra lại thông tin.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };



  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#f3f6fb',
        padding: '2rem 1.25rem',
      }}
    >
      {/* Main Login Card */}
      <div
        className="fade-in"
        style={{
          width: '100%',
          maxWidth: '460px',
          background: '#ffffff',
          borderRadius: '18px',
          boxShadow: '0 12px 36px rgba(15, 23, 42, 0.07)',
          border: '1px solid #e2e8f0',
          borderTop: '5px solid #005b96',
          padding: '2.5rem 2.25rem',
        }}
      >
        {/* Header Icon & Title */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div
            style={{
              width: '56px',
              height: '56px',
              borderRadius: '50%',
              background: '#eff6ff',
              border: '1px solid #dbeafe',
              color: '#005b96',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 1.15rem',
            }}
          >
            <CapIcon size={28} />
          </div>

          <h1
            style={{
              fontSize: '1.5rem',
              fontWeight: 800,
              color: '#0f172a',
              letterSpacing: '-0.02em',
              marginBottom: '0.4rem',
            }}
          >
            Đăng nhập Hệ thống EduPortal
          </h1>
          <p
            style={{
              color: '#64748b',
              fontSize: '0.875rem',
              fontWeight: 400,
            }}
          >
            Cổng Đào tạo, Quản lý Học vụ &amp; Quản trị trực tuyến
          </p>
        </div>

        {error && (
          <div
            style={{
              padding: '0.75rem 1rem',
              background: '#fef2f2',
              border: '1px solid #fecaca',
              borderRadius: '8px',
              color: '#b91c1c',
              fontSize: '0.85rem',
              marginBottom: '1.25rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
            }}
          >
            <span>⚠️</span>
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {/* Username / MSSV / Email */}
          <div className="form-group">
            <label
              htmlFor="login-username"
              style={{
                fontSize: '0.85rem',
                fontWeight: 600,
                color: '#334155',
              }}
            >
              Tài khoản / MSSV / Email <span style={{ color: '#ef4444' }}>*</span>
            </label>
            <div className="input-with-icon">
              <span className="input-icon-left">
                <CardIdIcon size={18} />
              </span>
              <input
                id="login-username"
                type="text"
                className="form-control has-left-icon"
                placeholder="admin, mã sinh viên (22A010001) hoặc email..."
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
                autoFocus
                style={{
                  height: '46px',
                  borderRadius: '10px',
                  borderColor: '#cbd5e1',
                  fontSize: '0.9rem',
                }}
              />
            </div>
          </div>

          {/* Password */}
          <div className="form-group">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label
                htmlFor="login-password"
                style={{
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  color: '#334155',
                }}
              >
                Mật khẩu <span style={{ color: '#ef4444' }}>*</span>
              </label>
              <a
                href="#forgot"
                onClick={(e) => {
                  e.preventDefault();
                  toast('Vui lòng liên hệ Phòng Đào tạo (PĐT-804) hoặc IT Support để đặt lại mật khẩu.', { icon: 'ℹ️' });
                }}
                style={{
                  fontSize: '0.825rem',
                  color: '#005b96',
                  fontWeight: 500,
                }}
              >
                Quên mật khẩu?
              </a>
            </div>
            <div className="input-with-icon">
              <span className="input-icon-left">
                <LockIcon size={18} />
              </span>
              <input
                id="login-password"
                type={showPass ? 'text' : 'password'}
                className="form-control has-left-icon has-right-icon"
                placeholder="Nhập mật khẩu tài khoản"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                style={{
                  height: '46px',
                  borderRadius: '10px',
                  borderColor: '#cbd5e1',
                  fontSize: '0.9rem',
                }}
              />
              <button
                type="button"
                className="input-icon-right"
                onClick={() => setShowPass(!showPass)}
                title={showPass ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
              >
                {showPass ? <EyeOffIcon size={18} /> : <EyeIcon size={18} />}
              </button>
            </div>
          </div>

          {/* Submit button */}
          <button
            type="submit"
            className="btn btn-primary btn-w-full"
            disabled={loading}
            style={{
              height: '48px',
              borderRadius: '10px',
              fontSize: '0.95rem',
              fontWeight: 700,
              background: '#005b96',
              borderColor: '#005b96',
              marginTop: '0.5rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
            }}
          >
            {loading ? (
              <>
                <span className="spinner"></span>
                <span>Đang xử lý...</span>
              </>
            ) : (
              <>
                <span>Đăng nhập</span>
                <ArrowRightIcon size={18} />
              </>
            )}
          </button>
        </form>

        {/* Guest Search Link */}
        <div style={{ textAlign: 'center', marginTop: '1.75rem' }}>
          <Link
            to="/search"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.45rem',
              color: '#005b96',
              fontWeight: 600,
              fontSize: '0.875rem',
            }}
          >
            <SearchIcon size={16} />
            <span>Khách tra cứu MSSV</span>
          </Link>
        </div>



        {/* Support note */}
        <div
          style={{
            textAlign: 'center',
            marginTop: '1.5rem',
            fontSize: '0.78rem',
            color: '#64748b',
          }}
        >
          Hỗ trợ kỹ thuật: <strong>1900 6868</strong> • it-support@uni.edu.vn
        </div>
      </div>
    </div>
  );
}

import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    toast.success('Đã đăng xuất!');
    navigate('/login');
  };

  const initials = user?.fullName
    ? user.fullName.split(' ').slice(-2).map(w => w[0]).join('').toUpperCase()
    : (user?.username?.[0] || '?').toUpperCase();

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        {/* Brand */}
        <NavLink to="/" className="navbar-brand" style={{ textDecoration: 'none' }}>
          <div className="logo">🎓</div>
          <span>Tra Cứu MSSV</span>
        </NavLink>

        {/* Nav links */}
        <div className="navbar-nav">
          <NavLink
            to="/search"
            className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
          >
            🔍 Tra Cứu
          </NavLink>

          {user && (
            <NavLink
              to="/"
              end
              className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
            >
              📊 Dashboard
            </NavLink>
          )}

          {isAdmin && (
            <NavLink
              to="/admin"
              className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
            >
              ⚙️ Quản Trị
            </NavLink>
          )}
        </div>

        {/* User area */}
        <div className="navbar-user">
          {user ? (
            <>
              <div style={{ textAlign: 'right', display: 'none' }} className="hide-mobile">
                <div style={{ fontSize: '0.8rem', fontWeight: 600 }}>{user.fullName || user.username}</div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{user.role}</div>
              </div>
              <div className="user-avatar" title={user.fullName || user.username}>
                {initials}
              </div>
              <button
                className="btn btn-secondary btn-sm"
                onClick={handleLogout}
              >
                Đăng xuất
              </button>
            </>
          ) : (
            <NavLink to="/login" className="btn btn-primary btn-sm">
              Đăng nhập
            </NavLink>
          )}
        </div>
      </div>
    </nav>
  );
}

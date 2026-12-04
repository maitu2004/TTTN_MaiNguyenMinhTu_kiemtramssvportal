/**
 * AdminLayout - Layout chuyên dụng cho trang Quản trị viên
 * Sidebar: 7 mục chính + submenu Học vụ
 * Topbar: Chọn học kỳ, tìm nhanh MSSV, tên admin + badge, avatar dropdown
 */
import { useState, useEffect, useRef } from 'react';
import { NavLink, useNavigate, useLocation, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';
import {
  CapIcon, UserIcon, UsersIcon, LayersIcon, BookOpenIcon,
  ShieldIcon, ClipboardIcon, LogoutIcon, SearchIcon, KeyIcon,
  HistoryIcon, ChevronDownIcon, LockIcon,
} from './Icons';

const sidebarItems = [
  { to: '/admin', label: 'Tổng quan', icon: CapIcon, end: true },
  { to: '/admin/structure', label: 'Khoa - Ngành - Lớp', icon: LayersIcon },
  { to: '/admin/students', label: 'Sinh viên', icon: UsersIcon },
  { to: '/admin/accounts', label: 'Tài khoản', icon: KeyIcon },
  {
    label: 'Học vụ', icon: BookOpenIcon, submenu: [
      { to: '/admin/academics/courses', label: 'Học phần' },
      { to: '/admin/academics/course-classes', label: 'Lớp học phần' },
      { to: '/admin/academics/registration', label: 'Đăng ký học phần' },
      { to: '/admin/academics/exams', label: 'Lịch thi' },
      { to: '/admin/academics/attendance', label: 'Điểm danh' },
      { to: '/admin/academics/grades', label: 'Nhập điểm' },
    ]
  },
  { to: '/admin/approvals', label: 'Quản trị & Duyệt', icon: ShieldIcon },
  { to: '/admin/audit-logs', label: 'Nhật ký thao tác', icon: ClipboardIcon },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Học vụ submenu toggle
  const [academicsOpen, setAcademicsOpen] = useState(
    location.pathname.startsWith('/admin/academics')
  );

  // Avatar dropdown
  const [avatarMenuOpen, setAvatarMenuOpen] = useState(false);
  const avatarRef = useRef(null);

  // Semester select
  const [semesters, setSemesters] = useState([]);
  const [currentSemester, setCurrentSemester] = useState('');

  // Quick search
  const [quickSearch, setQuickSearch] = useState('');

  useEffect(() => {
    api.get('/admin/semesters').then(res => {
      const data = res.data?.data || res.data || [];
      setSemesters(Array.isArray(data) ? data : []);
      const active = (Array.isArray(data) ? data : []).find(s => s.IsActive);
      if (active) setCurrentSemester(active.HocKyId || active.Id || '');
    }).catch(() => {});
  }, []);

  // Close avatar menu on outside click
  useEffect(() => {
    const handler = (e) => {
      if (avatarRef.current && !avatarRef.current.contains(e.target)) {
        setAvatarMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Auto expand Học vụ submenu when navigating into it
  useEffect(() => {
    if (location.pathname.startsWith('/admin/academics')) {
      setAcademicsOpen(true);
    }
  }, [location.pathname]);

  const handleLogout = async () => {
    await logout();
    toast.success('Đã đăng xuất thành công!');
    navigate('/login');
  };

  const handleQuickSearch = (e) => {
    e.preventDefault();
    if (quickSearch.trim()) {
      navigate(`/admin/students?search=${encodeURIComponent(quickSearch.trim())}`);
      setQuickSearch('');
    }
  };

  const adminName = user?.fullName || 'Quản trị viên hệ thống';

  return (
    <div className="admin-shell">
      {/* ─── Sidebar ─── */}
      <aside className="admin-sidebar">
        <div className="sidebar-brand">
          <div className="brand-icon-box"><CapIcon size={20} /></div>
          <div className="brand-title-wrap">
            <span className="brand-title">EduPortal</span>
            <span className="brand-sub">QUẢN TRỊ VIÊN</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          {sidebarItems.map((item, idx) => {
            if (item.submenu) {
              // Học vụ group
              const isSubmenuActive = location.pathname.startsWith('/admin/academics');
              return (
                <div key={idx} className="nav-group">
                  <button
                    className={`nav-item nav-group-toggle ${isSubmenuActive ? 'active' : ''}`}
                    onClick={() => setAcademicsOpen(p => !p)}
                  >
                    <span className="nav-icon"><item.icon size={18} /></span>
                    <span>{item.label}</span>
                    <ChevronDownIcon
                      size={14}
                      className={`nav-chevron ${academicsOpen ? 'open' : ''}`}
                    />
                  </button>
                  {academicsOpen && (
                    <div className="nav-submenu">
                      {item.submenu.map(sub => (
                        <NavLink
                          key={sub.to}
                          to={sub.to}
                          className={({ isActive }) => `nav-sub-item ${isActive ? 'active' : ''}`}
                        >
                          <span>{sub.label}</span>
                        </NavLink>
                      ))}
                    </div>
                  )}
                </div>
              );
            }

            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              >
                <span className="nav-icon"><Icon size={18} /></span>
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div style={{ padding: '1rem 1.25rem', borderTop: '1px solid var(--border-light)' }}>
          <button onClick={handleLogout} className="admin-sidebar-logout">
            <LogoutIcon size={17} />
            <span>Đăng xuất</span>
          </button>
        </div>
      </aside>

      {/* ─── Main ─── */}
      <div className="admin-main">
        {/* Topbar */}
        <header className="admin-topbar">
          <div className="topbar-left">
            {/* Semester select */}
            <div className="admin-semester-select">
              <span className="dot" style={{ background: '#10b981' }}></span>
              <select
                value={currentSemester}
                onChange={(e) => setCurrentSemester(e.target.value)}
              >
                {semesters.length === 0 && <option value="">HỌC KỲ 1 • 2024–2025</option>}
                {semesters.map(s => (
                  <option key={s.HocKyId || s.Id} value={s.HocKyId || s.Id}>
                    {s.TenHocKy || `HK${s.HocKy} • ${s.NamHoc}`}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="topbar-right">
            {/* Quick search */}
            <form onSubmit={handleQuickSearch} className="admin-quick-search">
              <SearchIcon size={14} />
              <input
                type="text"
                placeholder="Tìm MSSV / tên sinh viên..."
                value={quickSearch}
                onChange={(e) => setQuickSearch(e.target.value)}
              />
            </form>

            {/* Admin name + badge */}
            <div className="admin-user-info">
              <span className="admin-user-name">{adminName}</span>
              <span className="admin-role-badge">Quản trị viên</span>
            </div>

            {/* Avatar + dropdown */}
            <div className="admin-avatar-wrapper" ref={avatarRef}>
              <button
                className="admin-avatar-btn"
                onClick={() => setAvatarMenuOpen(p => !p)}
              >
                <div className="admin-avatar">
                  {adminName.charAt(0).toUpperCase()}
                </div>
              </button>
              {avatarMenuOpen && (
                <div className="admin-avatar-menu">
                  <button onClick={() => { setAvatarMenuOpen(false); toast('Chức năng đổi mật khẩu đang phát triển'); }}>
                    <LockIcon size={15} />
                    <span>Đổi mật khẩu</span>
                  </button>
                  <button onClick={() => { setAvatarMenuOpen(false); toast('Chức năng lịch sử đăng nhập đang phát triển'); }}>
                    <HistoryIcon size={15} />
                    <span>Lịch sử đăng nhập</span>
                  </button>
                  <div className="avatar-menu-divider" />
                  <button onClick={handleLogout} className="avatar-menu-danger">
                    <LogoutIcon size={15} />
                    <span>Đăng xuất</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="admin-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

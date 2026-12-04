import { useState } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import {
  CapIcon,
  UserIcon,
  CalendarIcon,
  ExamIcon,
  StarIcon,
  CheckBadgeIcon,
  ShieldIcon,
  LogoutIcon,
  SearchIcon,
  BellIcon,
} from './Icons';

export default function PortalLayout({ children }) {
  const { user, logout, isAdmin, isStaff } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await logout();
    toast.success('Đã đăng xuất thành công!');
    navigate('/login');
  };

  const navLinks = [
    { to: '/', label: 'Tổng quan', icon: CapIcon, end: true },
    { to: '/profile', label: 'Thông tin cá nhân', icon: UserIcon },
    { to: '/schedule', label: 'Lịch học trong tuần', icon: CalendarIcon },
    { to: '/grades', label: 'Điểm thi & Bảng điểm', icon: StarIcon },
    { to: '/exams', label: 'Lịch thi học kỳ', icon: ExamIcon },
    { to: '/graduation', label: 'Điều kiện tốt nghiệp', icon: CheckBadgeIcon },
  ];

  if (isAdmin || isStaff) {
    navLinks.push({ to: '/admin', label: 'Quản trị & Duyệt', icon: ShieldIcon });
  }

  const studentDisplayId = user?.studentId || '2021604928';
  const studentDisplayName = user?.fullName || 'Nguyễn Văn An';

  return (
    <div className="app-shell">
      {/* Left Sidebar */}
      <aside className="app-sidebar">
        {/* Brand header */}
        <div className="sidebar-brand">
          <div className="brand-icon-box">
            <CapIcon size={20} />
          </div>
          <div className="brand-title-wrap">
            <span className="brand-title">EduPortal</span>
            <span className="brand-sub">CỔNG SINH VIÊN</span>
          </div>
        </div>

        {/* Navigation list */}
        <nav className="sidebar-nav">
          {navLinks.map((item) => {
            const Icon = item.icon;
            const isActive = item.end
              ? location.pathname === item.to
              : location.pathname.startsWith(item.to);

            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={`nav-item ${isActive ? 'active' : ''}`}
              >
                <span className="nav-icon">
                  <Icon size={18} />
                </span>
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Sidebar Footer Logout Button */}
        <div style={{ padding: '1rem 1.25rem', borderTop: '1px solid var(--border-light)' }}>
          <button
            onClick={handleLogout}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.65rem',
              width: '100%',
              background: 'transparent',
              border: 'none',
              color: '#dc2626',
              fontWeight: 600,
              fontSize: '0.875rem',
              cursor: 'pointer',
              padding: '0.5rem 0',
              transition: 'var(--transition)',
            }}
          >
            <LogoutIcon size={17} />
            <span>Đăng xuất</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="app-main">
        {/* Topbar matching EduPortal */}
        <header className="app-topbar">
          <div className="topbar-left">
            <div className="term-badge">
              <span className="dot"></span>
              <span>HỌC KỲ 1 • 2024–2025</span>
            </div>
          </div>

          <div className="topbar-right">
            {/* Quick public search */}
            <div
              className="topbar-search"
              onClick={() => navigate('/search')}
              title="Tra cứu công khai MSSV"
            >
              <SearchIcon size={14} />
              <span>Tra cứu công khai</span>
            </div>

            {/* User display badge */}
            <div
              onClick={() => navigate('/profile')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.45rem',
                fontSize: '0.825rem',
                color: 'var(--text-secondary)',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#005b96' }}></span>
              <span>{studentDisplayName}</span>
              <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>(MSSV: {studentDisplayId})</span>
            </div>

            {/* Quick topbar logout */}
            <button
              onClick={handleLogout}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.35rem',
                background: 'transparent',
                border: 'none',
                color: '#dc2626',
                fontWeight: 600,
                fontSize: '0.825rem',
                cursor: 'pointer',
                padding: '0.35rem 0.65rem',
                borderRadius: '6px',
              }}
              title="Đăng xuất"
            >
              <LogoutIcon size={15} />
              <span>Đăng xuất</span>
            </button>

            {/* Profile Avatar */}
            <div
              onClick={() => navigate('/profile')}
              style={{
                width: '34px',
                height: '34px',
                borderRadius: '50%',
                background: '#005b96',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                fontWeight: 700,
                fontSize: '0.85rem',
              }}
              title="Xem hồ sơ cá nhân"
            >
              <UserIcon size={16} />
            </div>
          </div>
        </header>

        {/* Page Content View */}
        <main className="page-container">{children}</main>
      </div>
    </div>
  );
}

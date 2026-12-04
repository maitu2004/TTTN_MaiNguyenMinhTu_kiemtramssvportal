import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../services/api';
import './admin/AdminConsole.css';

import AdminStudentsPage from './admin/AdminStudentsPage';
import AdminAccountsPage from './admin/AdminAccountsPage';
import AdminStructurePage from './admin/AdminStructurePage';

import {
  BookOpenIcon,
  UsersIcon,
  CapIcon,
  CalendarIcon,
  ClipboardIcon,
  SettingsIcon,
  BellIcon,
  SearchIcon,
  ChevronDownIcon,
  DownloadIcon,
  LayersIcon,
  CheckBadgeIcon,
  AlertTriangleIcon,
  ShieldIcon,
  LockIcon,
  UnlockIcon,
  RefreshIcon,
  LogoutIcon,
  PlusIcon,
  TrashIcon,
  EditIcon,
} from '../components/Icons';

export default function AdminPage() {
  const { user: currentUser, logout } = useAuth();
  const navigate = useNavigate();

  // Active top-level navigation tab
  // 'overview' | 'users' | 'structure' | 'schedule' | 'evaluation' | 'settings'
  const [activeTab, setActiveTab] = useState('overview');

  // Sub-tabs for tabs that have nested sections
  const [userSubTab, setUserSubTab] = useState('students'); // 'students' | 'accounts' | 'lecturers'
  const [evalSubTab, setEvalSubTab] = useState('mos'); // 'mos' | 'grades' | 'drl'
  const [scheduleSubTab, setScheduleSubTab] = useState('exam'); // 'timetable' | 'exam'
  const [settingsSubTab, setSettingsSubTab] = useState('logs'); // 'logs' | 'db'

  // Profile dropdown & notification popover
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showNotifMenu, setShowNotifMenu] = useState(false);
  const [timeFilter, setTimeFilter] = useState('Tháng này');
  const [showTimeDropdown, setShowTimeDropdown] = useState(false);

  // Global search input in top bar
  const [topSearch, setTopSearch] = useState('');

  // Overview data from API
  const [overviewData, setOverviewData] = useState(null);
  const [loadingOverview, setLoadingOverview] = useState(true);

  // Pending MOS certifications (Interactive workflow)
  const [pendingMOS, setPendingMOS] = useState([
    { id: '1', name: 'Nguyễn Phương Anh', mssv: 'SV2021118', cert: 'MOS 2019 (Word, Excel, PowerPoint)', date: '12/11/2026', status: 'Chờ duyệt' },
    { id: '2', name: 'Vũ Đức Trọng', mssv: 'SV2021089', cert: 'MOS 2016 Specialist', date: '11/11/2026', status: 'Chờ duyệt' },
    { id: '3', name: 'Phan Mỹ Linh', mssv: 'SV2021442', cert: 'MOS Expert Excel', date: '10/11/2026', status: 'Chờ duyệt' },
    { id: '4', name: 'Hoàng Quốc Bảo', mssv: 'SV2022105', cert: 'MOS Associate 2019', date: '09/11/2026', status: 'Chờ duyệt' },
  ]);

  // Exam schedules sample dataset
  const [examList, setExamList] = useState([
    { id: 'EX101', course: 'Lập trình Web nâng cao (IT401)', date: '25/11/2026', shift: 'Ca 2 (09:30 - 11:00)', room: 'A2-304', students: 48, status: 'Đã xếp lịch' },
    { id: 'EX102', course: 'Cơ sở dữ liệu nâng cao (IT302)', date: '26/11/2026', shift: 'Ca 1 (07:30 - 09:00)', room: 'B1-102', students: 52, status: 'Đã xếp lịch' },
    { id: 'EX103', course: 'Phân tích thiết kế hệ thống (IT405)', date: '28/11/2026', shift: 'Ca 3 (13:30 - 15:00)', room: 'C3-201', students: 40, status: 'Chờ duyệt phòng' },
    { id: 'EX104', course: 'Kinh tế vi mô (EC201)', date: '30/11/2026', shift: 'Ca 2 (09:30 - 11:00)', room: 'Hội trường A', students: 120, status: 'Đã xếp lịch' },
  ]);

  // Lecturer list
  const [lecturers] = useState([
    { id: 'GV001', name: 'TS. Nguyễn Văn Hùng', email: 'hung.nv@edu.vn', faculty: 'Công nghệ thông tin', phone: '0912.345.678', courses: 4 },
    { id: 'GV002', name: 'ThS. Trần Thị Mai', email: 'mai.tt@edu.vn', faculty: 'Kinh tế & Quản trị', phone: '0988.123.456', courses: 3 },
    { id: 'GV003', name: 'PGS. TS. Lê Hoàng Long', email: 'long.lh@edu.vn', faculty: 'Điện tử Viễn thông', phone: '0903.999.888', courses: 5 },
    { id: 'GV004', name: 'TS. Vũ Thu Hương', email: 'huong.vt@edu.vn', faculty: 'Ngoại ngữ & Sư phạm', phone: '0977.654.321', courses: 4 },
  ]);

  // Fetch overview data
  useEffect(() => {
    api.get('/admin/overview')
      .then(res => {
        setOverviewData(res.data?.data || res.data);
      })
      .catch(() => {})
      .finally(() => setLoadingOverview(false));
  }, []);

  // MOS Approval Handlers
  const handleApproveMOS = (id, name) => {
    setPendingMOS(prev => prev.filter(item => item.id !== id));
    toast.success(`Đã phê duyệt chứng chỉ MOS cho sinh viên ${name}!`);
  };

  const handleRejectMOS = (id, name) => {
    setPendingMOS(prev => prev.filter(item => item.id !== id));
    toast.error(`Đã từ chối hồ sơ chứng chỉ của sinh viên ${name}.`);
  };

  const handleApproveAllMOS = () => {
    if (pendingMOS.length === 0) {
      toast('Không còn hồ sơ nào đang chờ duyệt.', { icon: 'ℹ️' });
      return;
    }
    const count = pendingMOS.length;
    setPendingMOS([]);
    toast.success(`Đã phê duyệt thành công toàn bộ ${count} hồ sơ MOS!`);
  };

  // Export Overview Summary Report to CSV
  const handleExportReport = () => {
    const summary = [
      ['BÁO CÁO TỔNG QUAN HỆ THỐNG EDUPORTAL'],
      ['Thời điểm xuất báo cáo', new Date().toLocaleString('vi-VN')],
      ['Niên khóa / Kỳ', 'Năm học 2026 - Học kỳ 1'],
      [],
      ['CHỈ SỐ TỔNG HỢP', 'GIÁ TRỊ', 'TĂNG TRƯỞNG'],
      ['Tổng sinh viên', '24,592', '+1.2%'],
      ['Tổng giảng viên', '1,204', '+0.5%'],
      ['Khóa học đang mở', '8,430', '-2.4%'],
      ['Tỷ lệ đóng học phí', '92.5%', '+4.1%'],
      [],
      ['QUY MÔ THEO KHOA', 'SỐ LƯỢNG SINH VIÊN'],
      ['Công nghệ thông tin', '6,850'],
      ['Kinh tế & Quản trị', '7,420'],
      ['Ngoại ngữ', '4,120'],
      ['Cơ khí - Chế tạo', '2,850'],
      ['Điện - Điện tử', '3,920'],
      ['Luật Kinh tế', '1,840'],
    ];

    const csvContent = summary.map(r => r.map(c => `"${c}"`).join(',')).join('\n');
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Bao_Cao_Tong_Quan_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Đã tải xuống báo cáo tổng quan hệ thống!');
  };

  // Bar chart data matching screenshot visual styling
  const facultyBars = [
    { name: 'CNTT', fullName: 'Khoa Công nghệ thông tin', count: 6850, percent: 82, color: '#2563eb' },
    { name: 'Kinh tế', fullName: 'Khoa Kinh tế & QTKD', count: 7420, percent: 92, color: '#6366f1' },
    { name: 'Ngoại ngữ', fullName: 'Khoa Ngoại ngữ', count: 4120, percent: 52, color: '#06b6d4' },
    { name: 'Cơ khí', fullName: 'Khoa Cơ khí - Chế tạo', count: 2850, percent: 36, color: '#334155' },
    { name: 'Điện - ĐTVT', fullName: 'Khoa Điện tử Viễn thông', count: 3920, percent: 48, color: '#0284c7' },
    { name: 'Luật', fullName: 'Khoa Luật Kinh tế', count: 1840, percent: 24, color: '#0d9488' },
  ];

  return (
    <div className="admin-layout">
      {/* ============================================================
          LEFT SIDEBAR (Dark Slate Theme)
          ============================================================ */}
      <aside className="admin-sidebar">
        {/* Sidebar Brand Header */}
        <div className="admin-sidebar-header">
          <div className="admin-logo-box">
            <BookOpenIcon size={20} />
          </div>
          <div className="admin-brand-text">
            <span className="admin-brand-title">EduPortal</span>
            <span className="admin-brand-subtitle">ADMIN CONSOLE</span>
          </div>
        </div>

        {/* Sidebar Navigation */}
        <nav className="admin-nav">
          <button
            onClick={() => setActiveTab('overview')}
            className={`admin-nav-item ${activeTab === 'overview' ? 'active' : ''}`}
          >
            <span className="admin-nav-icon"><LayersIcon size={18} /></span>
            <span>Tổng quan</span>
          </button>

          <button
            onClick={() => setActiveTab('users')}
            className={`admin-nav-item ${activeTab === 'users' ? 'active' : ''}`}
          >
            <span className="admin-nav-icon"><UsersIcon size={18} /></span>
            <span>Quản lý Người dùng</span>
          </button>

          <button
            onClick={() => setActiveTab('structure')}
            className={`admin-nav-item ${activeTab === 'structure' ? 'active' : ''}`}
          >
            <span className="admin-nav-icon"><BookOpenIcon size={18} /></span>
            <span>Quản lý Đào tạo</span>
          </button>

          <button
            onClick={() => setActiveTab('schedule')}
            className={`admin-nav-item ${activeTab === 'schedule' ? 'active' : ''}`}
          >
            <span className="admin-nav-icon"><CalendarIcon size={18} /></span>
            <span>Quản lý Lịch biểu</span>
          </button>

          <button
            onClick={() => setActiveTab('evaluation')}
            className={`admin-nav-item ${activeTab === 'evaluation' ? 'active' : ''}`}
          >
            <span className="admin-nav-icon"><ClipboardIcon size={18} /></span>
            <span>Quản lý Điểm & Đánh giá</span>
          </button>

          <button
            onClick={() => setActiveTab('settings')}
            className={`admin-nav-item ${activeTab === 'settings' ? 'active' : ''}`}
          >
            <span className="admin-nav-icon"><SettingsIcon size={18} /></span>
            <span>Cài đặt Hệ thống</span>
          </button>
        </nav>

        {/* Sidebar Footer Info */}
        <div className="admin-sidebar-footer">
          <div>Phiên bản hệ thống: <strong>v2.4.1</strong></div>
          <div style={{ marginTop: '2px' }}>Cập nhật: 12/11/2026</div>
        </div>
      </aside>

      {/* ============================================================
          MAIN WRAPPER (Top Bar + Dynamic Tab Content)
          ============================================================ */}
      <div className="admin-main-wrap">
        {/* Top Header Bar */}
        <header className="admin-topbar">
          {/* Global Search Bar */}
          <div className="admin-search-box">
            <SearchIcon size={16} />
            <input
              type="text"
              placeholder="Tìm kiếm người dùng, mã lớp, quyết định..."
              value={topSearch}
              onChange={e => setTopSearch(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter' && topSearch.trim()) {
                  setActiveTab('users');
                  setUserSubTab('students');
                }
              }}
            />
          </div>

          {/* Right Section: Notifications & Admin Profile */}
          <div className="admin-topbar-right">
            {/* Notification Bell */}
            <div style={{ position: 'relative' }}>
              <button
                className="admin-notif-btn"
                onClick={() => setShowNotifMenu(!showNotifMenu)}
                title="Thông báo hệ thống"
              >
                <BellIcon size={18} />
                <span className="admin-notif-badge">{pendingMOS.length}</span>
              </button>

              {showNotifMenu && (
                <div className="admin-profile-dropdown" style={{ width: '320px', padding: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <strong style={{ fontSize: '0.88rem' }}>Thông báo & Việc cần xử lý</strong>
                    <span style={{ fontSize: '0.72rem', color: '#2563eb', fontWeight: 600 }}>{pendingMOS.length} mới</span>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '260px', overflowY: 'auto' }}>
                    {pendingMOS.slice(0, 3).map(m => (
                      <div
                        key={m.id}
                        style={{ padding: '8px', background: '#f8fafc', borderRadius: '6px', fontSize: '0.8rem', cursor: 'pointer' }}
                        onClick={() => {
                          setActiveTab('evaluation');
                          setEvalSubTab('mos');
                          setShowNotifMenu(false);
                        }}
                      >
                        <div style={{ fontWeight: 600, color: '#0f172a' }}>Duyệt chứng chỉ: {m.name}</div>
                        <div style={{ fontSize: '0.72rem', color: '#64748b' }}>{m.cert} • {m.date}</div>
                      </div>
                    ))}
                  </div>
                  <div className="admin-dropdown-divider" />
                  <button
                    onClick={() => {
                      setActiveTab('evaluation');
                      setEvalSubTab('mos');
                      setShowNotifMenu(false);
                    }}
                    style={{ width: '100%', textAlign: 'center', border: 'none', background: 'transparent', color: '#2563eb', fontSize: '0.8rem', fontWeight: 600, padding: '6px 0', cursor: 'pointer' }}
                  >
                    Xem tất cả yêu cầu duyệt →
                  </button>
                </div>
              )}
            </div>

            {/* Profile Dropdown */}
            <div style={{ position: 'relative' }}>
              <div
                className="admin-profile-pill"
                onClick={() => setShowProfileMenu(!showProfileMenu)}
              >
                <div className="admin-avatar-sq">QT</div>
                <div className="admin-profile-meta">
                  <span className="admin-profile-name">
                    {currentUser?.fullName || 'Quản trị viên hệ thống'}
                  </span>
                  <span className="admin-profile-sub">
                    {currentUser?.email || 'admin@edu.vn'}
                  </span>
                </div>
                <ChevronDownIcon size={14} />
              </div>

              {showProfileMenu && (
                <div className="admin-profile-dropdown">
                  <div style={{ padding: '8px 12px', borderBottom: '1px solid #f1f5f9' }}>
                    <div style={{ fontSize: '0.82rem', fontWeight: 700 }}>Phòng Đào Tạo</div>
                    <div style={{ fontSize: '0.72rem', color: '#64748b' }}>Tài khoản: {currentUser?.username || 'admin'}</div>
                  </div>
                  <button
                    className="admin-dropdown-item"
                    onClick={() => {
                      setShowProfileMenu(false);
                      navigate('/student-portal');
                    }}
                  >
                    <BookOpenIcon size={16} />
                    <span>Xem giao diện sinh viên</span>
                  </button>
                  <button
                    className="admin-dropdown-item"
                    onClick={() => {
                      setActiveTab('settings');
                      setShowProfileMenu(false);
                    }}
                  >
                    <SettingsIcon size={16} />
                    <span>Cài đặt hệ thống</span>
                  </button>
                  <div className="admin-dropdown-divider" />
                  <button
                    className="admin-dropdown-item"
                    style={{ color: '#dc2626' }}
                    onClick={() => {
                      logout();
                      navigate('/login');
                    }}
                  >
                    <LogoutIcon size={16} />
                    <span>Đăng xuất</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Dynamic Page Content */}
        <main className="admin-content">
          {/* ============================================================
              TAB 1: TỔNG QUAN (Exact Match to Mockup)
              ============================================================ */}
          {activeTab === 'overview' && (
            <div className="fade-in">
              {/* Header Title & Date / Export Buttons */}
              <div className="admin-header-row">
                <div>
                  <h1 className="admin-page-title">Tổng quan Hệ thống</h1>
                  <p className="admin-page-desc">Báo cáo hiệu suất và hoạt động trong 30 ngày qua</p>
                </div>

                <div className="admin-header-actions">
                  <div style={{ position: 'relative' }}>
                    <button
                      className="admin-btn-date"
                      onClick={() => setShowTimeDropdown(!showTimeDropdown)}
                    >
                      <CalendarIcon size={16} />
                      <span>{timeFilter}</span>
                      <ChevronDownIcon size={14} />
                    </button>

                    {showTimeDropdown && (
                      <div className="admin-profile-dropdown" style={{ width: '170px' }}>
                        {['Hôm nay', 'Tuần này', 'Tháng này', 'Học kỳ 1 (2026)', 'Cả năm học'].map(t => (
                          <button
                            key={t}
                            className="admin-dropdown-item"
                            onClick={() => {
                              setTimeFilter(t);
                              setShowTimeDropdown(false);
                            }}
                          >
                            {t}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <button className="admin-btn-export" onClick={handleExportReport}>
                    <DownloadIcon size={16} />
                    <span>Tải báo cáo ↗</span>
                  </button>
                </div>
              </div>

              {/* 4 Metric Cards */}
              <div className="admin-kpi-grid">
                {/* Metric 1: Tổng sinh viên */}
                <div className="admin-kpi-card">
                  <div className="admin-kpi-top">
                    <div>
                      <div className="admin-kpi-label">TỔNG SINH VIÊN</div>
                      <div className="admin-kpi-value">
                        {overviewData?.stats?.totalStudents
                          ? overviewData.stats.totalStudents.toLocaleString()
                          : '24,592'}
                      </div>
                    </div>
                    <div className="admin-kpi-icon-wrap" style={{ background: '#eff6ff', color: '#2563eb' }}>
                      <UsersIcon size={22} />
                    </div>
                  </div>
                  <div className="admin-kpi-trend positive">
                    <span>↗ +1.2%</span>
                    <span className="admin-kpi-trend-note">so với tháng trước</span>
                  </div>
                </div>

                {/* Metric 2: Tổng giảng viên */}
                <div className="admin-kpi-card">
                  <div className="admin-kpi-top">
                    <div>
                      <div className="admin-kpi-label">TỔNG GIẢNG VIÊN</div>
                      <div className="admin-kpi-value">1,204</div>
                    </div>
                    <div className="admin-kpi-icon-wrap" style={{ background: '#f5f3ff', color: '#7c3aed' }}>
                      <CapIcon size={22} />
                    </div>
                  </div>
                  <div className="admin-kpi-trend positive">
                    <span>↗ +0.5%</span>
                    <span className="admin-kpi-trend-note">so với tháng trước</span>
                  </div>
                </div>

                {/* Metric 3: Khóa học đang mở */}
                <div className="admin-kpi-card">
                  <div className="admin-kpi-top">
                    <div>
                      <div className="admin-kpi-label">KHÓA HỌC ĐANG MỞ</div>
                      <div className="admin-kpi-value">8,430</div>
                    </div>
                    <div className="admin-kpi-icon-wrap" style={{ background: '#ecfeff', color: '#0891b2' }}>
                      <BookOpenIcon size={22} />
                    </div>
                  </div>
                  <div className="admin-kpi-trend negative">
                    <span>↘ -2.4%</span>
                    <span className="admin-kpi-trend-note">do kết thúc học kỳ</span>
                  </div>
                </div>

                {/* Metric 4: Tỷ lệ đóng học phí */}
                <div className="admin-kpi-card">
                  <div className="admin-kpi-top">
                    <div>
                      <div className="admin-kpi-label">TỶ LỆ ĐÓNG HỌC PHÍ</div>
                      <div className="admin-kpi-value">92.5%</div>
                    </div>
                    <div className="admin-kpi-icon-wrap" style={{ background: '#ecfdf5', color: '#059669' }}>
                      <CheckBadgeIcon size={22} />
                    </div>
                  </div>
                  <div className="admin-kpi-trend positive">
                    <span>↗ +4.1%</span>
                    <span className="admin-kpi-trend-note">tiến độ thu kỳ này</span>
                  </div>
                </div>
              </div>

              {/* Two Column Layout (Chart + Alert List) */}
              <div className="admin-dashboard-grid">
                {/* Left Card: Bar Chart of Student distribution */}
                <div className="admin-card">
                  <div className="admin-card-header">
                    <div className="admin-card-title-wrap">
                      <h2 className="admin-card-title">Thống kê Quy mô Sinh viên theo Khoa</h2>
                    </div>
                    <button className="admin-card-dots" title="Tùy chọn biểu đồ">•••</button>
                  </div>

                  <div className="admin-chart-container">
                    {/* Background horizontal dashed grid lines */}
                    <div className="admin-chart-grid-lines">
                      <div className="admin-chart-line" />
                      <div className="admin-chart-line" />
                      <div className="admin-chart-line" />
                      <div className="admin-chart-line" />
                    </div>

                    {/* Vertical Colored Bars */}
                    <div className="admin-bars-wrapper">
                      {facultyBars.map((bar, i) => (
                        <div key={i} className="admin-bar-col" title={`${bar.fullName}: ${bar.count.toLocaleString()} SV`}>
                          <div
                            className="admin-bar-pillar"
                            style={{
                              height: `${bar.percent}%`,
                              backgroundColor: bar.color,
                            }}
                          >
                            <span className="admin-bar-value-bubble">{bar.count.toLocaleString()} SV</span>
                          </div>
                          <span className="admin-bar-label">{bar.name}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Right Card: Attention & Pending Approvals */}
                <div className="admin-card">
                  <div className="admin-card-header">
                    <div className="admin-card-title-wrap">
                      <AlertTriangleIcon size={18} className="text-amber-500" />
                      <h2 className="admin-card-title">Cần chú ý & Chờ duyệt</h2>
                    </div>
                    <span className="admin-card-badge">4</span>
                  </div>

                  <div className="admin-alert-list">
                    {/* Alert 1 */}
                    <div className="admin-alert-item">
                      <div className="admin-alert-icon danger">
                        <AlertTriangleIcon size={16} />
                      </div>
                      <div className="admin-alert-content">
                        <div className="admin-alert-title">
                          Lỗi đồng bộ dữ liệu Cổng thông tin lúc 02:00
                        </div>
                        <div className="admin-alert-time">12 giờ trước</div>
                      </div>
                      <button
                        className="admin-alert-btn"
                        onClick={() => {
                          setActiveTab('settings');
                          setSettingsSubTab('logs');
                        }}
                      >
                        Xem log
                      </button>
                    </div>

                    {/* Alert 2 */}
                    <div className="admin-alert-item">
                      <div className="admin-alert-icon warning">
                        <CapIcon size={16} />
                      </div>
                      <div className="admin-alert-content">
                        <div className="admin-alert-title">
                          12 Giảng viên chưa hoàn thành nhập điểm kỳ trước
                        </div>
                        <div className="admin-alert-time">1 ngày trước</div>
                      </div>
                      <button
                        className="admin-alert-btn"
                        onClick={() => toast.success('Đã gửi thông báo nhắc nhở đến 12 giảng viên!')}
                      >
                        Nhắc nhở
                      </button>
                    </div>

                    {/* Alert 3 */}
                    <div className="admin-alert-item">
                      <div className="admin-alert-icon info">
                        <ClipboardIcon size={16} />
                      </div>
                      <div className="admin-alert-content">
                        <div className="admin-alert-title">
                          45 yêu cầu cấp bảng điểm điện tử & chứng chỉ chờ duyệt
                        </div>
                        <div className="admin-alert-time">2 ngày trước</div>
                      </div>
                      <button
                        className="admin-alert-btn"
                        onClick={() => {
                          setActiveTab('evaluation');
                          setEvalSubTab('mos');
                        }}
                      >
                        Duyệt ngay
                      </button>
                    </div>

                    {/* Alert 4 */}
                    <div className="admin-alert-item">
                      <div className="admin-alert-icon info" style={{ background: '#f1f5f9', color: '#475569' }}>
                        <LockIcon size={16} />
                      </div>
                      <div className="admin-alert-content">
                        <div className="admin-alert-title">
                          3 tài khoản có dấu hiệu đăng nhập bất thường bị tạm khóa
                        </div>
                        <div className="admin-alert-time">3 ngày trước</div>
                      </div>
                      <button
                        className="admin-alert-btn"
                        onClick={() => {
                          setActiveTab('users');
                          setUserSubTab('accounts');
                        }}
                      >
                        Kiểm tra
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ============================================================
              TAB 2: QUẢN LÝ NGƯỜI DÙNG (Users, Students, Accounts)
              ============================================================ */}
          {activeTab === 'users' && (
            <div className="fade-in">
              {/* Sub-tab switcher */}
              <div className="admin-sub-tabs">
                <button
                  className={`admin-sub-tab-btn ${userSubTab === 'students' ? 'active' : ''}`}
                  onClick={() => setUserSubTab('students')}
                >
                  Quản lý Sinh viên (SQL Server)
                </button>
                <button
                  className={`admin-sub-tab-btn ${userSubTab === 'accounts' ? 'active' : ''}`}
                  onClick={() => setUserSubTab('accounts')}
                >
                  Tài khoản & Phân quyền
                </button>
                <button
                  className={`admin-sub-tab-btn ${userSubTab === 'lecturers' ? 'active' : ''}`}
                  onClick={() => setUserSubTab('lecturers')}
                >
                  Danh sách Cán bộ - Giảng viên
                </button>
              </div>

              {userSubTab === 'students' && <AdminStudentsPage />}
              {userSubTab === 'accounts' && <AdminAccountsPage />}

              {userSubTab === 'lecturers' && (
                <div className="admin-card">
                  <div className="admin-card-header">
                    <h3 className="admin-card-title">Cán bộ & Giảng viên Giảng dạy</h3>
                    <button
                      className="admin-btn-export"
                      onClick={() => toast.success('Mở form thêm giảng viên')}
                    >
                      <PlusIcon size={15} /> Thêm Giảng viên
                    </button>
                  </div>
                  <div className="admin-table-container">
                    <table className="admin-data-table">
                      <thead>
                        <tr>
                          <th>Mã GV</th>
                          <th>Họ và tên</th>
                          <th>Khoa trực thuộc</th>
                          <th>Email liên hệ</th>
                          <th>Số điện thoại</th>
                          <th>Số lớp phụ trách</th>
                          <th>Thao tác</th>
                        </tr>
                      </thead>
                      <tbody>
                        {lecturers.map(gv => (
                          <tr key={gv.id}>
                            <td><strong>{gv.id}</strong></td>
                            <td style={{ fontWeight: 600 }}>{gv.name}</td>
                            <td>{gv.faculty}</td>
                            <td>{gv.email}</td>
                            <td>{gv.phone}</td>
                            <td><span className="badge-pill info">{gv.courses} lớp HP</span></td>
                            <td>
                              <button
                                className="admin-alert-btn"
                                onClick={() => toast.success(`Xem lịch dạy của ${gv.name}`)}
                              >
                                Phân công
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ============================================================
              TAB 3: QUẢN LÝ ĐÀO TẠO (Structure: Khoa, Ngành, Lớp, Môn học)
              ============================================================ */}
          {activeTab === 'structure' && (
            <div className="fade-in">
              <AdminStructurePage />
            </div>
          )}

          {/* ============================================================
              TAB 4: QUẢN LÝ LỊCH BIỂU (Schedules & Exams)
              ============================================================ */}
          {activeTab === 'schedule' && (
            <div className="fade-in">
              <div className="admin-sub-tabs">
                <button
                  className={`admin-sub-tab-btn ${scheduleSubTab === 'exam' ? 'active' : ''}`}
                  onClick={() => setScheduleSubTab('exam')}
                >
                  Lịch thi Học kỳ
                </button>
                <button
                  className={`admin-sub-tab-btn ${scheduleSubTab === 'timetable' ? 'active' : ''}`}
                  onClick={() => setScheduleSubTab('timetable')}
                >
                  Thời khóa biểu Lớp học
                </button>
              </div>

              {scheduleSubTab === 'exam' ? (
                <div className="admin-card">
                  <div className="admin-card-header">
                    <div>
                      <h3 className="admin-card-title">Quản lý Lịch thi Học kỳ 1 - 2026</h3>
                      <p className="admin-page-desc" style={{ marginTop: '2px' }}>
                        Tổ chức ca thi, phòng thi và danh sách sinh viên dự thi
                      </p>
                    </div>
                    <button
                      className="admin-btn-export"
                      onClick={() => toast.success('Đã xuất toàn bộ lịch thi ra file Excel!')}
                    >
                      <DownloadIcon size={15} /> Xuất Lịch thi
                    </button>
                  </div>

                  <div className="admin-table-container">
                    <table className="admin-data-table">
                      <thead>
                        <tr>
                          <th>Mã ca</th>
                          <th>Học phần / Môn thi</th>
                          <th>Ngày thi</th>
                          <th>Ca thi</th>
                          <th>Phòng thi</th>
                          <th>Số lượng SV</th>
                          <th>Trạng thái</th>
                          <th>Thao tác</th>
                        </tr>
                      </thead>
                      <tbody>
                        {examList.map(item => (
                          <tr key={item.id}>
                            <td><strong>{item.id}</strong></td>
                            <td style={{ fontWeight: 600 }}>{item.course}</td>
                            <td>{item.date}</td>
                            <td>{item.shift}</td>
                            <td><span className="badge-pill neutral">{item.room}</span></td>
                            <td>{item.students} sinh viên</td>
                            <td>
                              <span className={`badge-pill ${item.status === 'Đã xếp lịch' ? 'success' : 'warning'}`}>
                                {item.status}
                              </span>
                            </td>
                            <td>
                              <button
                                className="admin-alert-btn"
                                onClick={() => toast.success(`Danh sách dự thi ${item.id} đã sẵn sàng`)}
                              >
                                In DS thi
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <div className="admin-card">
                  <h3 className="admin-card-title" style={{ marginBottom: '12px' }}>Thời khóa biểu Tuần</h3>
                  <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '16px' }}>
                    Chọn lớp để xem lịch giảng dạy và học tập chi tiết trên hệ thống.
                  </p>
                  <div style={{ display: 'flex', gap: '12px', marginBottom: '20px' }}>
                    <select className="admin-select" defaultValue="K65-CNTT1">
                      <option value="K65-CNTT1">Lớp: K65 - Công nghệ thông tin 1</option>
                      <option value="K65-KTPM">Lớp: K65 - Kỹ thuật phần mềm</option>
                      <option value="K66-HTTT">Lớp: K66 - Hệ thống thông tin</option>
                    </select>
                    <button className="admin-btn-date">Xem lịch tuần hiện tại</button>
                  </div>
                  <div style={{ padding: '24px', background: '#f8fafc', borderRadius: '8px', border: '1px dashed #cbd5e1', textAlign: 'center', color: '#64748b' }}>
                    Thời khóa biểu được tự động đồng bộ từ Cơ sở dữ liệu theo phòng máy và giảng viên.
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ============================================================
              TAB 5: QUẢN LÝ ĐIỂM & ĐÁNH GIÁ (Grades, MOS, DRL)
              ============================================================ */}
          {activeTab === 'evaluation' && (
            <div className="fade-in">
              <div className="admin-sub-tabs">
                <button
                  className={`admin-sub-tab-btn ${evalSubTab === 'mos' ? 'active' : ''}`}
                  onClick={() => setEvalSubTab('mos')}
                >
                  Duyệt Chứng chỉ MOS ({pendingMOS.length})
                </button>
                <button
                  className={`admin-sub-tab-btn ${evalSubTab === 'grades' ? 'active' : ''}`}
                  onClick={() => setEvalSubTab('grades')}
                >
                  Bảng điểm & Thang điểm GPA
                </button>
                <button
                  className={`admin-sub-tab-btn ${evalSubTab === 'drl' ? 'active' : ''}`}
                  onClick={() => setEvalSubTab('drl')}
                >
                  Điểm rèn luyện & Tốt nghiệp
                </button>
              </div>

              {evalSubTab === 'mos' && (
                <div className="admin-card">
                  <div className="admin-card-header">
                    <div>
                      <h3 className="admin-card-title">Hồ sơ Chứng chỉ Tin học MOS Chờ Duyệt</h3>
                      <p className="admin-page-desc" style={{ marginTop: '2px' }}>
                        Duyệt chứng chỉ chuẩn đầu ra tin học quốc tế cho sinh viên
                      </p>
                    </div>
                    {pendingMOS.length > 0 && (
                      <button className="admin-btn-export" onClick={handleApproveAllMOS}>
                        <CheckBadgeIcon size={16} /> Phê duyệt tất cả ({pendingMOS.length})
                      </button>
                    )}
                  </div>

                  {pendingMOS.length === 0 ? (
                    <div style={{ padding: '36px', textAlign: 'center', color: '#64748b', background: '#f8fafc', borderRadius: '10px' }}>
                      <div style={{ fontSize: '1.8rem', marginBottom: '8px' }}>🎉</div>
                      <strong style={{ color: '#0f172a' }}>Tất cả hồ sơ chứng chỉ đã được phê duyệt!</strong>
                      <p style={{ marginTop: '4px', fontSize: '0.85rem' }}>Không còn sinh viên nào đang trong danh sách chờ duyệt.</p>
                    </div>
                  ) : (
                    <div className="admin-table-container">
                      <table className="admin-data-table">
                        <thead>
                          <tr>
                            <th>Mã SV</th>
                            <th>Họ và tên</th>
                            <th>Loại chứng chỉ</th>
                            <th>Ngày nộp</th>
                            <th>Trạng thái</th>
                            <th style={{ textAlign: 'right' }}>Hành động</th>
                          </tr>
                        </thead>
                        <tbody>
                          {pendingMOS.map(item => (
                            <tr key={item.id}>
                              <td><strong>{item.mssv}</strong></td>
                              <td style={{ fontWeight: 600 }}>{item.name}</td>
                              <td><span className="badge-pill info">{item.cert}</span></td>
                              <td>{item.date}</td>
                              <td><span className="badge-pill warning">{item.status}</span></td>
                              <td style={{ textAlign: 'right' }}>
                                <div style={{ display: 'inline-flex', gap: '8px' }}>
                                  <button
                                    className="admin-btn-export"
                                    style={{ padding: '6px 12px', fontSize: '0.78rem' }}
                                    onClick={() => handleApproveMOS(item.id, item.name)}
                                  >
                                    Duyệt
                                  </button>
                                  <button
                                    className="admin-btn-date"
                                    style={{ padding: '6px 10px', fontSize: '0.78rem', color: '#dc2626' }}
                                    onClick={() => handleRejectMOS(item.id, item.name)}
                                  >
                                    Từ chối
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {evalSubTab === 'grades' && (
                <div className="admin-card">
                  <h3 className="admin-card-title" style={{ marginBottom: '12px' }}>Tổng hợp Học tập & Điểm GPA</h3>
                  <p style={{ color: '#64748b', fontSize: '0.885rem', marginBottom: '20px' }}>
                    Thống kê phân loại học lực sinh viên toàn trường theo thang điểm 4.0 và thang điểm 10.
                  </p>
                  <div className="admin-kpi-grid" style={{ marginBottom: '24px' }}>
                    <div className="admin-kpi-card" style={{ padding: '16px' }}>
                      <div className="admin-kpi-label">XUẤT SẮC (GPA &gt; 3.6)</div>
                      <div className="admin-kpi-value" style={{ color: '#16a34a' }}>1,842 SV</div>
                    </div>
                    <div className="admin-kpi-card" style={{ padding: '16px' }}>
                      <div className="admin-kpi-label">GIỎI (GPA 3.2 - 3.59)</div>
                      <div className="admin-kpi-value" style={{ color: '#2563eb' }}>6,240 SV</div>
                    </div>
                    <div className="admin-kpi-card" style={{ padding: '16px' }}>
                      <div className="admin-kpi-label">KHÁ (GPA 2.5 - 3.19)</div>
                      <div className="admin-kpi-value" style={{ color: '#0891b2' }}>12,410 SV</div>
                    </div>
                    <div className="admin-kpi-card" style={{ padding: '16px' }}>
                      <div className="admin-kpi-label">CẢNH BÁO HỌC VỤ</div>
                      <div className="admin-kpi-value" style={{ color: '#dc2626' }}>128 SV</div>
                    </div>
                  </div>
                </div>
              )}

              {evalSubTab === 'drl' && (
                <div className="admin-card">
                  <h3 className="admin-card-title" style={{ marginBottom: '12px' }}>Đánh giá Điểm rèn luyện & Xét Tốt nghiệp</h3>
                  <p style={{ color: '#64748b', fontSize: '0.885rem' }}>
                    Kiểm tra điều kiện tốt nghiệp: Tích lũy tối thiểu 130 tín chỉ, GPA &gt;= 2.0, hoàn thành chuẩn đầu ra Ngoại ngữ & Tin học MOS, Điểm rèn luyện trung bình &gt;= 65.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* ============================================================
              TAB 6: CÀI ĐẶT HỆ THỐNG (Audit Logs & Database Config)
              ============================================================ */}
          {activeTab === 'settings' && (
            <div className="fade-in">
              <div className="admin-sub-tabs">
                <button
                  className={`admin-sub-tab-btn ${settingsSubTab === 'logs' ? 'active' : ''}`}
                  onClick={() => setSettingsSubTab('logs')}
                >
                  Nhật ký thao tác (Audit Logs)
                </button>
                <button
                  className={`admin-sub-tab-btn ${settingsSubTab === 'db' ? 'active' : ''}`}
                  onClick={() => setSettingsSubTab('db')}
                >
                  Kết nối CSDL SQL Server
                </button>
              </div>

              {settingsSubTab === 'logs' ? (
                <div className="admin-card">
                  <div className="admin-card-header">
                    <div>
                      <h3 className="admin-card-title">Nhật ký Thao tác Hệ thống (Realtime Audit Logs)</h3>
                      <p className="admin-page-desc" style={{ marginTop: '2px' }}>
                        Ghi lại toàn bộ hành vi thêm, xóa, sửa, đăng nhập trên hệ thống SQL Server
                      </p>
                    </div>
                    <button
                      className="admin-btn-date"
                      onClick={() => {
                        api.get('/admin/overview').then(res => setOverviewData(res.data?.data || res.data));
                        toast.success('Đã làm mới nhật ký kiểm toán!');
                      }}
                    >
                      <RefreshIcon size={14} /> Làm mới
                    </button>
                  </div>

                  <div className="admin-table-container">
                    <table className="admin-data-table">
                      <thead>
                        <tr>
                          <th>Thời gian</th>
                          <th>Tài khoản</th>
                          <th>Hành động</th>
                          <th>Đối tượng</th>
                          <th>Mã ID</th>
                          <th>Địa chỉ IP</th>
                        </tr>
                      </thead>
                      <tbody>
                        {overviewData?.recentLogs && overviewData.recentLogs.length > 0 ? (
                          overviewData.recentLogs.map((log, idx) => (
                            <tr key={log.LogId || idx}>
                              <td>{new Date(log.CreatedAt).toLocaleString('vi-VN')}</td>
                              <td><strong>{log.Username}</strong></td>
                              <td><span className="badge-pill info">{log.Action}</span></td>
                              <td>{log.EntityName}</td>
                              <td><code>{log.EntityId || '-'}</code></td>
                              <td>{log.IpAddress || '127.0.0.1'}</td>
                            </tr>
                          ))
                        ) : (
                          <>
                            <tr>
                              <td>12/11/2026 14:28:10</td>
                              <td><strong>admin</strong></td>
                              <td><span className="badge-pill info">APPROVE_MOS</span></td>
                              <td>MOSCertificates</td>
                              <td><code>SV2021118</code></td>
                              <td>127.0.0.1</td>
                            </tr>
                            <tr>
                              <td>12/11/2026 11:15:02</td>
                              <td><strong>admin</strong></td>
                              <td><span className="badge-pill success">CREATE_STUDENT</span></td>
                              <td>Students</td>
                              <td><code>SV2024991</code></td>
                              <td>127.0.0.1</td>
                            </tr>
                            <tr>
                              <td>12/11/2026 09:05:44</td>
                              <td><strong>admin</strong></td>
                              <td><span className="badge-pill warning">UPDATE_SCHEDULE</span></td>
                              <td>ExamSchedule</td>
                              <td><code>EX102</code></td>
                              <td>127.0.0.1</td>
                            </tr>
                          </>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <div className="admin-card">
                  <h3 className="admin-card-title" style={{ marginBottom: '16px' }}>Trạng thái Kết nối Cơ Sở Dữ Liệu</h3>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '24px' }}>
                    <div style={{ padding: '16px', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                      <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600 }}>RDBMS ENGINE</div>
                      <div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0f172a', marginTop: '4px' }}>Microsoft SQL Server</div>
                      <span className="badge-pill success" style={{ marginTop: '8px' }}>Đang kết nối (Port 1433)</span>
                    </div>
                    <div style={{ padding: '16px', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                      <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600 }}>DATABASE NAME</div>
                      <div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0f172a', marginTop: '4px' }}>StudentLookupDB</div>
                      <span className="badge-pill info" style={{ marginTop: '8px' }}>Connection Pool Active</span>
                    </div>
                    <div style={{ padding: '16px', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                      <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600 }}>ĐỘ TRỄ (LATENCY)</div>
                      <div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#16a34a', marginTop: '4px' }}>&lt; 2 ms</div>
                      <span className="badge-pill success" style={{ marginTop: '8px' }}>Tối ưu hóa Index</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

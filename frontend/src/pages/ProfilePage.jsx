import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  UserIcon,
  MailIcon,
  PhoneIcon,
  MapPinIcon,
  CapIcon,
  CardIdIcon,
  ShieldIcon,
  LogoutIcon,
  CheckBadgeIcon,
  ChevronRightIcon,
} from '../components/Icons';

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const student = {
    fullName: user?.fullName || 'Nguyễn Văn An',
    studentId: user?.studentId || '2021604928',
    cohort: 'Khóa 66',
    faculty: 'Công nghệ Thông tin',
    major: 'Kỹ thuật Phần mềm ứng dụng',
    classCode: 'CNTT 02 – Khóa 66',
    academicYear: '2021 – 2025 (Năm 4)',
    dob: '15/08/2003',
    gender: 'Nam',
    nationality: 'Việt Nam',
    idCard: '001203014892',
    email: user?.email || 'an.nv2021604928@student.edu.vn',
    phone: '0912 345 678',
    address: 'Phường Dịch Vọng Hậu, Quận Cầu Giấy, Thành phố Hà Nội',
    creditsAccumulated: 118,
    totalCredits: 145,
    gpa: '3.48',
    drl: '88 (Tốt)',
    englishCert: 'IELTS 6.5',
    itCert: 'Đạt (MOS)',
    advisor: {
      name: 'TS. Trần Văn Nam',
      dept: 'Bộ môn Công nghệ Phần mềm',
      faculty: 'Khoa CNTT',
      email: 'namtv@edu.vn',
      officeHours: 'Thứ 3 & Thứ 5 (P.402-A1)',
    },
  };

  const copyMSSV = () => {
    navigator.clipboard.writeText(student.studentId);
    toast.success(`Đã sao chép MSSV: ${student.studentId}`);
  };

  const handleUpdatePassword = (e) => {
    e.preventDefault();
    if (!newPassword || newPassword.length < 6) {
      toast.error('Mật khẩu mới phải có ít nhất 6 ký tự.');
      return;
    }
    toast.success('Đổi mật khẩu tài khoản thành công!');
    setShowPasswordModal(false);
    setOldPassword('');
    setNewPassword('');
  };

  const creditPercentage = Math.round((student.creditsAccumulated / student.totalCredits) * 100);

  return (
    <div className="fade-in">
      {/* Breadcrumb */}
      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
        <span>EduPortal</span>
        <span style={{ margin: '0 0.4rem' }}>&gt;</span>
        <span style={{ color: 'var(--primary)', fontWeight: 600 }}>Hồ sơ cá nhân</span>
      </div>

      {/* Page Header */}
      <div className="page-banner">
        <div>
          <h1 className="page-title">Thông Tin Cá Nhân &amp; Tài Khoản Sinh Viên</h1>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              padding: '0.35rem 0.75rem',
              borderRadius: '999px',
              background: '#eff6ff',
              color: '#005b96',
              fontSize: '0.78rem',
              fontWeight: 700,
            }}
          >
            <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#10b981' }}></span>
            <span>Trực tuyến</span>
          </div>

          <button
            onClick={copyMSSV}
            className="btn btn-secondary"
            style={{
              padding: '0.45rem 0.85rem',
              fontSize: '0.825rem',
            }}
          >
            📋 Sao chép MSSV
          </button>
        </div>
      </div>

      {/* Main Grid: Left details & Right widgets */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1.85fr) minmax(0, 1.15fr)',
          gap: '1.5rem',
          alignItems: 'start',
        }}
      >
        {/* Left Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {/* Card: Main profile block */}
          <div className="card" style={{ padding: '1.5rem' }}>
            {/* Top row */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem', paddingBottom: '1.25rem', borderBottom: '1px solid var(--border-light)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1.15rem' }}>
                <div
                  style={{
                    width: '68px',
                    height: '68px',
                    borderRadius: '16px',
                    background: '#e0f2fe',
                    color: '#005b96',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 800,
                    fontSize: '1.8rem',
                    position: 'relative',
                  }}
                >
                  <UserIcon size={34} />
                  <span
                    style={{
                      position: 'absolute',
                      bottom: '-3px',
                      right: '-3px',
                      width: '20px',
                      height: '20px',
                      borderRadius: '50%',
                      background: '#005b96',
                      color: '#ffffff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.65rem',
                      border: '2px solid #ffffff',
                    }}
                  >
                    ✓
                  </span>
                </div>

                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                    <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--text-main)' }}>
                      {student.fullName}
                    </h2>
                    <span className="badge badge-blue" style={{ fontSize: '0.72rem', fontWeight: 700 }}>
                      {student.cohort}
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginTop: '0.25rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                    <span>MSSV: <strong style={{ color: 'var(--primary)' }}>{student.studentId}</strong></span>
                    <span>•</span>
                    <span>Đại học Chính quy</span>
                  </div>
                </div>
              </div>

              {/* Status */}
              <div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', marginBottom: '0.25rem' }}>
                  TRẠNG THÁI SINH VIÊN
                </div>
                <span className="badge badge-blue" style={{ fontSize: '0.78rem', fontWeight: 700, padding: '0.3rem 0.65rem' }}>
                  <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#0284c7' }}></span>
                  <span>Đang học (Bình thường)</span>
                </span>
              </div>
            </div>

            {/* 4 Details Grid */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                gap: '1rem',
              }}
            >
              {/* Box 1 */}
              <div style={{ padding: '0.85rem 1rem', background: '#f8fafc', borderRadius: '10px', border: '1px solid var(--border-light)' }}>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', marginBottom: '0.2rem' }}>
                  KHOA &amp; CHUYÊN NGÀNH
                </div>
                <div style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-main)' }}>
                  {student.faculty}
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>
                  {student.major}
                </div>
              </div>

              {/* Box 2 */}
              <div style={{ padding: '0.85rem 1rem', background: '#f8fafc', borderRadius: '10px', border: '1px solid var(--border-light)' }}>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', marginBottom: '0.2rem' }}>
                  LỚP SINH HOẠT
                </div>
                <div style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-main)' }}>
                  {student.classCode}
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>
                  {student.academicYear}
                </div>
              </div>

              {/* Box 3 */}
              <div style={{ padding: '0.85rem 1rem', background: '#f8fafc', borderRadius: '10px', border: '1px solid var(--border-light)' }}>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', marginBottom: '0.2rem' }}>
                  NGÀY SINH &amp; GIỚI TÍNH
                </div>
                <div style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-main)' }}>
                  {student.dob} • {student.gender}
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>
                  Quốc tịch: {student.nationality}
                </div>
              </div>

              {/* Box 4 */}
              <div style={{ padding: '0.85rem 1rem', background: '#f8fafc', borderRadius: '10px', border: '1px solid var(--border-light)' }}>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', marginBottom: '0.2rem' }}>
                  ĐỊNH DANH CÔNG DÂN (CCCD)
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-main)', fontFamily: 'monospace' }}>
                    {student.idCard}
                  </span>
                  <span className="badge badge-blue" style={{ fontSize: '0.65rem', padding: '0.15rem 0.4rem' }}>
                    ✓ Đã định danh
                  </span>
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>
                  Xác thực qua Cơ sở dữ liệu Quốc gia
                </div>
              </div>
            </div>
          </div>

          {/* Card: Thông Tin Liên Hệ & Cư Trú */}
          <div className="card" style={{ padding: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
              <span style={{ color: '#005b96', fontWeight: 700, fontSize: '1.1rem' }}>@</span>
              <div style={{ fontSize: '0.825rem', fontWeight: 700, color: '#005b96', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                THÔNG TIN LIÊN HỆ &amp; CƯ TRÚ
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem' }}>
                {/* Email */}
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', padding: '0.75rem 1rem', background: '#f8fafc', borderRadius: '8px' }}>
                  <MailIcon size={18} className="text-primary" />
                  <div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>Email Trường Cấp</div>
                    <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-main)' }}>{student.email}</div>
                  </div>
                </div>

                {/* Phone */}
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', padding: '0.75rem 1rem', background: '#f8fafc', borderRadius: '8px' }}>
                  <PhoneIcon size={18} className="text-primary" />
                  <div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>Số Điện Thoại</div>
                    <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-main)' }}>{student.phone}</div>
                  </div>
                </div>
              </div>

              {/* Address */}
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', padding: '0.75rem 1rem', background: '#f8fafc', borderRadius: '8px' }}>
                <MapPinIcon size={18} className="text-primary" />
                <div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>Địa Chỉ Liên Hệ Thường Trú</div>
                  <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-main)' }}>{student.address}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Card: Tiến Độ Tích Lũy Đào Tạo */}
          <div className="card" style={{ padding: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '0.5rem', flexWrap: 'wrap', gap: '0.5rem' }}>
              <div>
                <div style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--text-main)' }}>
                  Tiến Độ Tích Lũy Đào Tạo
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  Số tín chỉ tích lũy chuẩn bị tốt nghiệp
                </div>
              </div>
              <div
                style={{
                  padding: '0.35rem 0.75rem',
                  borderRadius: '999px',
                  background: '#eff6ff',
                  border: '1px solid #bfdbfe',
                  fontSize: '0.825rem',
                  fontWeight: 700,
                  color: '#005b96',
                }}
              >
                {student.creditsAccumulated} / {student.totalCredits} Tín chỉ ({creditPercentage}%)
              </div>
            </div>

            {/* Progress Bar */}
            <div style={{ width: '100%', height: '8px', background: '#e2e8f0', borderRadius: '999px', margin: '0.75rem 0 1.25rem', overflow: 'hidden' }}>
              <div style={{ width: `${creditPercentage}%`, height: '100%', background: '#005b96', borderRadius: '999px' }}></div>
            </div>

            {/* 4 Summary Stats */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.75rem' }}>
              <div style={{ background: '#f8fafc', padding: '0.85rem 0.5rem', borderRadius: '8px', textAlign: 'center', border: '1px solid var(--border-light)' }}>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 500 }}>Điểm TB Tích lũy (GPA)</div>
                <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-main)', marginTop: '0.2rem' }}>
                  {student.gpa} <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>/ 4.0</span>
                </div>
              </div>

              <div style={{ background: '#f8fafc', padding: '0.85rem 0.5rem', borderRadius: '8px', textAlign: 'center', border: '1px solid var(--border-light)' }}>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 500 }}>Điểm Rèn Luyện</div>
                <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-main)', marginTop: '0.2rem' }}>
                  {student.drl}
                </div>
              </div>

              <div style={{ background: '#f8fafc', padding: '0.85rem 0.5rem', borderRadius: '8px', textAlign: 'center', border: '1px solid var(--border-light)' }}>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 500 }}>Chứng chỉ Ngoại ngữ</div>
                <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#005b96', marginTop: '0.2rem' }}>
                  {student.englishCert}
                </div>
              </div>

              <div style={{ background: '#f8fafc', padding: '0.85rem 0.5rem', borderRadius: '8px', textAlign: 'center', border: '1px solid var(--border-light)' }}>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 500 }}>Chuẩn Đầu Ra Tin Học</div>
                <div style={{ fontSize: '1.15rem', fontWeight: 800, color: '#005b96', marginTop: '0.2rem' }}>
                  {student.itCert}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Advisor & Security & Note */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {/* Card: Cố Vấn Học Tập */}
          <div className="card" style={{ padding: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1rem' }}>
              <div
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '6px',
                  background: '#eff6ff',
                  color: '#005b96',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <UserIcon size={16} />
              </div>
              <div>
                <div style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--text-main)' }}>
                  Cố Vấn Học Tập
                </div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                  Giảng viên phụ trách lớp
                </div>
              </div>
            </div>

            {/* Advisor box */}
            <div style={{ padding: '0.85rem', background: '#f8fafc', borderRadius: '8px', border: '1px solid var(--border-light)', marginBottom: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.65rem' }}>
                <div
                  style={{
                    width: '42px',
                    height: '42px',
                    borderRadius: '50%',
                    background: '#005b96',
                    color: '#fff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 700,
                  }}
                >
                  NAM
                </div>
                <div>
                  <span className="badge badge-blue" style={{ fontSize: '0.65rem', padding: '0.1rem 0.4rem', marginBottom: '0.2rem' }}>
                    {student.advisor.faculty}
                  </span>
                  <div style={{ fontSize: '0.9rem', fontWeight: 800, color: 'var(--text-main)' }}>
                    {student.advisor.name}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    {student.advisor.dept}
                  </div>
                </div>
              </div>

              <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '0.3rem', borderTop: '1px solid var(--border-light)', paddingTop: '0.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <MailIcon size={14} />
                  <span>Email: <strong>{student.advisor.email}</strong></span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <span>🕒</span>
                  <span>Tiếp SV: <strong>{student.advisor.officeHours}</strong></span>
                </div>
              </div>
            </div>

            <button
              onClick={() => toast.success(`Đã mở kênh trao đổi với ${student.advisor.name}`)}
              className="btn btn-primary btn-w-full"
              style={{
                background: '#eff6ff',
                color: '#005b96',
                borderColor: '#bfdbfe',
                fontSize: '0.825rem',
                fontWeight: 700,
              }}
            >
              ✉️ Gửi Tin Nhắn / Đặt Lịch Hẹn
            </button>
          </div>

          {/* Card: Cài Đặt Tài Khoản */}
          <div className="card" style={{ padding: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1rem' }}>
              <div
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '6px',
                  background: '#eff6ff',
                  color: '#005b96',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <ShieldIcon size={16} />
              </div>
              <div>
                <div style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--text-main)' }}>
                  Cài Đặt Tài Khoản
                </div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                  Bảo mật &amp; Quản trị quyền
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              {/* Item 1: Đổi mật khẩu */}
              <div
                onClick={() => setShowPasswordModal(true)}
                style={{
                  padding: '0.75rem 0.85rem',
                  borderRadius: '8px',
                  background: '#f8fafc',
                  border: '1px solid var(--border-light)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  cursor: 'pointer',
                  transition: 'var(--transition)',
                }}
              >
                <div>
                  <div style={{ fontSize: '0.825rem', fontWeight: 700, color: 'var(--text-main)' }}>Đổi mật khẩu tài khoản</div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Cập nhật 45 ngày trước</div>
                </div>
                <ChevronRightIcon size={16} className="text-muted" />
              </div>

              {/* Item 2: Lịch sử đăng nhập */}
              <div
                onClick={() => toast('Hệ thống ghi nhận 2 thiết bị: 1 Windows PC (Chrome), 1 Mobile iOS (Safari)')}
                style={{
                  padding: '0.75rem 0.85rem',
                  borderRadius: '8px',
                  background: '#f8fafc',
                  border: '1px solid var(--border-light)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  cursor: 'pointer',
                }}
              >
                <div>
                  <div style={{ fontSize: '0.825rem', fontWeight: 700, color: 'var(--text-main)' }}>Lịch sử đăng nhập</div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>2 thiết bị đang hoạt động</div>
                </div>
                <ChevronRightIcon size={16} className="text-muted" />
              </div>

              {/* Item 3: 2FA */}
              <div
                style={{
                  padding: '0.75rem 0.85rem',
                  borderRadius: '8px',
                  background: '#f8fafc',
                  border: '1px solid var(--border-light)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <div>
                  <div style={{ fontSize: '0.825rem', fontWeight: 700, color: 'var(--text-main)' }}>Xác thực hai yếu tố (2FA)</div>
                  <div style={{ fontSize: '0.72rem', color: '#005b96', fontWeight: 600 }}>Đang bật (Email/OTP)</div>
                </div>
                <span style={{ color: '#005b96', fontWeight: 700 }}>✓</span>
              </div>
            </div>

            <button
              onClick={() => {
                logout();
                navigate('/login');
              }}
              className="btn btn-w-full"
              style={{
                marginTop: '1rem',
                background: '#fef2f2',
                color: '#b91c1c',
                borderColor: '#fecaca',
                fontWeight: 700,
                fontSize: '0.825rem',
              }}
            >
              <LogoutIcon size={15} />
              <span>Đăng Xuất Tài Khoản</span>
            </button>
          </div>

          {/* Card: Lưu ý bảo mật dữ liệu */}
          <div
            style={{
              padding: '1rem',
              background: '#eff6ff',
              borderRadius: '10px',
              border: '1px solid #bfdbfe',
              fontSize: '0.78rem',
              color: '#1e3a8a',
              lineHeight: 1.5,
              display: 'flex',
              gap: '0.65rem',
            }}
          >
            <span style={{ fontSize: '1rem' }}>ℹ️</span>
            <div>
              <strong style={{ display: 'block', marginBottom: '0.2rem' }}>Lưu ý bảo mật dữ liệu</strong>
              Khi cần chỉnh sửa thông tin CCCD, số điện thoại hoặc email liên lạc chính thức, sinh viên vui lòng nộp hồ sơ tại bộ phận một cửa Phòng Đào tạo (PĐT-804).
            </div>
          </div>
        </div>
      </div>

      {/* Modal: Đổi mật khẩu */}
      {showPasswordModal && (
        <div className="modal-overlay" onClick={() => setShowPasswordModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 style={{ fontSize: '1.15rem', fontWeight: 700 }}>Đổi mật khẩu tài khoản</h2>
              <button className="btn btn-ghost" onClick={() => setShowPasswordModal(false)}>✕</button>
            </div>
            <form onSubmit={handleUpdatePassword}>
              <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Mật khẩu hiện tại *</label>
                  <input
                    type="password"
                    className="form-control"
                    placeholder="Nhập mật khẩu hiện tại..."
                    value={oldPassword}
                    onChange={(e) => setOldPassword(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Mật khẩu mới * (tối thiểu 6 ký tự)</label>
                  <input
                    type="password"
                    className="form-control"
                    placeholder="Nhập mật khẩu mới..."
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowPasswordModal(false)}>
                  Hủy
                </button>
                <button type="submit" className="btn btn-primary">
                  Cập nhật mật khẩu
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

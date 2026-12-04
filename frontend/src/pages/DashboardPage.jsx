import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';
import {
  CapIcon,
  UserIcon,
  CalendarIcon,
  ExamIcon,
  StarIcon,
  AwardIcon,
  CheckBadgeIcon,
  BellIcon,
  PrinterIcon,
  ShieldIcon,
  LogoutIcon,
} from '../components/Icons';

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // If real student data is loaded from API, we can blend it with default realistic display
  const studentData = {
    name: user?.fullName || 'Nguyễn Văn An',
    studentId: user?.studentId || '2021604928',
    classCode: 'CNTT1',
    cohort: 'K21 CNTT',
    academicYears: '2021 - 2025',
    gpa: '3.68',
    drl: '88',
    degree: 'Đại học Hệ Chính Quy',
  };

  const handleExportTranscript = () => {
    toast.success('Đang tạo và tải bảng điểm PDF...');
    window.print();
  };

  return (
    <div className="fade-in">
      {/* Page Header */}
      <div className="page-banner">
        <div>
          <div className="page-pretitle">
            <span>TỔNG QUAN SINH VIÊN</span>
            <span>•</span>
            <span style={{ color: 'var(--text-muted)' }}>Cập nhật 08:30 hôm nay</span>
          </div>
          <h1 className="page-title">Bảng Điều Khiển Sinh Viên</h1>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              padding: '0.45rem 0.85rem',
              borderRadius: '8px',
              border: '1px solid var(--border-light)',
              background: '#ffffff',
              fontSize: '0.825rem',
              fontWeight: 600,
              color: 'var(--primary)',
            }}
          >
            <CapIcon size={16} />
            <span>{studentData.degree}</span>
          </div>

          <button
            onClick={handleExportTranscript}
            className="btn btn-primary"
            style={{
              background: '#005b96',
              borderColor: '#005b96',
              padding: '0.45rem 1rem',
              fontSize: '0.825rem',
            }}
          >
            <PrinterIcon size={15} />
            <span>Xuất bảng điểm</span>
          </button>
        </div>
      </div>

      {/* 4 Summary Cards (Grid) */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
          gap: '1.25rem',
          marginBottom: '1.5rem',
        }}
      >
        {/* Card 1: Student info */}
        <div className="card" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
            <div
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '8px',
                background: '#eff6ff',
                color: '#005b96',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <UserIcon size={20} />
            </div>
            <span className="badge badge-primary" style={{ fontSize: '0.72rem', fontWeight: 700 }}>
              {studentData.cohort}
            </span>
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Sinh viên</div>
          <div style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--text-main)', margin: '0.15rem 0 0.4rem' }}>
            {studentData.name}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            <div>MSSV: <strong style={{ color: 'var(--text-main)' }}>{studentData.studentId}</strong></div>
            <div>Lớp: <strong style={{ color: 'var(--text-main)' }}>{studentData.classCode}</strong></div>
            <div>Niên khóa: <strong style={{ color: 'var(--text-main)' }}>{studentData.academicYears}</strong></div>
          </div>
        </div>

        {/* Card 2: Lịch học hôm nay */}
        <div className="card" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
            <div
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '8px',
                background: '#eff6ff',
                color: '#0284c7',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <CalendarIcon size={20} />
            </div>
            <span className="badge badge-blue" style={{ fontSize: '0.72rem', fontWeight: 700 }}>
              Hôm nay
            </span>
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Lịch học hôm nay</div>
          <div style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--text-main)', margin: '0.15rem 0 0.4rem' }}>
            07:30 <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#0284c7' }}>Ca 1 (Sáng)</span>
          </div>
          <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-main)', marginBottom: '0.2rem' }}>
            Kiến trúc máy tính
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
            <span>🏢</span>
            <span>Phòng B2-302</span>
          </div>
        </div>

        {/* Card 3: Lịch thi gần nhất */}
        <div className="card" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
            <div
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '8px',
                background: '#eff6ff',
                color: '#0284c7',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <ExamIcon size={20} />
            </div>
            <span className="badge badge-orange" style={{ fontSize: '0.72rem', fontWeight: 700 }}>
              Sắp tới
            </span>
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Lịch thi môn gần nhất</div>
          <div style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--text-main)', margin: '0.15rem 0 0.4rem' }}>
            28/04/2025
          </div>
          <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-main)', marginBottom: '0.2rem' }}>
            Mạng máy tính
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span>🕒 Ca 2</span>
            <span>•</span>
            <span>Phòng C2-302</span>
          </div>
        </div>

        {/* Card 4: Điểm rèn luyện */}
        <div className="card" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
            <div
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '8px',
                background: '#eff6ff',
                color: '#0284c7',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <AwardIcon size={20} />
            </div>
            <span className="badge badge-blue" style={{ fontSize: '0.72rem', fontWeight: 600 }}>
              Kỳ 1 • 2024–2025
            </span>
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Điểm rèn luyện</div>
          <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#005b96', margin: '0.15rem 0 0.4rem' }}>
            88 <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 500 }}>/ 100</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            <span>Xếp loại:</span>
            <span className="badge badge-green" style={{ fontWeight: 700, padding: '0.15rem 0.5rem' }}>
              Tốt
            </span>
          </div>
        </div>
      </div>

      {/* Middle Grid: Courses & Grades (Left) + Announcements (Right) */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1.8fr) minmax(0, 1.2fr)',
          gap: '1.5rem',
          marginBottom: '1.5rem',
        }}
      >
        {/* Left: Điểm Thi & Kết Quả Học Tập */}
        <div className="card" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.15rem', flexWrap: 'wrap', gap: '0.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '8px',
                  background: '#005b96',
                  color: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <StarIcon size={18} />
              </div>
              <div>
                <div style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--text-main)' }}>
                  Điểm Thi &amp; Kết Quả Học Tập
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  Tích lũy toàn khóa học
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div
                style={{
                  padding: '0.3rem 0.65rem',
                  borderRadius: '6px',
                  background: '#eff6ff',
                  border: '1px solid #bfdbfe',
                  fontSize: '0.8rem',
                  color: '#005b96',
                  fontWeight: 600,
                }}
              >
                GPA Tích lũy: <strong style={{ fontSize: '0.9rem' }}>{studentData.gpa}</strong> / 4.0
              </div>
              <Link
                to="/grades"
                style={{ fontSize: '0.8rem', fontWeight: 600, color: '#005b96' }}
              >
                Chi tiết &gt;
              </Link>
            </div>
          </div>

          {/* Table */}
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Mã HP</th>
                  <th>Tên học phần</th>
                  <th style={{ textAlign: 'center' }}>Tín chỉ</th>
                  <th style={{ textAlign: 'center' }}>Điểm hệ 10</th>
                  <th style={{ textAlign: 'center' }}>Điểm chữ</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { code: 'IT3010', name: 'Lập trình Web nâng cao', credits: 3, score: '9.0', grade: 'A+' },
                  { code: 'IT3042', name: 'Cơ sở dữ liệu phân tán', credits: 3, score: '8.5', grade: 'A' },
                  { code: 'IT2080', name: 'An toàn & Bảo mật hệ thống', credits: 2, score: '8.0', grade: 'B+' },
                  { code: 'ENG201', name: 'Tiếng Anh chuyên ngành IT', credits: 3, score: '8.8', grade: 'A' },
                ].map((c) => (
                  <tr key={c.code}>
                    <td style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>{c.code}</td>
                    <td style={{ fontWeight: 600, color: 'var(--text-main)' }}>{c.name}</td>
                    <td style={{ textAlign: 'center' }}>{c.credits}</td>
                    <td style={{ textAlign: 'center', fontWeight: 700 }}>{c.score}</td>
                    <td style={{ textAlign: 'center' }}>
                      <span
                        className="badge badge-blue"
                        style={{
                          fontWeight: 700,
                          padding: '0.2rem 0.55rem',
                          background: '#eff6ff',
                          color: '#005b96',
                        }}
                      >
                        {c.grade}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Thông Báo Mới */}
        <div className="card" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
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
                <BellIcon size={16} />
              </div>
              <div style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--text-main)' }}>
                Thông Báo Mới
              </div>
            </div>
            <Link to="/notifications" style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)' }}>
              Tất cả
            </Link>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', flex: 1 }}>
            {/* Item 1 */}
            <div style={{ paddingBottom: '0.75rem', borderBottom: '1px solid var(--border-subtle)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                <span className="badge badge-blue" style={{ fontSize: '0.68rem', padding: '0.15rem 0.45rem' }}>Khảo thí</span>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Hôm qua</span>
              </div>
              <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '0.2rem' }}>
                Thông báo lịch thi chính thức Học kỳ 2 đợt...
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                Sinh viên kiểm tra kỹ phòng thi, ca thi và mang theo thẻ sinh viên khi vào...
              </div>
            </div>

            {/* Item 2 */}
            <div style={{ paddingBottom: '0.75rem', borderBottom: '1px solid var(--border-subtle)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                <span className="badge badge-blue" style={{ fontSize: '0.68rem', padding: '0.15rem 0.45rem' }}>Đào tạo</span>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>3 ngày trước</span>
              </div>
              <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '0.2rem' }}>
                Kế hoạch đăng ký học phần Học kỳ Hè năm...
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                Hệ thống mở cổng đăng ký từ 09:00 ngày 05/05/2025 theo phân luồng từng...
              </div>
            </div>

            {/* Item 3 */}
            <div style={{ paddingBottom: '0.75rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                <span className="badge badge-blue" style={{ fontSize: '0.68rem', padding: '0.15rem 0.45rem' }}>Công tác SV</span>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>1 tuần trước</span>
              </div>
              <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '0.2rem' }}>
                Công bố kết quả rèn luyện học kỳ 1 năm...
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                Hạn khiếu nại và phúc khảo điểm rèn luyện cấp khoa trước ngày 25/04/2025.
              </div>
            </div>
          </div>

          {/* Support callout */}
          <div
            style={{
              marginTop: '1rem',
              padding: '0.75rem 1rem',
              borderRadius: '8px',
              background: '#f8fafc',
              border: '1px solid var(--border-light)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <span style={{ fontSize: '0.825rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
              Cần hỗ trợ học vụ?
            </span>
            <button
              onClick={() => toast('Hệ thống hỗ trợ học vụ trực tuyến đang mở.', { icon: '💬' })}
              className="btn btn-secondary btn-sm"
              style={{ fontSize: '0.78rem', padding: '0.3rem 0.65rem' }}
            >
              Gửi phiếu
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Row: MOS Certificates, Graduation Checklist, Session */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '1.25rem',
        }}
      >
        {/* Chứng Chỉ MOS */}
        <div className="card" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <div style={{ color: '#005b96' }}>
                <CheckBadgeIcon size={20} />
              </div>
              <div>
                <div style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--text-main)' }}>
                  Chứng Chỉ MOS
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  Microsoft Office Specialist Standard
                </div>
              </div>
            </div>
            <span className="badge badge-green" style={{ fontSize: '0.7rem', fontWeight: 700 }}>
              Đã Hoàn Thành
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.65rem', marginTop: '1rem' }}>
            <div style={{ background: '#f8fafc', padding: '0.75rem 0.5rem', borderRadius: '8px', textAlign: 'center', border: '1px solid var(--border-light)' }}>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>WORD</div>
              <div style={{ fontSize: '0.95rem', fontWeight: 800, color: '#005b96', margin: '0.2rem 0' }}>Đạt</div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>920/1000</div>
            </div>

            <div style={{ background: '#f8fafc', padding: '0.75rem 0.5rem', borderRadius: '8px', textAlign: 'center', border: '1px solid var(--border-light)' }}>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>EXCEL</div>
              <div style={{ fontSize: '0.95rem', fontWeight: 800, color: '#005b96', margin: '0.2rem 0' }}>Đạt</div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>890/1000</div>
            </div>

            <div style={{ background: '#f8fafc', padding: '0.75rem 0.5rem', borderRadius: '8px', textAlign: 'center', border: '1px solid var(--border-light)' }}>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>PPT</div>
              <div style={{ fontSize: '0.95rem', fontWeight: 800, color: '#005b96', margin: '0.2rem 0' }}>Đạt</div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>950/1000</div>
            </div>
          </div>
        </div>

        {/* Điều Kiện Tốt Nghiệp */}
        <div className="card" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <div style={{ color: '#005b96' }}>
                <CapIcon size={20} />
              </div>
              <div>
                <div style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--text-main)' }}>
                  Điều Kiện Tốt Nghiệp
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  6/7 điều kiện đã hoàn tất
                </div>
              </div>
            </div>
            <span className="badge badge-blue" style={{ fontSize: '0.7rem', fontWeight: 700 }}>
              Tiến độ 85%
            </span>
          </div>

          {/* Progress bar */}
          <div style={{ width: '100%', height: '7px', background: '#e2e8f0', borderRadius: '999px', margin: '0.75rem 0 1rem', overflow: 'hidden' }}>
            <div style={{ width: '85%', height: '100%', background: '#005b96', borderRadius: '999px' }}></div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.8rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Tín chỉ tích lũy (132/135)</span>
              <span style={{ color: 'var(--accent-orange)', fontWeight: 700 }}>⏳</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Chứng chỉ Tin học (MOS)</span>
              <span style={{ color: 'var(--accent-green)', fontWeight: 700 }}>✓</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Chứng chỉ Ngoại ngữ (B1/VSTEP)</span>
              <span style={{ color: 'var(--accent-green)', fontWeight: 700 }}>✓</span>
            </div>
          </div>
        </div>

        {/* Phiên Đăng Nhập */}
        <div className="card" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
              <ShieldIcon size={18} className="text-primary" />
              <div style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--text-main)' }}>
                Phiên đăng nhập
              </div>
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
              IP: <strong>14.161.42.10</strong> • An toàn
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
              Trình duyệt: Chrome trên Windows (Hiện tại)
            </div>
          </div>

          <button
            onClick={() => {
              logout();
              navigate('/login');
            }}
            className="btn btn-secondary btn-sm"
            style={{ marginTop: '1rem', alignSelf: 'flex-start', color: '#b91c1c' }}
          >
            <LogoutIcon size={14} />
            <span>Đăng xuất tài khoản</span>
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * AdminStudentDetailPage - Xem chi tiết sinh viên (dùng lại layout thông tin cá nhân)
 * Tabs: Hồ sơ, Lịch học, Điểm, Lịch thi, Chuyên cần, CTĐT, Đăng ký HP
 */
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import toast from 'react-hot-toast';
import {
  UserIcon, CalendarIcon, StarIcon, ExamIcon, CheckBadgeIcon, BookOpenIcon,
  ChevronLeftIcon, MailIcon, PhoneIcon, MapPinIcon, BuildingIcon,
} from '../../components/Icons';

export default function AdminStudentDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('profile');

  useEffect(() => {
    setLoading(true);
    api.get(`/admin/students/${id}/full-details`)
      .then(res => setData(res.data?.data || res.data))
      .catch(() => toast.error('Không thể tải thông tin sinh viên'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="loading-center"><div className="spinner spinner-lg"></div></div>;
  if (!data) return <div className="admin-page"><p>Không tìm thấy sinh viên</p></div>;

  const sv = data.student || data.profile || data;
  const grades = data.grades || [];
  const schedule = data.schedule || [];
  const exams = data.exams || [];
  const attendance = data.attendance || [];
  const curriculum = data.curriculum || [];
  const registration = data.registration || [];

  const tabs = [
    { key: 'profile', label: 'Hồ sơ', icon: UserIcon },
    { key: 'schedule', label: 'Lịch học', icon: CalendarIcon },
    { key: 'grades', label: 'Điểm', icon: StarIcon },
    { key: 'exams', label: 'Lịch thi', icon: ExamIcon },
    { key: 'attendance', label: 'Chuyên cần', icon: CheckBadgeIcon },
    { key: 'curriculum', label: 'CTĐT', icon: BookOpenIcon },
    { key: 'registration', label: 'Đăng ký HP', icon: BookOpenIcon },
  ];

  return (
    <div className="admin-page">
      {/* Back button */}
      <button className="btn btn-ghost" onClick={() => navigate('/admin/students')} style={{ marginBottom: '1rem' }}>
        <ChevronLeftIcon size={16} /> Quay lại danh sách
      </button>

      {/* Profile Card Header */}
      <div className="admin-card student-profile-header">
        <div className="profile-avatar-lg">
          {(sv.FullName || '?').charAt(0).toUpperCase()}
        </div>
        <div className="profile-info-main">
          <h2>{sv.FullName}</h2>
          <div className="profile-meta">
            <span className="code-badge">{sv.StudentId}</span>
            <span className={`status-badge ${sv.AcademicStatus === 'Đang học' ? 'active' : 'inactive'}`}>
              {sv.AcademicStatus || 'Đang học'}
            </span>
            <span className="text-muted">• {sv.EducationType || 'Đại học Chính quy'}</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="admin-tabs" style={{ marginTop: '1.5rem' }}>
        {tabs.map(t => {
          const Icon = t.icon;
          return (
            <button
              key={t.key}
              className={`admin-tab ${activeTab === t.key ? 'active' : ''}`}
              onClick={() => setActiveTab(t.key)}
            >
              <Icon size={15} />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="admin-card" style={{ marginTop: '1rem' }}>
        {activeTab === 'profile' && (
          <div className="student-detail-profile">
            <div className="detail-grid">
              <div className="detail-section">
                <h4><BuildingIcon size={16} /> Khoa & Chuyên ngành</h4>
                <p><b>Khoa:</b> {sv.FacultyName || '—'}</p>
                <p><b>Ngành:</b> {sv.MajorName || '—'}</p>
              </div>
              <div className="detail-section">
                <h4><UserIcon size={16} /> Lớp sinh hoạt</h4>
                <p><b>Lớp:</b> {sv.ClassName || '—'}</p>
                <p><b>Khóa:</b> {sv.Cohort || sv.EnrollmentYear || '—'}</p>
              </div>
              <div className="detail-section">
                <h4><CalendarIcon size={16} /> Ngày sinh & Giới tính</h4>
                <p><b>Ngày sinh:</b> {sv.DateOfBirth ? new Date(sv.DateOfBirth).toLocaleDateString('vi-VN') : '—'}</p>
                <p><b>Giới tính:</b> {sv.Gender || '—'}</p>
              </div>
              <div className="detail-section">
                <h4><MailIcon size={16} /> Liên hệ</h4>
                <p><b>Email:</b> {sv.Email || '—'}</p>
                <p><b>SĐT:</b> {sv.Phone || '—'}</p>
                <p><b>Địa chỉ:</b> {sv.Address || '—'}</p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'schedule' && (
          <div>
            <h3 style={{ marginBottom: '1rem' }}>Lịch học (suy ra từ đăng ký HP)</h3>
            {schedule.length === 0 ? (
              <p className="text-muted">Chưa có lịch học</p>
            ) : (
              <table className="admin-table compact">
                <thead><tr><th>Thứ</th><th>Tiết</th><th>Môn học</th><th>Phòng</th><th>GV</th></tr></thead>
                <tbody>
                  {schedule.map((s, i) => (
                    <tr key={i}>
                      <td>{s.Thu || s.DayOfWeek || '—'}</td>
                      <td>{s.Tiet || s.Period || '—'}</td>
                      <td>{s.TenHocPhan || s.CourseName || '—'}</td>
                      <td>{s.PhongHoc || s.Room || '—'}</td>
                      <td>{s.GiangVien || s.Instructor || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {activeTab === 'grades' && (
          <div>
            <h3 style={{ marginBottom: '1rem' }}>Bảng điểm</h3>
            {grades.length === 0 ? (
              <p className="text-muted">Chưa có điểm</p>
            ) : (
              <table className="admin-table compact">
                <thead><tr><th>Mã HP</th><th>Tên học phần</th><th>Số TC</th><th>Điểm QT</th><th>Điểm thi</th><th>Điểm TK</th><th>Điểm chữ</th></tr></thead>
                <tbody>
                  {grades.map((g, i) => (
                    <tr key={i}>
                      <td><span className="code-badge">{g.MaHocPhan || g.CourseCode || '—'}</span></td>
                      <td>{g.TenHocPhan || g.CourseName || '—'}</td>
                      <td>{g.SoTinChi || g.Credits || '—'}</td>
                      <td>{g.DiemQuaTrinh ?? g.Midterm ?? '—'}</td>
                      <td>{g.DiemThi ?? g.Final ?? '—'}</td>
                      <td className="fw-600">{g.DiemTongKet ?? g.Total ?? '—'}</td>
                      <td>{g.DiemChu ?? g.LetterGrade ?? '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {activeTab === 'exams' && (
          <div>
            <h3 style={{ marginBottom: '1rem' }}>Lịch thi</h3>
            {exams.length === 0 ? (
              <p className="text-muted">Chưa có lịch thi</p>
            ) : (
              <table className="admin-table compact">
                <thead><tr><th>Môn thi</th><th>Ngày</th><th>Ca</th><th>Phòng</th><th>Hình thức</th></tr></thead>
                <tbody>
                  {exams.map((e, i) => (
                    <tr key={i}>
                      <td>{e.TenHocPhan || e.CourseName || '—'}</td>
                      <td>{e.NgayThi ? new Date(e.NgayThi).toLocaleDateString('vi-VN') : '—'}</td>
                      <td>{e.CaThi || e.Session || '—'}</td>
                      <td>{e.PhongThi || e.Room || '—'}</td>
                      <td>{e.HinhThucThi || e.Format || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {activeTab === 'attendance' && (
          <div>
            <h3 style={{ marginBottom: '1rem' }}>Điểm danh / Chuyên cần</h3>
            {attendance.length === 0 ? (
              <p className="text-muted">Chưa có dữ liệu điểm danh</p>
            ) : (
              <table className="admin-table compact">
                <thead><tr><th>Môn</th><th>Ngày</th><th>Trạng thái</th><th>Ghi chú</th></tr></thead>
                <tbody>
                  {attendance.map((a, i) => (
                    <tr key={i}>
                      <td>{a.TenHocPhan || a.CourseName || '—'}</td>
                      <td>{a.Ngay ? new Date(a.Ngay).toLocaleDateString('vi-VN') : '—'}</td>
                      <td>
                        <span className={`status-badge ${a.TrangThai === 'Có mặt' || a.Status === 'Present' ? 'active' : 'inactive'}`}>
                          {a.TrangThai || a.Status || '—'}
                        </span>
                      </td>
                      <td>{a.GhiChu || a.Note || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {activeTab === 'curriculum' && (
          <div>
            <h3 style={{ marginBottom: '1rem' }}>Chương trình đào tạo</h3>
            {curriculum.length === 0 ? (
              <p className="text-muted">Chưa có dữ liệu CTĐT</p>
            ) : (
              <table className="admin-table compact">
                <thead><tr><th>Mã HP</th><th>Tên học phần</th><th>Số TC</th><th>Loại</th><th>HK</th></tr></thead>
                <tbody>
                  {curriculum.map((c, i) => (
                    <tr key={i}>
                      <td><span className="code-badge">{c.MaHocPhan || c.CourseCode || '—'}</span></td>
                      <td>{c.TenHocPhan || c.CourseName || '—'}</td>
                      <td>{c.SoTinChi || c.Credits || '—'}</td>
                      <td>{c.LoaiHocPhan || c.Type || '—'}</td>
                      <td>{c.HocKy || c.Semester || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {activeTab === 'registration' && (
          <div>
            <h3 style={{ marginBottom: '1rem' }}>Đăng ký học phần</h3>
            {registration.length === 0 ? (
              <p className="text-muted">Chưa có đăng ký</p>
            ) : (
              <table className="admin-table compact">
                <thead><tr><th>Mã LHP</th><th>Tên học phần</th><th>Nhóm</th><th>Trạng thái</th><th>Ngày ĐK</th></tr></thead>
                <tbody>
                  {registration.map((r, i) => (
                    <tr key={i}>
                      <td><span className="code-badge">{r.MaLopHocPhan || r.ClassCode || '—'}</span></td>
                      <td>{r.TenHocPhan || r.CourseName || '—'}</td>
                      <td>{r.Nhom || r.Group || '—'}</td>
                      <td>
                        <span className={`status-badge ${r.TrangThai === 'Đã xác nhận' || r.Status === 'Confirmed' ? 'active' : 'inactive'}`}>
                          {r.TrangThai || r.Status || '—'}
                        </span>
                      </td>
                      <td>{r.NgayDangKy ? new Date(r.NgayDangKy).toLocaleDateString('vi-VN') : '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

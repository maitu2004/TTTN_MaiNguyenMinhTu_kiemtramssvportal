import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';
import StudentFormModal from '../components/StudentFormModal';

function StatusBadge({ status }) {
  const map = {
    'Đang học': 'badge-green',
    'Tốt nghiệp': 'badge-blue',
    'Bảo lưu': 'badge-orange',
    'Thôi học': 'badge-gray',
    'Đình chỉ': 'badge-red',
  };
  return <span className={`badge ${map[status] || 'badge-gray'}`}>{status}</span>;
}

export default function StudentDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isStaff, isAdmin } = useAuth();

  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showEditModal, setShowEditModal] = useState(false);
  const [faculties, setFaculties] = useState([]);
  const [majors, setMajors] = useState([]);

  const fetchStudent = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/students/${id}`);
      setStudent(res.data.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Không thể tải thông tin sinh viên.');
      setStudent(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudent();
    api.get('/faculties').then(r => setFaculties(r.data.data || [])).catch(() => {});
    api.get('/majors').then(r => setMajors(r.data.data || [])).catch(() => {});
  }, [id]);

  const handleDelete = async () => {
    if (!window.confirm(`Bạn có chắc chắn muốn xóa sinh viên ${student.FullName} (${student.StudentId})?`)) {
      return;
    }

    try {
      await api.delete(`/students/${student.StudentId}`);
      toast.success('Xóa sinh viên thành công!');
      navigate('/search');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Không thể xóa sinh viên.');
    }
  };

  if (loading) {
    return (
      <div className="page fade-in">
        <div className="loading-center" style={{ minHeight: '50vh' }}>
          <div className="spinner spinner-lg"></div>
          <span>Đang tải thông tin chi tiết sinh viên...</span>
        </div>
      </div>
    );
  }

  if (!student) {
    return (
      <div className="page fade-in">
        <div className="card text-center" style={{ padding: '3rem 1.5rem' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🔍</div>
          <h2>Không tìm thấy sinh viên</h2>
          <p style={{ color: 'var(--text-secondary)', margin: '1rem 0' }}>
            Mã sinh viên <strong>{id}</strong> không tồn tại trong hệ thống.
          </p>
          <Link to="/search" className="btn btn-primary">
            ← Quay lại trang tìm kiếm
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page fade-in">
      {/* Top action bar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <button className="btn btn-secondary" onClick={() => navigate('/search')}>
          ← Quay lại danh sách
        </button>

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          {isStaff && (
            <button className="btn btn-primary" onClick={() => setShowEditModal(true)}>
              ✏️ Chỉnh sửa thông tin
            </button>
          )}

          {isAdmin && (
            <button className="btn btn-danger" onClick={handleDelete}>
              🗑️ Xóa sinh viên
            </button>
          )}
        </div>
      </div>

      {/* Privacy Notice Banner if Restricted */}
      {student.isRestricted ? (
        <div className="card mb-3" style={{ borderLeft: '4px solid var(--accent-orange)', marginBottom: '1.5rem', background: 'rgba(245, 158, 11, 0.08)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
            <span style={{ fontSize: '1.6rem' }}>🔒</span>
            <div>
              <strong style={{ color: 'var(--accent-orange)', fontSize: '1rem' }}>Chế độ xem giới hạn (Sinh viên khác)</strong>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: '0.2rem' }}>
                Theo quy định bảo mật thông tin, khi tra cứu sinh viên khác bạn chỉ có thể xem <strong>Mã số sinh viên</strong>, <strong>Họ và tên</strong> và <strong>Tình trạng học tập</strong>. Các thông tin cá nhân và điểm tích lũy được bảo vệ riêng tư.
              </p>
            </div>
          </div>
        </div>
      ) : (
        user?.role === 'Student' && (
          <div className="card mb-3" style={{ borderLeft: '4px solid var(--accent-green)', marginBottom: '1.5rem', background: 'rgba(16, 185, 129, 0.08)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <span style={{ fontSize: '1.4rem' }}>👤</span>
              <div>
                <strong style={{ color: 'var(--accent-green)' }}>Hồ sơ cá nhân của bạn</strong>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                  Bạn đang xem đầy đủ thông tin học tập và lý lịch cá nhân của chính mình.
                </p>
              </div>
            </div>
          </div>
        )
      )}

      {/* Main Student Header Card */}
      <div className="card mb-3" style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap' }}>
          <div
            style={{
              width: '80px',
              height: '80px',
              borderRadius: '50%',
              background: student.isRestricted
                ? 'linear-gradient(135deg, #64748b, #475569)'
                : 'linear-gradient(135deg, var(--accent-blue), var(--accent-cyan))',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '2rem',
              fontWeight: 700,
              color: '#fff',
              boxShadow: 'var(--shadow)',
            }}
          >
            {student.FullName?.charAt(0)?.toUpperCase() || 'S'}
          </div>

          <div style={{ flex: 1, minWidth: '240px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '0.25rem' }}>
              <h1 style={{ fontSize: '1.75rem', fontWeight: 700 }}>{student.FullName}</h1>
              <StatusBadge status={student.AcademicStatus} />
            </div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
              Mã sinh viên: <strong style={{ color: 'var(--accent-cyan)' }}>{student.StudentId}</strong>
              {!student.isRestricted && (
                <> | Lớp: <strong style={{ color: 'var(--text-primary)' }}>{student.ClassName || 'Chưa xếp lớp'}</strong></>
              )}
            </p>
          </div>
        </div>
      </div>

      {/* Detail info grids - Only render full info if NOT restricted */}
      {student.isRestricted ? (
        <div className="card" style={{ maxWidth: '600px', margin: '0 auto' }}>
          <h2 style={{ fontSize: '1.15rem', marginBottom: '1.25rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            📋 Thông tin công khai
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border)', paddingBottom: '0.75rem' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Mã số sinh viên (MSSV):</span>
              <strong style={{ color: 'var(--accent-cyan)', fontFamily: 'monospace', fontSize: '1.1rem' }}>{student.StudentId}</strong>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border)', paddingBottom: '0.75rem' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Họ và tên:</span>
              <strong style={{ fontSize: '1.05rem' }}>{student.FullName}</strong>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Tình trạng học tập:</span>
              <StatusBadge status={student.AcademicStatus} />
            </div>
          </div>
        </div>
      ) : (
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '1.5rem' }}>
        {/* Academic Details */}
        <div className="card">
          <h2 style={{ fontSize: '1.15rem', marginBottom: '1.25rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            📚 Thông tin học tập
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Khoa:</span>
              <strong>{student.FacultyName || 'N/A'}</strong>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Ngành học:</span>
              <strong>{student.MajorName || 'N/A'}</strong>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Lớp học:</span>
              <strong>{student.ClassName || 'N/A'}</strong>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Năm nhập học:</span>
              <strong>{student.EnrollmentYear || 'N/A'}</strong>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Hệ đào tạo:</span>
              <strong>{student.EducationType || 'N/A'}</strong>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Điểm GPA tích lũy:</span>
              <span
                style={{
                  fontSize: '1.15rem',
                  fontWeight: 700,
                  color: student.GPA >= 3.6 ? 'var(--accent-purple)' : student.GPA >= 3.2 ? 'var(--accent-green)' : student.GPA >= 2.5 ? 'var(--accent-blue)' : 'var(--accent-orange)'
                }}
              >
                {student.GPA !== null && student.GPA !== undefined ? `${student.GPA.toFixed(2)} / 4.0` : 'Chưa có điểm'}
              </span>
            </div>
          </div>
        </div>

        {/* Personal Details */}
        <div className="card">
          <h2 style={{ fontSize: '1.15rem', marginBottom: '1.25rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            👤 Thông tin cá nhân & Liên hệ
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Giới tính:</span>
              <strong>{student.Gender || 'N/A'}</strong>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Ngày sinh:</span>
              <strong>
                {student.DateOfBirth
                  ? new Date(student.DateOfBirth).toLocaleDateString('vi-VN')
                  : 'N/A'}
              </strong>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Email:</span>
              <strong style={{ color: 'var(--accent-blue)' }}>{student.Email || 'N/A'}</strong>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Số điện thoại:</span>
              <strong>{student.Phone || 'N/A'}</strong>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Địa chỉ:</span>
              <strong style={{ textAlign: 'right', maxWidth: '60%' }}>{student.Address || 'N/A'}</strong>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Cập nhật lần cuối:</span>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                {student.UpdatedAt
                  ? new Date(student.UpdatedAt).toLocaleString('vi-VN')
                  : 'N/A'}
              </span>
            </div>
          </div>
        </div>
      </div>
      )}

      {/* Edit Student Modal */}
      {showEditModal && (
        <StudentFormModal
          student={student}
          onClose={() => setShowEditModal(false)}
          onSaved={fetchStudent}
          faculties={faculties}
          majors={majors}
        />
      )}
    </div>
  );
}

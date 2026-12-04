import { useState, useEffect } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';

const EDUCATION_TYPES = ['Chính quy', 'Liên thông', 'Vừa làm vừa học', 'Từ xa'];
const STATUS_OPTIONS = ['Đang học', 'Bảo lưu', 'Tốt nghiệp', 'Thôi học', 'Đình chỉ'];

export default function StudentFormModal({ student, onClose, onSaved, faculties = [], majors = [] }) {
  const isEdit = Boolean(student);

  const [formData, setFormData] = useState({
    studentId: '',
    fullName: '',
    dateOfBirth: '',
    gender: 'Nam',
    email: '',
    phone: '',
    facultyId: '',
    majorId: '',
    classId: '',
    enrollmentYear: new Date().getFullYear(),
    educationType: 'Chính quy',
    academicStatus: 'Đang học',
    gpa: '',
    address: '',
  });

  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [availableMajors, setAvailableMajors] = useState([]);

  // Load initial student data if editing
  useEffect(() => {
    if (student) {
      setFormData({
        studentId: student.StudentId || '',
        fullName: student.FullName || '',
        dateOfBirth: student.DateOfBirth ? student.DateOfBirth.split('T')[0] : '',
        gender: student.Gender || 'Nam',
        email: student.Email || '',
        phone: student.Phone || '',
        facultyId: student.FacultyId || '',
        majorId: student.MajorId || '',
        classId: student.ClassId || '',
        enrollmentYear: student.EnrollmentYear || new Date().getFullYear(),
        educationType: student.EducationType || 'Chính quy',
        academicStatus: student.AcademicStatus || 'Đang học',
        gpa: student.GPA !== null && student.GPA !== undefined ? student.GPA : '',
        address: student.Address || '',
      });
    }
  }, [student]);

  // Load classes
  useEffect(() => {
    api.get('/classes')
      .then(res => setClasses(res.data.data || []))
      .catch(() => {});
  }, []);

  // Filter or load majors based on selected faculty
  useEffect(() => {
    if (formData.facultyId) {
      api.get(`/majors?facultyId=${formData.facultyId}`)
        .then(res => setAvailableMajors(res.data.data || []))
        .catch(() => setAvailableMajors(majors));
    } else {
      setAvailableMajors(majors);
    }
  }, [formData.facultyId, majors]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
      // Reset major and class if faculty changes
      ...(name === 'facultyId' ? { majorId: '', classId: '' } : {}),
      ...(name === 'majorId' ? { classId: '' } : {})
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.studentId.trim() || !formData.fullName.trim()) {
      toast.error('MSSV và Họ tên không được để trống.');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        studentId: formData.studentId.trim(),
        fullName: formData.fullName.trim(),
        dateOfBirth: formData.dateOfBirth || null,
        gender: formData.gender,
        email: formData.email.trim(),
        phone: formData.phone.trim() || null,
        classId: formData.classId ? parseInt(formData.classId) : null,
        majorId: formData.majorId ? parseInt(formData.majorId) : null,
        enrollmentYear: parseInt(formData.enrollmentYear) || new Date().getFullYear(),
        educationType: formData.educationType,
        academicStatus: formData.academicStatus,
        gpa: formData.gpa !== '' ? parseFloat(formData.gpa) : null,
        address: formData.address.trim() || null,
      };

      if (isEdit) {
        await api.put(`/students/${formData.studentId}`, payload);
        toast.success('Cập nhật thông tin sinh viên thành công!');
      } else {
        await api.post('/students', payload);
        toast.success('Thêm sinh viên mới thành công!');
      }

      onSaved();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Có lỗi xảy ra, vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  // Filter classes by selected major
  const filteredClasses = formData.majorId
    ? classes.filter(c => c.MajorId === parseInt(formData.majorId))
    : classes;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" style={{ maxWidth: '640px' }} onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2 style={{ fontSize: '1.25rem', fontWeight: 600 }}>
            {isEdit ? '✏️ Chỉnh sửa sinh viên' : '➕ Thêm sinh viên mới'}
          </h2>
          <button
            type="button"
            className="btn btn-ghost"
            style={{ padding: '0.25rem 0.5rem', fontSize: '1.25rem' }}
            onClick={onClose}
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '1rem' }}>
              <div>
                <label className="form-label">Mã sinh viên (MSSV) *</label>
                <input
                  type="text"
                  name="studentId"
                  className="form-control"
                  placeholder="VD: 22A010099"
                  value={formData.studentId}
                  onChange={handleChange}
                  disabled={isEdit}
                  required
                />
              </div>

              <div>
                <label className="form-label">Họ và tên *</label>
                <input
                  type="text"
                  name="fullName"
                  className="form-control"
                  placeholder="VD: Nguyễn Văn A"
                  value={formData.fullName}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <label className="form-label">Ngày sinh</label>
                <input
                  type="date"
                  name="dateOfBirth"
                  className="form-control"
                  value={formData.dateOfBirth}
                  onChange={handleChange}
                />
              </div>

              <div>
                <label className="form-label">Giới tính</label>
                <select
                  name="gender"
                  className="form-control"
                  value={formData.gender}
                  onChange={handleChange}
                >
                  <option value="Nam">Nam</option>
                  <option value="Nữ">Nữ</option>
                  <option value="Khác">Khác</option>
                </select>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <label className="form-label">Email *</label>
                <input
                  type="email"
                  name="email"
                  className="form-control"
                  placeholder="email@student.edu.vn"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <div>
                <label className="form-label">Số điện thoại</label>
                <input
                  type="tel"
                  name="phone"
                  className="form-control"
                  placeholder="VD: 0901234567"
                  value={formData.phone}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <label className="form-label">Khoa</label>
                <select
                  name="facultyId"
                  className="form-control"
                  value={formData.facultyId}
                  onChange={handleChange}
                >
                  <option value="">-- Chọn Khoa --</option>
                  {faculties.map(f => (
                    <option key={f.FacultyId} value={f.FacultyId}>
                      {f.FacultyName}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="form-label">Ngành học</label>
                <select
                  name="majorId"
                  className="form-control"
                  value={formData.majorId}
                  onChange={handleChange}
                >
                  <option value="">-- Chọn Ngành --</option>
                  {availableMajors.map(m => (
                    <option key={m.MajorId} value={m.MajorId}>
                      {m.MajorName}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
              <div>
                <label className="form-label">Lớp học</label>
                <select
                  name="classId"
                  className="form-control"
                  value={formData.classId}
                  onChange={handleChange}
                >
                  <option value="">-- Chọn Lớp --</option>
                  {filteredClasses.map(c => (
                    <option key={c.ClassId} value={c.ClassId}>
                      {c.ClassName}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="form-label">Năm nhập học</label>
                <input
                  type="number"
                  name="enrollmentYear"
                  className="form-control"
                  min="2000"
                  max="2100"
                  value={formData.enrollmentYear}
                  onChange={handleChange}
                />
              </div>

              <div>
                <label className="form-label">Điểm GPA (hệ 4)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  max="4"
                  name="gpa"
                  className="form-control"
                  placeholder="VD: 3.5"
                  value={formData.gpa}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <label className="form-label">Hệ đào tạo</label>
                <select
                  name="educationType"
                  className="form-control"
                  value={formData.educationType}
                  onChange={handleChange}
                >
                  {EDUCATION_TYPES.map(t => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="form-label">Tình trạng học tập</label>
                <select
                  name="academicStatus"
                  className="form-control"
                  value={formData.academicStatus}
                  onChange={handleChange}
                >
                  {STATUS_OPTIONS.map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="form-label">Địa chỉ</label>
              <input
                type="text"
                name="address"
                className="form-control"
                placeholder="VD: 123 Nguyễn Văn Cừ, Q.5, TP.HCM"
                value={formData.address}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
              disabled={loading}
            >
              Hủy
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? (
                <>
                  <div className="spinner spinner-sm"></div>
                  <span>Đang lưu...</span>
                </>
              ) : (
                isEdit ? 'Lưu thay đổi' : 'Thêm sinh viên'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

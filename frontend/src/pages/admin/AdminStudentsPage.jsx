/**
 * AdminStudentsPage - Quản lý sinh viên
 * Search, filter Faculty/Major/Class, pagination, Add/Edit/Delete modal, CSV import/export
 */
import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '../../services/api';
import toast from 'react-hot-toast';
import {
  PlusIcon, EditIcon, TrashIcon, SearchIcon, UploadIcon, DownloadIcon,
  ChevronLeftIcon, ChevronRightIcon,
} from '../../components/Icons';

export default function AdminStudentsPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [students, setStudents] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [facultyFilter, setFacultyFilter] = useState('');
  const [majorFilter, setMajorFilter] = useState('');
  const [classFilter, setClassFilter] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 20;

  // Structure data for filters
  const [structure, setStructure] = useState({ faculties: [], majors: [], classes: [] });

  // Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editData, setEditData] = useState(null);
  const [formValues, setFormValues] = useState({});
  const [saving, setSaving] = useState(false);

  // Confirm delete
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  // CSV file ref
  const csvInputRef = useRef(null);

  useEffect(() => {
    api.get('/admin/structure/all').then(res => {
      setStructure(res.data?.data || res.data || { faculties: [], majors: [], classes: [] });
    }).catch(() => {});
  }, []);

  const fetchStudents = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (facultyFilter) params.set('facultyId', facultyFilter);
      if (majorFilter) params.set('majorId', majorFilter);
      if (classFilter) params.set('classId', classFilter);
      params.set('page', page);
      params.set('pageSize', pageSize);

      const res = await api.get(`/admin/students?${params.toString()}`);
      const list = res.data?.data;
      setStudents(Array.isArray(list) ? list : (list?.students || []));
      setTotal(res.data?.pagination?.totalCount ?? (Array.isArray(list) ? list.length : 0));
    } catch { toast.error('Lỗi khi tải danh sách sinh viên'); }
    setLoading(false);
  }, [search, facultyFilter, majorFilter, classFilter, page]);

  useEffect(() => { fetchStudents(); }, [fetchStudents]);

  const totalPages = Math.ceil(total / pageSize) || 1;

  // Modal handlers
  const openAdd = () => {
    setEditData(null);
    setFormValues({
      studentId: '',
      fullName: '',
      dateOfBirth: '',
      gender: 'Nam',
      email: '',
      phone: '',
      majorId: '',
      classId: '',
      enrollmentYear: new Date().getFullYear(),
      educationType: 'Chính quy',
      academicStatus: 'Đang học',
      address: '',
      createAccount: false,
      accountPassword: '',
    });
    setModalOpen(true);
  };

  const openEdit = (sv) => {
    setEditData(sv);
    setFormValues({
      studentId: sv.StudentId,
      fullName: sv.FullName,
      dateOfBirth: sv.DateOfBirth ? sv.DateOfBirth.split('T')[0] : '',
      gender: sv.Gender || 'Nam',
      email: sv.Email || '',
      phone: sv.Phone || '',
      classId: sv.ClassId || '',
      majorId: sv.MajorId || '',
      enrollmentYear: sv.EnrollmentYear || new Date().getFullYear(),
      educationType: sv.EducationType || 'Chính quy',
      address: sv.Address || '',
      academicStatus: sv.AcademicStatus || 'Đang học',
      gpa: sv.GPA ?? '',
    });
    setModalOpen(true);
  };

  const handleFormChange = (field, value) => {
    setFormValues(prev => ({
      ...prev,
      [field]: value,
      ...(field === 'majorId' ? { classId: '' } : {}),
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!formValues.studentId?.trim() || !formValues.fullName?.trim() || !formValues.email?.trim()) {
      toast.error('Vui lòng nhập đầy đủ MSSV, họ tên và email sinh viên.');
      return;
    }
    if (!editData && formValues.createAccount && (!formValues.accountPassword || formValues.accountPassword.length < 6)) {
      toast.error('Mật khẩu tài khoản sinh viên phải có tối thiểu 6 ký tự.');
      return;
    }
    setSaving(true);
    try {
      if (editData) {
        await api.put(`/admin/students/${editData.StudentId}`, formValues);
        toast.success('Cập nhật sinh viên thành công!');
      } else {
        const res = await api.post('/admin/students', formValues);
        toast.success(res.data?.message || 'Thêm sinh viên thành công!');
      }
      setModalOpen(false);
      fetchStudents();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Lỗi khi lưu sinh viên');
    }
    setSaving(false);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/admin/students/${deleteTarget.StudentId}`);
      toast.success('Xóa sinh viên thành công!');
      setConfirmOpen(false);
      setDeleteTarget(null);
      fetchStudents();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Không thể xóa sinh viên');
      setConfirmOpen(false);
    }
  };

  // CSV Export
  const handleExportCSV = () => {
    const headers = ['MSSV', 'Họ tên', 'Ngày sinh', 'Giới tính', 'Email', 'SĐT', 'Lớp', 'Trạng thái'];
    const rows = students.map(s => [
      s.StudentId, s.FullName,
      s.DateOfBirth ? new Date(s.DateOfBirth).toLocaleDateString('vi-VN') : '',
      s.Gender || '', s.Email || '', s.Phone || '',
      s.ClassName || '', s.AcademicStatus || '',
    ]);
    const csv = [headers.join(','), ...rows.map(r => r.map(c => `"${(c || '').replace(/"/g, '""')}"`).join(','))].join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `danh_sach_sinh_vien_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Đã xuất file CSV!');
  };

  // CSV Import
  const handleImportCSV = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);
    try {
      await api.post('/admin/students/import-csv', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success('Nhập dữ liệu từ CSV thành công!');
      fetchStudents();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Lỗi nhập CSV');
    }
    e.target.value = '';
  };

  const filteredMajors = (structure.majors || []).filter(m => !facultyFilter || String(m.FacultyId) === String(facultyFilter));
  const filteredClasses = (structure.classes || []).filter(c => {
    if (majorFilter) return String(c.MajorId) === String(majorFilter);
    if (facultyFilter) return filteredMajors.some(m => String(m.MajorId) === String(c.MajorId));
    return true;
  });

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <h1>Quản lý sinh viên</h1>
        <p className="admin-page-subtitle">Tìm kiếm, thêm mới, chỉnh sửa thông tin sinh viên</p>
      </div>

      {/* Toolbar */}
      <div className="admin-toolbar">
        <form className="admin-search-bar" onSubmit={e => { e.preventDefault(); setPage(1); }}>
          <SearchIcon size={15} />
          <input
            type="text"
            placeholder="Tìm MSSV, họ tên, email..."
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
          />
        </form>
        <select className="admin-filter-select" value={facultyFilter} onChange={e => { setFacultyFilter(e.target.value); setMajorFilter(''); setClassFilter(''); setPage(1); }}>
          <option value="">Tất cả khoa</option>
          {(structure.faculties || []).map(f => <option key={f.FacultyId} value={f.FacultyId}>{f.FacultyName}</option>)}
        </select>
        <select className="admin-filter-select" value={majorFilter} onChange={e => { setMajorFilter(e.target.value); setClassFilter(''); setPage(1); }}>
          <option value="">Tất cả ngành</option>
          {filteredMajors.map(m => <option key={m.MajorId} value={m.MajorId}>{m.MajorName}</option>)}
        </select>
        <select className="admin-filter-select" value={classFilter} onChange={e => { setClassFilter(e.target.value); setPage(1); }}>
          <option value="">Tất cả lớp</option>
          {filteredClasses.map(c => <option key={c.ClassId} value={c.ClassId}>{c.ClassName}</option>)}
        </select>
      </div>

      <div className="admin-toolbar" style={{ marginTop: '0.5rem' }}>
        <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Tổng: <b>{total}</b> sinh viên</span>
        <div style={{ flex: 1 }} />
        <input type="file" accept=".csv" ref={csvInputRef} onChange={handleImportCSV} style={{ display: 'none' }} />
        <button className="btn btn-ghost" onClick={() => csvInputRef.current?.click()}>
          <UploadIcon size={15} /> Nhập CSV
        </button>
        <button className="btn btn-ghost" onClick={handleExportCSV}>
          <DownloadIcon size={15} /> Xuất CSV
        </button>
        <button className="btn btn-primary" onClick={openAdd}>
          <PlusIcon size={16} /> Thêm SV
        </button>
      </div>

      {/* Table */}
      <div className="admin-card" style={{ padding: 0, marginTop: '1rem' }}>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>MSSV</th>
                <th>Họ và tên</th>
                <th>Lớp</th>
                <th>Khoa</th>
                <th>Email</th>
                <th>Trạng thái</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} className="empty-row"><div className="spinner"></div></td></tr>
              ) : students.length === 0 ? (
                <tr><td colSpan={7} className="empty-row">Không tìm thấy sinh viên nào</td></tr>
              ) : students.map(sv => (
                <tr key={sv.StudentId} className="clickable-row" onClick={() => navigate(`/admin/students/${sv.StudentId}`)}>
                  <td><span className="code-badge">{sv.StudentId}</span></td>
                  <td className="fw-600">{sv.FullName}</td>
                  <td>{sv.ClassName || '—'}</td>
                  <td>{sv.FacultyName || '—'}</td>
                  <td className="text-muted">{sv.Email || '—'}</td>
                  <td>
                    <span className={`status-badge ${sv.AcademicStatus === 'Đang học' ? 'active' : 'inactive'}`}>
                      {sv.AcademicStatus || 'Đang học'}
                    </span>
                  </td>
                  <td className="actions-cell" onClick={e => e.stopPropagation()}>
                    <button className="btn-icon" onClick={() => openEdit(sv)} title="Sửa"><EditIcon size={15} /></button>
                    <button className="btn-icon danger" onClick={() => { setDeleteTarget(sv); setConfirmOpen(true); }} title="Xóa"><TrashIcon size={15} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="admin-pagination">
          <button className="btn btn-ghost btn-sm" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>
            <ChevronLeftIcon size={14} /> Trước
          </button>
          <span className="page-info">Trang {page} / {totalPages}</span>
          <button className="btn btn-ghost btn-sm" disabled={page >= totalPages} onClick={() => setPage(p => p + 1)}>
            Sau <ChevronRightIcon size={14} />
          </button>
        </div>
      )}

      {/* Add/Edit Modal */}
      {modalOpen && (
        <div className="modal-overlay" onClick={() => setModalOpen(false)}>
          <div className="modal-box modal-lg" onClick={e => e.stopPropagation()}>
            <h3>{editData ? 'Chỉnh sửa sinh viên' : 'Thêm sinh viên mới'}</h3>
            <form onSubmit={handleSave} className="modal-form">
              <div className="form-grid-2">
                <div className="form-group">
                  <label>MSSV <span style={{ color: '#ef4444' }}>*</span></label>
                  <input type="text" value={formValues.studentId || ''} onChange={e => handleFormChange('studentId', e.target.value)} required disabled={!!editData} />
                </div>
                <div className="form-group">
                  <label>Họ và tên <span style={{ color: '#ef4444' }}>*</span></label>
                  <input type="text" value={formValues.fullName || ''} onChange={e => handleFormChange('fullName', e.target.value)} required />
                </div>
                <div className="form-group">
                  <label>Ngày sinh</label>
                  <input type="date" value={formValues.dateOfBirth || ''} onChange={e => handleFormChange('dateOfBirth', e.target.value)} />
                </div>
                <div className="form-group">
                  <label>Giới tính</label>
                  <select value={formValues.gender || 'Nam'} onChange={e => handleFormChange('gender', e.target.value)}>
                    <option value="Nam">Nam</option>
                    <option value="Nữ">Nữ</option>
                    <option value="Khác">Khác</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Email <span style={{ color: '#ef4444' }}>*</span></label>
                  <input type="email" value={formValues.email || ''} onChange={e => handleFormChange('email', e.target.value)} required placeholder="VD: sv@student.edu.vn" />
                </div>
                <div className="form-group">
                  <label>Số điện thoại</label>
                  <input type="text" value={formValues.phone || ''} onChange={e => handleFormChange('phone', e.target.value)} placeholder="VD: 0901234567" />
                </div>
                <div className="form-group">
                  <label>Ngành</label>
                  <select value={formValues.majorId || ''} onChange={e => handleFormChange('majorId', e.target.value)}>
                    <option value="">-- Chọn --</option>
                    {(structure.majors || []).map(m => <option key={m.MajorId} value={m.MajorId}>{m.MajorName}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Lớp</label>
                  <select value={formValues.classId || ''} onChange={e => handleFormChange('classId', e.target.value)}>
                    <option value="">-- Chọn --</option>
                    {(structure.classes || []).filter(c => !formValues.majorId || String(c.MajorId) === String(formValues.majorId)).map(c => (
                      <option key={c.ClassId} value={c.ClassId}>{c.ClassName}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Năm nhập học</label>
                  <input
                    type="number"
                    min="2000"
                    max="2100"
                    value={formValues.enrollmentYear ?? ''}
                    onChange={e => handleFormChange('enrollmentYear', e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>Hệ đào tạo</label>
                  <select value={formValues.educationType || 'Chính quy'} onChange={e => handleFormChange('educationType', e.target.value)}>
                    <option value="Chính quy">Chính quy</option>
                    <option value="Liên thông">Liên thông</option>
                    <option value="Vừa làm vừa học">Vừa làm vừa học</option>
                    <option value="Từ xa">Từ xa</option>
                  </select>
                </div>
                <div className="form-group full-width">
                  <label>Địa chỉ</label>
                  <input type="text" value={formValues.address || ''} onChange={e => handleFormChange('address', e.target.value)} />
                </div>
                <div className="form-group">
                  <label>Trạng thái</label>
                  <select value={formValues.academicStatus || 'Đang học'} onChange={e => handleFormChange('academicStatus', e.target.value)}>
                    <option value="Đang học">Đang học</option>
                    <option value="Bảo lưu">Bảo lưu</option>
                    <option value="Thôi học">Thôi học</option>
                    <option value="Tốt nghiệp">Tốt nghiệp</option>
                    <option value="Đình chỉ">Đình chỉ</option>
                  </select>
                </div>
                {!editData && (
                  <div className="form-group full-width" style={{ background: '#f8fafc', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', marginBottom: formValues.createAccount ? '10px' : 0 }}>
                      <input
                        type="checkbox"
                        checked={Boolean(formValues.createAccount)}
                        onChange={e => handleFormChange('createAccount', e.target.checked)}
                        style={{ width: 'auto' }}
                      />
                      <span>Tạo luôn tài khoản đăng nhập (tên đăng nhập là MSSV)</span>
                    </label>
                    {formValues.createAccount && (
                      <div>
                        <label style={{ display: 'block', marginBottom: '4px' }}>
                          Mật khẩu đăng nhập <span style={{ color: '#ef4444' }}>*</span>
                        </label>
                        <input
                          type="password"
                          value={formValues.accountPassword || ''}
                          onChange={e => handleFormChange('accountPassword', e.target.value)}
                          required
                          minLength={6}
                          placeholder="Tối thiểu 6 ký tự"
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-ghost" onClick={() => setModalOpen(false)}>Hủy</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Đang lưu...' : 'Lưu'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirm Delete Modal */}
      {confirmOpen && (
        <div className="modal-overlay" onClick={() => { setConfirmOpen(false); setDeleteTarget(null); }}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <h3>Xóa sinh viên</h3>
            <p style={{ margin: '1rem 0', color: 'var(--text-secondary)' }}>
              Bạn có chắc chắn muốn xóa sinh viên <b>{deleteTarget?.FullName}</b> ({deleteTarget?.StudentId})?
            </p>
            <div className="modal-actions">
              <button className="btn btn-ghost" onClick={() => { setConfirmOpen(false); setDeleteTarget(null); }}>Hủy</button>
              <button className="btn btn-danger" onClick={handleDelete}>Xóa</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

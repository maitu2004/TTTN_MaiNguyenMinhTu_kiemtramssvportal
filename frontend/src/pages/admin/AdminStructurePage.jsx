/**
 * AdminStructurePage - Quản lý Khoa - Ngành - Lớp
 * CRUD với cascading filter: Khoa → Ngành → Lớp
 * Không cho xóa nếu còn dữ liệu con
 */
import { useState, useEffect, useCallback } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { PlusIcon, EditIcon, TrashIcon, SearchIcon } from '../../components/Icons';

function ConfirmModal({ open, title, message, onConfirm, onCancel }) {
  if (!open) return null;
  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="modal-box" onClick={e => e.stopPropagation()}>
        <h3>{title}</h3>
        <p style={{ margin: '1rem 0', color: 'var(--text-secondary)' }}>{message}</p>
        <div className="modal-actions">
          <button className="btn btn-ghost" onClick={onCancel}>Hủy</button>
          <button className="btn btn-danger" onClick={onConfirm}>Xóa</button>
        </div>
      </div>
    </div>
  );
}

function FormModal({ open, title, fields, values, onChange, onSubmit, onCancel, loading }) {
  if (!open) return null;
  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="modal-box" onClick={e => e.stopPropagation()}>
        <h3>{title}</h3>
        <form onSubmit={onSubmit} className="modal-form">
          {fields.map(f => (
            <div key={f.name} className="form-group">
              <label>{f.label} {f.required && <span style={{ color: '#ef4444' }}>*</span>}</label>
              {f.type === 'select' ? (
                <select value={values[f.name] || ''} onChange={e => onChange(f.name, e.target.value)} required={f.required}>
                  <option value="">-- Chọn --</option>
                  {(f.options || []).map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              ) : (
                <input
                  type={f.type || 'text'}
                  value={values[f.name] || ''}
                  onChange={e => onChange(f.name, e.target.value)}
                  required={f.required}
                  placeholder={f.placeholder}
                />
              )}
            </div>
          ))}
          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" onClick={onCancel}>Hủy</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Đang lưu...' : 'Lưu'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function AdminStructurePage() {
  const [activeTab, setActiveTab] = useState('faculty'); // 'faculty' | 'major' | 'class'
  const [allData, setAllData] = useState({ faculties: [], majors: [], classes: [] });
  const [loading, setLoading] = useState(true);

  // Filters
  const [selectedFaculty, setSelectedFaculty] = useState('');
  const [selectedMajor, setSelectedMajor] = useState('');

  // Modal state
  const [formOpen, setFormOpen] = useState(false);
  const [formValues, setFormValues] = useState({});
  const [isEdit, setIsEdit] = useState(false);
  const [saving, setSaving] = useState(false);

  // Confirm delete
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const fetchAll = useCallback(async () => {
    try {
      const res = await api.get('/admin/structure/all');
      setAllData(res.data?.data || res.data || { faculties: [], majors: [], classes: [] });
    } catch { toast.error('Không thể tải dữ liệu cấu trúc'); }
    setLoading(false);
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const faculties = allData.faculties || [];
  const majors = (allData.majors || []).filter(m => !selectedFaculty || String(m.FacultyId) === String(selectedFaculty));
  const classes = (allData.classes || []).filter(c => {
    if (selectedMajor) return String(c.MajorId) === String(selectedMajor);
    if (selectedFaculty) return String(c.FacultyId) === String(selectedFaculty);
    return true;
  });

  // ─── CRUD handlers ───
  const openAdd = () => {
    setIsEdit(false);
    setFormValues(activeTab === 'major' ? { FacultyId: selectedFaculty } : activeTab === 'class' ? { MajorId: selectedMajor, FacultyId: selectedFaculty } : {});
    setFormOpen(true);
  };

  const openEdit = (item) => {
    setIsEdit(true);
    setFormValues({ ...item });
    setFormOpen(true);
  };

  const confirmDelete = (item) => {
    setDeleteTarget(item);
    setConfirmOpen(true);
  };

  const handleFormChange = (name, value) => {
    setFormValues(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const endpoints = { faculty: 'faculties', major: 'majors', class: 'classes' };
      const endpoint = `/admin/${endpoints[activeTab]}`;
      if (isEdit) {
        const idKey = activeTab === 'faculty' ? 'FacultyId' : activeTab === 'major' ? 'MajorId' : 'ClassId';
        await api.put(`${endpoint}/${formValues[idKey]}`, formValues);
        toast.success('Cập nhật thành công!');
      } else {
        await api.post(endpoint, formValues);
        toast.success('Thêm mới thành công!');
      }
      setFormOpen(false);
      fetchAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Lỗi khi lưu dữ liệu');
    }
    setSaving(false);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      const endpoints = { faculty: 'faculties', major: 'majors', class: 'classes' };
      const idKey = activeTab === 'faculty' ? 'FacultyId' : activeTab === 'major' ? 'MajorId' : 'ClassId';
      await api.delete(`/admin/${endpoints[activeTab]}/${deleteTarget[idKey]}`);
      toast.success('Xóa thành công!');
      setConfirmOpen(false);
      setDeleteTarget(null);
      fetchAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Không thể xóa');
      setConfirmOpen(false);
    }
  };

  // ─── Form field configs ───
  const formFields = {
    faculty: [
      { name: 'FacultyName', label: 'Tên khoa', required: true, placeholder: 'VD: Công nghệ thông tin' },
      { name: 'FacultyCode', label: 'Mã khoa', required: true, placeholder: 'VD: CNTT' },
    ],
    major: [
      { name: 'FacultyId', label: 'Thuộc khoa', required: true, type: 'select', options: faculties.map(f => ({ value: f.FacultyId, label: f.FacultyName })) },
      { name: 'MajorName', label: 'Tên ngành', required: true, placeholder: 'VD: Kỹ thuật phần mềm' },
      { name: 'MajorCode', label: 'Mã ngành', required: true, placeholder: 'VD: KTPM' },
    ],
    class: [
      { name: 'FacultyId', label: 'Khoa', required: true, type: 'select', options: faculties.map(f => ({ value: f.FacultyId, label: f.FacultyName })) },
      { name: 'MajorId', label: 'Ngành', required: true, type: 'select', options: majors.map(m => ({ value: m.MajorId, label: m.MajorName })) },
      { name: 'ClassName', label: 'Tên lớp', required: true, placeholder: 'VD: CNTT 01 - K66' },
      { name: 'ClassCode', label: 'Mã lớp', placeholder: 'VD: CNTT01K66' },
      { name: 'Cohort', label: 'Khóa', placeholder: 'VD: 2021-2025' },
    ],
  };

  const tabs = [
    { key: 'faculty', label: 'Khoa' },
    { key: 'major', label: 'Ngành' },
    { key: 'class', label: 'Lớp' },
  ];

  const tabLabels = { faculty: 'Khoa', major: 'Ngành', class: 'Lớp' };

  if (loading) return <div className="loading-center"><div className="spinner spinner-lg"></div></div>;

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <h1>Khoa - Ngành - Lớp</h1>
        <p className="admin-page-subtitle">Quản lý cấu trúc đào tạo của nhà trường</p>
      </div>

      {/* Tabs */}
      <div className="admin-tabs">
        {tabs.map(t => (
          <button
            key={t.key}
            className={`admin-tab ${activeTab === t.key ? 'active' : ''}`}
            onClick={() => setActiveTab(t.key)}
          >
            {t.label}
            <span className="tab-count">
              {t.key === 'faculty' ? faculties.length : t.key === 'major' ? majors.length : classes.length}
            </span>
          </button>
        ))}
      </div>

      {/* Filters */}
      <div className="admin-toolbar">
        {(activeTab === 'major' || activeTab === 'class') && (
          <select
            className="admin-filter-select"
            value={selectedFaculty}
            onChange={e => { setSelectedFaculty(e.target.value); setSelectedMajor(''); }}
          >
            <option value="">Tất cả khoa</option>
            {(allData.faculties || []).map(f => <option key={f.FacultyId} value={f.FacultyId}>{f.FacultyName}</option>)}
          </select>
        )}
        {activeTab === 'class' && (
          <select
            className="admin-filter-select"
            value={selectedMajor}
            onChange={e => setSelectedMajor(e.target.value)}
          >
            <option value="">Tất cả ngành</option>
            {((allData.majors || []).filter(m => !selectedFaculty || String(m.FacultyId) === String(selectedFaculty))).map(m => (
              <option key={m.MajorId} value={m.MajorId}>{m.MajorName}</option>
            ))}
          </select>
        )}
        <div style={{ flex: 1 }} />
        <button className="btn btn-primary" onClick={openAdd}>
          <PlusIcon size={16} /> Thêm {tabLabels[activeTab]}
        </button>
      </div>

      {/* Table */}
      <div className="admin-card" style={{ padding: 0 }}>
        <div className="admin-table-wrap">
          {activeTab === 'faculty' && (
            <table className="admin-table">
              <thead><tr><th>#</th><th>Mã khoa</th><th>Tên khoa</th><th>Số ngành</th><th>Số SV</th><th></th></tr></thead>
              <tbody>
                {faculties.map((f, i) => {
                  const majorCount = (allData.majors || []).filter(m => m.FacultyId === f.FacultyId).length;
                  const svCount = f.StudentCount || 0;
                  return (
                    <tr key={f.FacultyId}>
                      <td>{i + 1}</td>
                      <td><span className="code-badge">{f.FacultyCode}</span></td>
                      <td className="fw-600">{f.FacultyName}</td>
                      <td>{majorCount}</td>
                      <td>{svCount}</td>
                      <td className="actions-cell">
                        <button className="btn-icon" onClick={() => openEdit(f)} title="Sửa"><EditIcon size={15} /></button>
                        <button className="btn-icon danger" onClick={() => confirmDelete(f)} title="Xóa"><TrashIcon size={15} /></button>
                      </td>
                    </tr>
                  );
                })}
                {faculties.length === 0 && <tr><td colSpan={6} className="empty-row">Chưa có dữ liệu</td></tr>}
              </tbody>
            </table>
          )}

          {activeTab === 'major' && (
            <table className="admin-table">
              <thead><tr><th>#</th><th>Mã ngành</th><th>Tên ngành</th><th>Thuộc khoa</th><th></th></tr></thead>
              <tbody>
                {majors.map((m, i) => {
                  const faculty = faculties.find(f => f.FacultyId === m.FacultyId);
                  return (
                    <tr key={m.MajorId}>
                      <td>{i + 1}</td>
                      <td><span className="code-badge">{m.MajorCode}</span></td>
                      <td className="fw-600">{m.MajorName}</td>
                      <td>{faculty?.FacultyName || '—'}</td>
                      <td className="actions-cell">
                        <button className="btn-icon" onClick={() => openEdit(m)} title="Sửa"><EditIcon size={15} /></button>
                        <button className="btn-icon danger" onClick={() => confirmDelete(m)} title="Xóa"><TrashIcon size={15} /></button>
                      </td>
                    </tr>
                  );
                })}
                {majors.length === 0 && <tr><td colSpan={5} className="empty-row">Chưa có dữ liệu</td></tr>}
              </tbody>
            </table>
          )}

          {activeTab === 'class' && (
            <table className="admin-table">
              <thead><tr><th>#</th><th>Mã lớp</th><th>Tên lớp</th><th>Ngành</th><th>Khóa</th><th></th></tr></thead>
              <tbody>
                {classes.map((c, i) => (
                  <tr key={c.ClassId}>
                    <td>{i + 1}</td>
                    <td><span className="code-badge">{c.ClassCode || '—'}</span></td>
                    <td className="fw-600">{c.ClassName}</td>
                    <td>{c.MajorName || '—'}</td>
                    <td>{c.Cohort || '—'}</td>
                    <td className="actions-cell">
                      <button className="btn-icon" onClick={() => openEdit(c)} title="Sửa"><EditIcon size={15} /></button>
                      <button className="btn-icon danger" onClick={() => confirmDelete(c)} title="Xóa"><TrashIcon size={15} /></button>
                    </td>
                  </tr>
                ))}
                {classes.length === 0 && <tr><td colSpan={6} className="empty-row">Chưa có dữ liệu</td></tr>}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Form Modal */}
      <FormModal
        open={formOpen}
        title={`${isEdit ? 'Sửa' : 'Thêm'} ${tabLabels[activeTab]}`}
        fields={formFields[activeTab]}
        values={formValues}
        onChange={handleFormChange}
        onSubmit={handleSave}
        onCancel={() => setFormOpen(false)}
        loading={saving}
      />

      {/* Confirm Delete */}
      <ConfirmModal
        open={confirmOpen}
        title={`Xóa ${tabLabels[activeTab]}`}
        message={`Bạn có chắc chắn muốn xóa "${deleteTarget?.FacultyName || deleteTarget?.MajorName || deleteTarget?.ClassName || ''}"? Hành động này không thể hoàn tác.`}
        onConfirm={handleDelete}
        onCancel={() => { setConfirmOpen(false); setDeleteTarget(null); }}
      />
    </div>
  );
}

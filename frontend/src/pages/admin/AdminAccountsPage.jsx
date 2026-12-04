/**
 * AdminAccountsPage - Quản lý tài khoản
 * Tạo TK, đặt lại MK, khóa/mở khóa, đổi vai trò
 */
import { useState, useEffect, useCallback } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import {
  PlusIcon, SearchIcon, KeyIcon, LockIcon, UnlockIcon, ShieldIcon,
  ChevronLeftIcon, ChevronRightIcon,
} from '../../components/Icons';

export default function AdminAccountsPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const pageSize = 20;

  // Create account modal
  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState({ username: '', password: '', fullName: '', role: 'Student', email: '', studentId: '' });
  const [showCreatePw, setShowCreatePw] = useState(false);
  const [creating, setCreating] = useState(false);

  // Reset password modal
  const [resetTarget, setResetTarget] = useState(null);
  const [newPassword, setNewPassword] = useState('');
  const [resetting, setResetting] = useState(false);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      params.set('page', page);
      params.set('pageSize', pageSize);
      const res = await api.get(`/admin/users?${params.toString()}`);
      const list = res.data?.data;
      setUsers(Array.isArray(list) ? list : (list?.users || []));
      setTotal(res.data?.pagination?.totalCount ?? (Array.isArray(list) ? list.length : 0));
    } catch { toast.error('Không thể tải danh sách tài khoản'); }
    setLoading(false);
  }, [search, page]);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const totalPages = Math.ceil(total / pageSize) || 1;

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!createForm.password || createForm.password.length < 6) {
      toast.error('Mật khẩu phải có tối thiểu 6 ký tự');
      return;
    }
    setCreating(true);
    try {
      await api.post('/admin/users', createForm);
      toast.success('Tạo tài khoản thành công!');
      setCreateOpen(false);
      setCreateForm({ username: '', password: '', fullName: '', role: 'Student', email: '', studentId: '' });
      setShowCreatePw(false);
      fetchUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Lỗi tạo tài khoản');
    }
    setCreating(false);
  };

  const openResetPassword = (userId, username) => {
    setResetTarget({ userId, username });
    setNewPassword('Sv@123456');
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!resetTarget) return;
    if (!newPassword || newPassword.length < 6) {
      toast.error('Mật khẩu mới phải có tối thiểu 6 ký tự');
      return;
    }
    setResetting(true);
    try {
      await api.put(`/admin/users/${resetTarget.userId}/reset-password`, { newPassword });
      toast.success(`Đã đặt lại mật khẩu cho ${resetTarget.username}`);
      setResetTarget(null);
      setNewPassword('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Lỗi đặt lại mật khẩu');
    }
    setResetting(false);
  };

  const handleToggleLock = async (userId, username, currentLocked) => {
    try {
      await api.put(`/admin/users/${userId}/toggle-lock`, { isActive: Boolean(currentLocked) });
      toast.success(`${currentLocked ? 'Mở khóa' : 'Khóa'} tài khoản ${username} thành công!`);
      fetchUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Lỗi thao tác');
    }
  };

  const handleChangeRole = async (userId, username, newRole) => {
    try {
      await api.put(`/admin/users/${userId}/change-role`, { role: newRole });
      toast.success(`Đã chuyển vai trò ${username} thành ${newRole}`);
      fetchUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Lỗi đổi vai trò');
    }
  };

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <h1>Quản lý tài khoản</h1>
        <p className="admin-page-subtitle">Tạo, khóa, đặt lại mật khẩu và phân quyền tài khoản</p>
      </div>

      <div className="admin-toolbar">
        <form className="admin-search-bar" onSubmit={e => { e.preventDefault(); setPage(1); }}>
          <SearchIcon size={15} />
          <input
            type="text"
            placeholder="Tìm tên đăng nhập, email..."
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
          />
        </form>
        <div style={{ flex: 1 }} />
        <button className="btn btn-primary" onClick={() => setCreateOpen(true)}>
          <PlusIcon size={16} /> Tạo tài khoản
        </button>
      </div>

      {/* Table */}
      <div className="admin-card" style={{ padding: 0, marginTop: '1rem' }}>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Tên đăng nhập</th>
                <th>Họ tên</th>
                <th>Email</th>
                <th>Vai trò</th>
                <th>Trạng thái</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} className="empty-row"><div className="spinner"></div></td></tr>
              ) : users.length === 0 ? (
                <tr><td colSpan={7} className="empty-row">Không tìm thấy tài khoản</td></tr>
              ) : users.map((u, i) => (
                <tr key={u.UserId || u.Id || i}>
                  <td>{(page - 1) * pageSize + i + 1}</td>
                  <td className="fw-600">{u.Username}</td>
                  <td>{u.FullName || '—'}</td>
                  <td className="text-muted">{u.Email || '—'}</td>
                  <td>
                    <select
                      className="inline-select"
                      value={u.Role || 'Student'}
                      onChange={e => handleChangeRole(u.UserId || u.Id, u.Username, e.target.value)}
                    >
                      <option value="Student">Student</option>
                      <option value="Admin">Admin</option>
                      <option value="Staff">Staff</option>
                    </select>
                  </td>
                  <td>
                    <span className={`status-badge ${u.IsLocked ? 'inactive' : 'active'}`}>
                      {u.IsLocked ? 'Bị khóa' : 'Hoạt động'}
                    </span>
                  </td>
                  <td className="actions-cell">
                    <button
                      className="btn-icon"
                      title="Đặt lại mật khẩu"
                      onClick={() => openResetPassword(u.UserId || u.Id, u.Username)}
                    >
                      <KeyIcon size={15} />
                    </button>
                    <button
                      className={`btn-icon ${u.IsLocked ? '' : 'danger'}`}
                      title={u.IsLocked ? 'Mở khóa' : 'Khóa'}
                      onClick={() => handleToggleLock(u.UserId || u.Id, u.Username, u.IsLocked)}
                    >
                      {u.IsLocked ? <UnlockIcon size={15} /> : <LockIcon size={15} />}
                    </button>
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

      {/* Create Account Modal */}
      {createOpen && (
        <div className="modal-overlay" onClick={() => setCreateOpen(false)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <h3>Tạo tài khoản mới</h3>
            <form onSubmit={handleCreate} className="modal-form">
              <div className="form-group">
                <label>Tên đăng nhập <span style={{ color: '#ef4444' }}>*</span></label>
                <input
                  type="text"
                  value={createForm.username}
                  onChange={e => setCreateForm(prev => ({ ...prev, username: e.target.value }))}
                  required
                  placeholder="VD: 22A010001"
                />
              </div>
              <div className="form-group">
                <label>Mật khẩu <span style={{ color: '#ef4444' }}>*</span></label>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <input
                    type={showCreatePw ? 'text' : 'password'}
                    value={createForm.password}
                    onChange={e => setCreateForm(prev => ({ ...prev, password: e.target.value }))}
                    required
                    minLength={6}
                    placeholder="Tối thiểu 6 ký tự (VD: Sv@123456)"
                    style={{ flex: 1 }}
                  />
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={() => setShowCreatePw(v => !v)}
                    style={{ whiteSpace: 'nowrap' }}
                  >
                    {showCreatePw ? 'Ẩn' : 'Hiện'}
                  </button>
                </div>
              </div>
              <div className="form-group">
                <label>Họ và tên</label>
                <input
                  type="text"
                  value={createForm.fullName}
                  onChange={e => setCreateForm(prev => ({ ...prev, fullName: e.target.value }))}
                  placeholder="VD: Nguyễn Văn A"
                />
              </div>
              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  value={createForm.email}
                  onChange={e => setCreateForm(prev => ({ ...prev, email: e.target.value }))}
                  placeholder="VD: a@example.com"
                />
              </div>
              <div className="form-group">
                <label>Vai trò</label>
                <select
                  value={createForm.role}
                  onChange={e => setCreateForm(prev => ({ ...prev, role: e.target.value }))}
                >
                  <option value="Student">Student</option>
                  <option value="Admin">Admin</option>
                  <option value="Staff">Staff</option>
                </select>
              </div>
              {createForm.role === 'Student' && (
                <div className="form-group">
                  <label>MSSV liên kết (tùy chọn)</label>
                  <input
                    type="text"
                    value={createForm.studentId}
                    onChange={e => setCreateForm(prev => ({ ...prev, studentId: e.target.value }))}
                    placeholder="Để trống nếu tên đăng nhập là MSSV hoặc chưa gắn hồ sơ"
                  />
                </div>
              )}
              <div className="modal-actions">
                <button type="button" className="btn btn-ghost" onClick={() => setCreateOpen(false)}>Hủy</button>
                <button type="submit" className="btn btn-primary" disabled={creating}>
                  {creating ? 'Đang tạo...' : 'Tạo tài khoản'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reset Password Modal */}
      {resetTarget && (
        <div className="modal-overlay" onClick={() => setResetTarget(null)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <h3>Đặt lại mật khẩu</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
              Nhập mật khẩu mới cho tài khoản <b>{resetTarget.username}</b>
            </p>
            <form onSubmit={handleResetPassword} className="modal-form">
              <div className="form-group">
                <label>Mật khẩu mới <span style={{ color: '#ef4444' }}>*</span></label>
                <input
                  type="text"
                  value={newPassword}
                  onChange={e => setNewPassword(e.target.value)}
                  required
                  minLength={6}
                  placeholder="Tối thiểu 6 ký tự"
                />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-ghost" onClick={() => setResetTarget(null)}>Hủy</button>
                <button type="submit" className="btn btn-primary" disabled={resetting}>
                  {resetting ? 'Đang lưu...' : 'Xác nhận'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

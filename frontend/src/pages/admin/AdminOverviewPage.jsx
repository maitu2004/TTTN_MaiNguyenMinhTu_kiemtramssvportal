/**
 * AdminOverviewPage - Tổng quan hệ thống cho Admin
 * 4 stat cards + biểu đồ sinh viên theo khoa + bảng thao tác gần đây
 */
import { useState, useEffect } from 'react';
import api from '../../services/api';
import { UsersIcon, LayersIcon, LockIcon, BuildingIcon } from '../../components/Icons';

export default function AdminOverviewPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/overview')
      .then(res => setData(res.data?.data || res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="loading-center"><div className="spinner spinner-lg"></div></div>
  );

  const stats = data?.stats || {};
  const faculties = data?.facultyDistribution || [];
  const logs = data?.recentLogs || [];
  const maxStudents = Math.max(...faculties.map(f => f.StudentCount || 0), 1);

  const statCards = [
    { label: 'Tổng sinh viên', value: stats.totalStudents || 0, icon: UsersIcon, color: '#005b96', bg: '#e8f2fc' },
    { label: 'Số khoa', value: stats.totalFaculties || 0, icon: BuildingIcon, color: '#8b5cf6', bg: '#f5f3ff' },
    { label: 'Số lớp', value: stats.totalClasses || 0, icon: LayersIcon, color: '#10b981', bg: '#ecfdf5' },
    { label: 'TK bị khóa', value: stats.lockedAccounts || 0, icon: LockIcon, color: '#ef4444', bg: '#fef2f2' },
  ];

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <h1>Tổng quan hệ thống</h1>
        <p className="admin-page-subtitle">Thống kê tổng hợp dữ liệu trên hệ thống EduPortal</p>
      </div>

      {/* Stat Cards */}
      <div className="admin-stat-grid">
        {statCards.map((card, i) => {
          const Icon = card.icon;
          return (
            <div key={i} className="admin-stat-card">
              <div className="stat-card-icon" style={{ background: card.bg, color: card.color }}>
                <Icon size={22} />
              </div>
              <div className="stat-card-info">
                <span className="stat-card-value">{card.value.toLocaleString()}</span>
                <span className="stat-card-label">{card.label}</span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="admin-overview-grid">
        {/* Bar Chart: SV theo khoa */}
        <div className="admin-card">
          <h3 className="admin-card-title">Phân bố sinh viên theo Khoa</h3>
          <div className="admin-bar-chart">
            {faculties.map((f, i) => (
              <div key={i} className="bar-chart-row">
                <span className="bar-label" title={f.FacultyName}>{f.FacultyCode || f.FacultyName}</span>
                <div className="bar-track">
                  <div
                    className="bar-fill"
                    style={{ width: `${(f.StudentCount / maxStudents) * 100}%` }}
                  >
                    <span className="bar-value">{f.StudentCount}</span>
                  </div>
                </div>
              </div>
            ))}
            {faculties.length === 0 && (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Chưa có dữ liệu khoa</p>
            )}
          </div>
        </div>

        {/* Recent Audit Logs */}
        <div className="admin-card">
          <h3 className="admin-card-title">Thao tác gần đây</h3>
          <div className="admin-table-wrap" style={{ maxHeight: '380px', overflowY: 'auto' }}>
            <table className="admin-table compact">
              <thead>
                <tr>
                  <th>Thời gian</th>
                  <th>Người thực hiện</th>
                  <th>Hành động</th>
                  <th>Đối tượng</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log, i) => (
                  <tr key={i}>
                    <td className="text-muted">{new Date(log.CreatedAt).toLocaleString('vi-VN')}</td>
                    <td>{log.Username || '—'}</td>
                    <td>
                      <span className={`action-badge ${log.Action?.toLowerCase()}`}>
                        {log.Action}
                      </span>
                    </td>
                    <td>{log.EntityName ? `${log.EntityName}${log.EntityId ? ` #${log.EntityId}` : ''}` : '—'}</td>
                  </tr>
                ))}
                {logs.length === 0 && (
                  <tr><td colSpan={4} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>Chưa có nhật ký</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

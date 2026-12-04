import { useState } from 'react';
import toast from 'react-hot-toast';
import {
  CapIcon,
  CheckBadgeIcon,
  DownloadIcon,
  StarIcon,
  LaptopIcon,
  ShieldIcon,
  AwardIcon,
} from '../components/Icons';

export default function GraduationStandardsPage() {
  const [showUploadModal, setShowUploadModal] = useState(false);

  const handleDownloadReport = () => {
    toast.success('Đang tạo và tải xuống Báo cáo thẩm định tốt nghiệp (PDF)...');
  };

  return (
    <div className="fade-in">
      {/* Top Banner Header */}
      <div className="page-banner">
        <div>
          <div className="page-pretitle" style={{ gap: '0.5rem' }}>
            <span className="badge badge-blue" style={{ fontSize: '0.72rem', fontWeight: 700 }}>
              NĂM HỌC 2024 – 2025
            </span>
            <span style={{ color: 'var(--text-muted)' }}>•</span>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>Hệ Đào tạo Chính quy</span>
          </div>
          <h1 className="page-title">Điều Kiện Xét Tốt Nghiệp &amp; Chuẩn Đầu Ra</h1>
          <p className="page-subtitle">
            Theo dõi tiến độ tích lũy chứng chỉ ngoại ngữ, tin học MOS và hồ sơ khóa luận theo quyết định khung chuẩn trường.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          <button
            onClick={() => setShowUploadModal(true)}
            className="btn btn-secondary"
            style={{ fontSize: '0.825rem', padding: '0.5rem 0.9rem', gap: '0.4rem' }}
          >
            <span>📤</span>
            <span>Nộp bổ sung chứng chỉ</span>
          </button>

          <button
            onClick={handleDownloadReport}
            className="btn btn-primary"
            style={{
              background: '#005b96',
              borderColor: '#005b96',
              fontSize: '0.825rem',
              padding: '0.5rem 1rem',
              gap: '0.45rem',
            }}
          >
            <DownloadIcon size={15} />
            <span>Tải Báo Cáo Thẩm Định</span>
          </button>
        </div>
      </div>

      {/* 3 Summary Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1.4fr) minmax(0, 0.9fr) minmax(0, 0.9fr)',
          gap: '1.25rem',
          marginBottom: '1.75rem',
        }}
      >
        {/* Card 1: Hội đồng thẩm định học vụ */}
        <div className="card" style={{ padding: '1.4rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>
                HỘI ĐỒNG THẨM ĐỊNH HỌC VỤ
              </div>
              <span className="badge badge-blue" style={{ fontSize: '0.72rem', fontWeight: 700 }}>
                ✓ Hợp lệ vòng 1
              </span>
            </div>

            <div style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--text-main)', lineHeight: 1.1, margin: '0.25rem 0' }}>
              4 / 4 <span style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--text-secondary)' }}>tiêu chí hoàn tất</span>
            </div>

            <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#005b96', marginBottom: '0.35rem' }}>
              Đủ điều kiện xét hồ sơ tốt nghiệp
            </div>

            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.45 }}>
              Tất cả các tiêu chí điều kiện chuẩn đầu ra tiên quyết đã được tổ bảo đảm chất lượng và phòng Đào tạo đối soát thành công.
            </p>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.75rem', color: 'var(--text-muted)', borderTop: '1px solid var(--border-light)', paddingTop: '0.65rem', marginTop: '0.85rem' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: '#005b96', fontWeight: 600 }}>
              <CheckBadgeIcon size={14} />
              <span>Xác thực điện tử qua IIG &amp; Cổng trường</span>
            </span>
            <span>Cập nhật: <strong>24/05/2025</strong></span>
          </div>
        </div>

        {/* Card 2: Tín chỉ tích lũy */}
        <div className="card" style={{ padding: '1.4rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>
                TÍN CHỈ TÍCH LŨY
              </div>
              <div style={{ color: '#005b96' }}>
                <CapIcon size={18} />
              </div>
            </div>

            <div style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--text-main)', lineHeight: 1.1, margin: '0.25rem 0' }}>
              115 <span style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--text-muted)' }}>/ 135 tín chỉ</span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.8rem', color: '#15803d', fontWeight: 600, marginTop: '0.25rem' }}>
              <span>✓</span>
              <span>Đạt chuẩn tiến độ đào tạo</span>
            </div>
          </div>

          <div>
            <div style={{ width: '100%', height: '7px', background: '#e2e8f0', borderRadius: '999px', margin: '0.75rem 0 0.4rem', overflow: 'hidden' }}>
              <div style={{ width: '85.2%', height: '100%', background: '#005b96', borderRadius: '999px' }}></div>
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              Tiến độ hoàn thành: <strong style={{ color: 'var(--text-main)' }}>85.2%</strong>
            </div>
          </div>
        </div>

        {/* Card 3: Điểm GPA tích lũy */}
        <div className="card" style={{ padding: '1.4rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>
                ĐIỂM GPA TÍCH LŨY
              </div>
              <div style={{ color: '#005b96' }}>
                <AwardIcon size={18} />
              </div>
            </div>

            <div style={{ fontSize: '1.85rem', fontWeight: 800, color: '#005b96', lineHeight: 1.1, margin: '0.25rem 0' }}>
              3.65 <span style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--text-muted)' }}>/ 4.00</span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.8rem', color: '#005b96', fontWeight: 600, marginTop: '0.25rem' }}>
              <span>🏅</span>
              <span>Xếp loại: Xuất sắc (Chuẩn &ge; 2.0)</span>
            </div>
          </div>

          <div>
            <div style={{ width: '100%', height: '7px', background: '#e2e8f0', borderRadius: '999px', margin: '0.75rem 0 0.4rem', overflow: 'hidden' }}>
              <div style={{ width: '89.2%', height: '100%', background: '#10b981', borderRadius: '999px' }}></div>
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              Hệ số quy đổi 10: <strong style={{ color: 'var(--text-main)' }}>8.92 / 10.0</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Standards Section Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          <h2 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--text-main)' }}>
            Hồ Sơ Chuẩn Đầu Ra Bắt Buộc
          </h2>
          <span className="badge badge-blue" style={{ fontSize: '0.72rem', fontWeight: 700 }}>
            4 Yêu cầu
          </span>
        </div>

        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
          Quy chế xét tốt nghiệp ĐH số 492/QĐ-ĐH
        </div>
      </div>

      {/* Large Card: MỤC 01 • TIN HỌC (strictly matching Image 2) */}
      <div className="card" style={{ padding: '1.5rem', marginBottom: '1.25rem', background: '#ffffff' }}>
        {/* Card Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
            <div
              style={{
                width: '42px',
                height: '42px',
                borderRadius: '10px',
                background: '#eff6ff',
                color: '#005b96',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <LaptopIcon size={20} />
            </div>

            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.03em' }}>
                MỤC 01 • TIN HỌC • <span style={{ fontWeight: 500 }}>Yêu cầu: Đạt 03 chứng chỉ (Word, Excel, PowerPoint)</span>
              </div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-main)', marginTop: '0.15rem' }}>
                Chứng Chỉ Tin Học Quốc Tế MOS (Microsoft Office Specialist)
              </h3>
            </div>
          </div>

          <span
            className="badge badge-blue"
            style={{
              background: '#eff6ff',
              color: '#005b96',
              fontWeight: 700,
              padding: '0.35rem 0.75rem',
              fontSize: '0.75rem',
            }}
          >
            • ĐÃ HOÀN THÀNH
          </span>
        </div>

        {/* 3 Detail Boxes */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '1rem',
            marginBottom: '1.25rem',
          }}
        >
          {/* Box 1: Word */}
          <div style={{ background: '#f8fafc', padding: '1.15rem', borderRadius: '10px', border: '1px solid var(--border-light)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem' }}>
              <strong style={{ fontSize: '0.875rem', color: 'var(--text-main)' }}>MOS Word 2019</strong>
              <span className="badge badge-blue" style={{ fontSize: '0.68rem', fontWeight: 700 }}>
                ĐÃ ĐẠT
              </span>
            </div>

            <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#005b96', lineHeight: 1.1, marginBottom: '0.5rem' }}>
              920 <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 500 }}>/ 1000 điểm</span>
            </div>

            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
              Ngày cấp: <strong>12/03/2023</strong>
            </div>
          </div>

          {/* Box 2: Excel */}
          <div style={{ background: '#f8fafc', padding: '1.15rem', borderRadius: '10px', border: '1px solid var(--border-light)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem' }}>
              <strong style={{ fontSize: '0.875rem', color: 'var(--text-main)' }}>MOS Excel 2019</strong>
              <span className="badge badge-blue" style={{ fontSize: '0.68rem', fontWeight: 700 }}>
                ĐÃ ĐẠT
              </span>
            </div>

            <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#005b96', lineHeight: 1.1, marginBottom: '0.5rem' }}>
              880 <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 500 }}>/ 1000 điểm</span>
            </div>

            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
              Ngày cấp: <strong>15/04/2023</strong>
            </div>
          </div>

          {/* Box 3: PowerPoint */}
          <div style={{ background: '#f8fafc', padding: '1.15rem', borderRadius: '10px', border: '1px solid var(--border-light)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem' }}>
              <strong style={{ fontSize: '0.875rem', color: 'var(--text-main)' }}>MOS PowerPoint 2019</strong>
              <span className="badge badge-blue" style={{ fontSize: '0.68rem', fontWeight: 700 }}>
                ĐÃ ĐẠT
              </span>
            </div>

            <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#005b96', lineHeight: 1.1, marginBottom: '0.5rem' }}>
              950 <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 500 }}>/ 1000 điểm</span>
            </div>

            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
              Ngày cấp: <strong>20/05/2023</strong>
            </div>
          </div>
        </div>

        {/* Footer Bar */}
        <div
          style={{
            padding: '0.75rem 1rem',
            borderRadius: '8px',
            background: '#f8fafc',
            border: '1px solid var(--border-light)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '0.5rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            <ShieldIcon size={16} className="text-primary" />
            <span>
              Đánh giá chung Chuẩn Tin học: <strong>ĐÃ HOÀN THÀNH</strong> (Đã đồng bộ tự động và xác thực với tổ chức khảo thí IIG Vietnam)
            </span>
          </div>

          <span
            style={{
              fontSize: '0.75rem',
              fontWeight: 700,
              color: '#005b96',
              textTransform: 'uppercase',
              letterSpacing: '0.04em',
            }}
          >
            HỒ SƠ ĐIỆN TỬ HỢP LỆ
          </span>
        </div>
      </div>

      {/* Large Card: MỤC 02 • NGOẠI NGỮ */}
      <div className="card" style={{ padding: '1.5rem', marginBottom: '1.25rem', background: '#ffffff' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
            <div
              style={{
                width: '42px',
                height: '42px',
                borderRadius: '10px',
                background: '#eff6ff',
                color: '#005b96',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <StarIcon size={20} />
            </div>

            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.03em' }}>
                MỤC 02 • NGOẠI NGỮ • <span style={{ fontWeight: 500 }}>Yêu cầu: Đạt B1 VSTEP hoặc IELTS &ge; 5.5</span>
              </div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-main)', marginTop: '0.15rem' }}>
                Chứng Chỉ Tiếng Anh Quốc Tế (IELTS Academic)
              </h3>
            </div>
          </div>

          <span className="badge badge-green" style={{ fontWeight: 700, padding: '0.35rem 0.75rem' }}>
            • ĐÃ HOÀN THÀNH
          </span>
        </div>

        <div style={{ marginTop: '1rem', padding: '1rem', background: '#f8fafc', borderRadius: '8px', border: '1px solid var(--border-light)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div>
            <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-main)' }}>Chứng chỉ IELTS Academic: <strong>6.5 Overall</strong></div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>Listening: 6.5 | Reading: 7.0 | Writing: 6.0 | Speaking: 6.5 • Cấp ngày: 18/08/2023</div>
          </div>
          <span className="badge badge-blue" style={{ fontWeight: 700 }}>Tương đương B2+</span>
        </div>
      </div>

      {/* Modal nộp bổ sung chứng chỉ */}
      {showUploadModal && (
        <div className="modal-overlay" onClick={() => setShowUploadModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>📤 Nộp bổ sung hồ sơ chứng chỉ</h3>
              <button className="btn btn-ghost" onClick={() => setShowUploadModal(false)}>✕</button>
            </div>
            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Loại chuẩn đầu ra *</label>
                <select className="form-control">
                  <option>Tin học quốc tế (MOS, IC3)</option>
                  <option>Ngoại ngữ (IELTS, TOEIC, VSTEP)</option>
                  <option>Chứng chỉ GD Quốc phòng - An ninh</option>
                  <option>Chứng chỉ GD Thể chất</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Mã số chứng chỉ / Số hiệu văn bằng *</label>
                <input type="text" className="form-control" placeholder="VD: MOS-12345678" />
              </div>
              <div className="form-group">
                <label className="form-label">Tải lên bản sao / file scan PDF (tối đa 10MB) *</label>
                <input type="file" className="form-control" />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowUploadModal(false)}>Hủy</button>
              <button
                className="btn btn-primary"
                onClick={() => {
                  toast.success('Hồ sơ đã được gửi lên Hội đồng thẩm định!');
                  setShowUploadModal(false);
                }}
              >
                Gửi hồ sơ thẩm định
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

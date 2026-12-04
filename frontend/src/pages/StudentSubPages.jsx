import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  StarIcon,
  AwardIcon,
  CheckBadgeIcon,
  BellIcon,
  PrinterIcon,
  DownloadIcon,
} from '../components/Icons';

/* ==============================================================
   1. GRADES VIEW (/grades)
   ============================================================== */
export function GradesPage() {
  const [selectedTerm, setSelectedTerm] = useState('all');

  const semesters = [
    {
      term: 'Học kỳ 1 • 2024–2025',
      gpaTerm: '3.68',
      creditsTerm: 18,
      courses: [
        { code: 'IT3010', name: 'Lập trình Web nâng cao', tc: 3, score10: '9.0', score4: '4.0', letter: 'A+' },
        { code: 'IT3042', name: 'Cơ sở dữ liệu phân tán', tc: 3, score10: '8.5', score4: '3.7', letter: 'A' },
        { code: 'IT2080', name: 'An toàn & Bảo mật hệ thống', tc: 2, score10: '8.0', score4: '3.5', letter: 'B+' },
        { code: 'ENG201', name: 'Tiếng Anh chuyên ngành IT', tc: 3, score10: '8.8', score4: '3.7', letter: 'A' },
        { code: 'IT3022', name: 'Kiến trúc phần mềm ứng dụng', tc: 4, score10: '8.6', score4: '3.7', letter: 'A' },
        { code: 'IT3090', name: 'Thực hành mạng máy tính', tc: 1, score10: '9.2', score4: '4.0', letter: 'A+' },
      ],
    },
    {
      term: 'Học kỳ 2 • 2023–2024',
      gpaTerm: '3.45',
      creditsTerm: 19,
      courses: [
        { code: 'IT2011', name: 'Cấu trúc dữ liệu & Giải thuật', tc: 4, score10: '8.2', score4: '3.5', letter: 'B+' },
        { code: 'IT2012', name: 'Lập trình hướng đối tượng', tc: 3, score10: '8.8', score4: '3.7', letter: 'A' },
        { code: 'MATH103', name: 'Xác suất thống kê', tc: 3, score10: '7.8', score4: '3.0', letter: 'B' },
        { code: 'IT2015', name: 'Hệ quản trị cơ sở dữ liệu', tc: 3, score10: '8.5', score4: '3.7', letter: 'A' },
      ],
    },
  ];

  return (
    <div className="fade-in">
      <div className="page-banner">
        <div>
          <div className="page-pretitle">KẾT QUẢ ĐÀO TẠO</div>
          <h1 className="page-title">Điểm Thi &amp; Bảng Điểm</h1>
          <p className="page-subtitle">Xem chi tiết kết quả học tập từng học kỳ và điểm tổng kết toàn khóa.</p>
        </div>

        <div style={{ display: 'flex', gap: '0.65rem' }}>
          <button onClick={() => window.print()} className="btn btn-primary" style={{ background: '#005b96', borderColor: '#005b96' }}>
            <PrinterIcon size={15} />
            <span>In bảng điểm</span>
          </button>
        </div>
      </div>

      {/* Summary KPI */}
      <div className="kpi-grid-4">
        <div className="card" style={{ padding: '1.25rem' }}>
          <div className="kpi-label">GPA Tích Lũy</div>
          <div className="kpi-value" style={{ color: '#005b96' }}>3.68 <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>/ 4.0</span></div>
          <div style={{ fontSize: '0.75rem', color: 'var(--accent-green)', fontWeight: 600, marginTop: '0.2rem' }}>Xếp loại: Xuất sắc</div>
        </div>
        <div className="card" style={{ padding: '1.25rem' }}>
          <div className="kpi-label">Tín Chỉ Đã Tích Lũy</div>
          <div className="kpi-value">118 <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>/ 145</span></div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>Đạt tiến độ 81%</div>
        </div>
        <div className="card" style={{ padding: '1.25rem' }}>
          <div className="kpi-label">Điểm Hệ 10 Tích Lũy</div>
          <div className="kpi-value">8.42</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>Thang điểm 10</div>
        </div>
        <div className="card" style={{ padding: '1.25rem' }}>
          <div className="kpi-label">Học Kỳ Hiện Tại</div>
          <div className="kpi-value" style={{ fontSize: '1.15rem', color: '#005b96' }}>Học kỳ 1</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>Năm học 2024–2025</div>
        </div>
      </div>

      {/* Course Tables by Semester */}
      {semesters.map((sem, idx) => (
        <div key={idx} className="card" style={{ marginBottom: '1.5rem', padding: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', borderBottom: '1px solid var(--border-light)', paddingBottom: '0.75rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <StarIcon size={18} className="text-primary" />
              <h2 style={{ fontSize: '1.05rem', fontWeight: 800 }}>{sem.term}</h2>
            </div>
            <div style={{ display: 'flex', gap: '0.75rem', fontSize: '0.825rem' }}>
              <span className="badge badge-blue">GPA kỳ: {sem.gpaTerm}</span>
              <span className="badge badge-gray">Số tín chỉ: {sem.creditsTerm}</span>
            </div>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Mã HP</th>
                  <th>Tên học phần</th>
                  <th style={{ textAlign: 'center' }}>Số TC</th>
                  <th style={{ textAlign: 'center' }}>Điểm hệ 10</th>
                  <th style={{ textAlign: 'center' }}>Điểm hệ 4</th>
                  <th style={{ textAlign: 'center' }}>Điểm chữ</th>
                  <th style={{ textAlign: 'center' }}>Kết quả</th>
                </tr>
              </thead>
              <tbody>
                {sem.courses.map(c => (
                  <tr key={c.code}>
                    <td style={{ fontWeight: 600, color: 'var(--primary)' }}>{c.code}</td>
                    <td style={{ fontWeight: 600 }}>{c.name}</td>
                    <td style={{ textAlign: 'center' }}>{c.tc}</td>
                    <td style={{ textAlign: 'center', fontWeight: 700 }}>{c.score10}</td>
                    <td style={{ textAlign: 'center' }}>{c.score4}</td>
                    <td style={{ textAlign: 'center' }}>
                      <span className="badge badge-blue" style={{ fontWeight: 700 }}>{c.letter}</span>
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <span className="badge badge-green">Đạt</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ==============================================================
   2. DRL VIEW (/drl)
   ============================================================== */
export function DRLPage() {
  const criteria = [
    { title: 'Tiêu chí 1: Đánh giá về ý thức học tập', max: 20, score: 20, note: 'Đi học đầy đủ, không vi phạm quy chế thi cử' },
    { title: 'Tiêu chí 2: Đánh giá về ý thức chấp hành nội quy, quy chế', max: 25, score: 25, note: 'Thực hiện nghiêm túc quy định nhà trường, ký túc xá' },
    { title: 'Tiêu chí 3: Đánh giá về ý thức tham gia các hoạt động chính trị, xã hội, văn hóa', max: 20, score: 18, note: 'Tham gia ngày hội công nghệ, tình nguyện mùa hè' },
    { title: 'Tiêu chí 4: Đánh giá về phẩm chất công dân và quan hệ với cộng đồng', max: 25, score: 20, note: 'Lối sống lành mạnh, tinh thần tương trợ bạn bè' },
    { title: 'Tiêu chí 5: Đánh giá về ý thức và kết quả tham gia công tác lớp, đoàn thể', max: 10, score: 5, note: 'Thành viên câu lạc bộ học thuật khoa CNTT' },
  ];

  return (
    <div className="fade-in">
      <div className="page-banner">
        <div>
          <div className="page-pretitle">HỌC VỤ &amp; RÈN LUYỆN</div>
          <h1 className="page-title">Điểm Rèn Luyện Sinh Viên</h1>
          <p className="page-subtitle">Bảng tổng hợp điểm rèn luyện cá nhân theo từng khung tiêu chí.</p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span className="badge badge-blue" style={{ fontSize: '0.85rem', padding: '0.4rem 0.85rem' }}>
            Học kỳ 1 • 2024–2025
          </span>
        </div>
      </div>

      <div className="card" style={{ padding: '1.75rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', background: '#ffffff' }}>
        <div>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>TỔNG ĐIỂM RÈN LUYỆN HỌC KỲ</div>
          <div style={{ fontSize: '2.4rem', fontWeight: 800, color: '#005b96', lineHeight: 1.1, marginTop: '0.2rem' }}>
            88 <span style={{ fontSize: '1.1rem', color: 'var(--text-muted)', fontWeight: 500 }}>/ 100 Điểm</span>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
            <span className="badge badge-green" style={{ fontSize: '0.85rem', padding: '0.3rem 0.75rem' }}>Xếp loại: Tốt</span>
            <span className="badge badge-gray">Trạng thái: Đã duyệt cấp Khoa</span>
          </div>
        </div>

        <button onClick={() => toast.success('Đã tải phiếu điểm rèn luyện PDF!')} className="btn btn-secondary">
          <DownloadIcon size={16} />
          <span>Tải phiếu đánh giá</span>
        </button>
      </div>

      <div className="card" style={{ padding: '1.5rem' }}>
        <h2 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: '1rem' }}>Chi Tiết Từng Tiêu Chí Đánh Giá</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {criteria.map((c, i) => (
            <div key={i} style={{ padding: '1rem', background: '#f8fafc', borderRadius: '10px', border: '1px solid var(--border-light)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                <strong style={{ fontSize: '0.9rem', color: 'var(--text-main)' }}>{c.title}</strong>
                <span className="badge badge-blue" style={{ fontWeight: 700 }}>{c.score} / {c.max} điểm</span>
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{c.note}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ==============================================================
   3. MOS CERTIFICATES VIEW (/mos)
   ============================================================== */
export function MOSPage() {
  const [certs] = useState([
    { app: 'Microsoft Word 2019', score: 920, max: 1000, date: '15/10/2023', code: 'W-920-4102', status: 'Đạt' },
    { app: 'Microsoft Excel 2019', score: 890, max: 1000, date: '22/11/2023', code: 'E-890-5819', status: 'Đạt' },
    { app: 'Microsoft PowerPoint 2019', score: 950, max: 1000, date: '10/01/2024', code: 'P-950-8831', status: 'Đạt' },
  ]);

  return (
    <div className="fade-in">
      <div className="page-banner">
        <div>
          <div className="page-pretitle">CHUẨN ĐẦU RA TIN HỌC</div>
          <h1 className="page-title">Chứng Chỉ MOS (Microsoft Office Specialist)</h1>
          <p className="page-subtitle">Hồ sơ chứng chỉ tin học quốc tế phục vụ điều kiện tốt nghiệp.</p>
        </div>

        <button onClick={() => toast.success('Mở biểu mẫu cập nhật chứng chỉ MOS mới')} className="btn btn-primary" style={{ background: '#005b96', borderColor: '#005b96' }}>
          ➕ Tải lên bản sao chứng chỉ mới
        </button>
      </div>

      {/* Status banner */}
      <div className="card" style={{ padding: '1.5rem', marginBottom: '1.5rem', borderLeft: '5px solid #10b981' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
            <div style={{ width: '44px', height: '44px', borderRadius: '50%', background: '#dcfce7', color: '#15803d', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <CheckBadgeIcon size={24} />
            </div>
            <div>
              <h2 style={{ fontSize: '1.15rem', fontWeight: 800 }}>Đã Đạt Chuẩn Đầu Ra Tin Học MOS (3/3)</h2>
              <p style={{ fontSize: '0.825rem', color: 'var(--text-secondary)' }}>
                Hồ sơ đã được Phòng Đào tạo xác thực và ký duyệt công nhận ngày 20/01/2024.
              </p>
            </div>
          </div>

          <span className="badge badge-green" style={{ fontSize: '0.85rem', padding: '0.4rem 0.85rem', fontWeight: 700 }}>
            ✓ ĐÃ XÁC THỰC HỢP LỆ
          </span>
        </div>
      </div>

      {/* Grid of 3 MOS certs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem' }}>
        {certs.map((c, i) => (
          <div key={i} className="card" style={{ padding: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
              <span className="badge badge-blue" style={{ fontWeight: 700 }}>MOS Standard</span>
              <span className="badge badge-green" style={{ fontWeight: 700 }}>{c.status}</span>
            </div>

            <h3 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: '0.5rem' }}>{c.app}</h3>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#005b96', marginBottom: '0.5rem' }}>
              {c.score} <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 500 }}>/ {c.max}</span>
            </div>

            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '0.3rem', borderTop: '1px solid var(--border-light)', paddingTop: '0.75rem' }}>
              <div>Ngày cấp chứng chỉ: <strong>{c.date}</strong></div>
              <div>Mã tra cứu Certiport: <code style={{ color: 'var(--primary)', fontWeight: 700 }}>{c.code}</code></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ==============================================================
   4. GRADUATION CHECKLIST VIEW (/graduation)
   ============================================================== */
export function GraduationPage() {
  const requirements = [
    { title: 'Tín chỉ tích lũy', detail: 'Đã hoàn tất 132 / 135 tín chỉ theo CTĐT', status: 'pending', label: 'Cần bổ sung 3 TC' },
    { title: 'Điểm trung bình chung tích lũy (GPA)', detail: 'GPA hiện tại 3.68 / 4.0 (Yêu cầu tối thiểu >= 2.00)', status: 'done', label: 'Đạt (Xuất sắc)' },
    { title: 'Chứng chỉ Tin học (MOS)', detail: 'Hoàn thành 3 môn Word, Excel, PowerPoint', status: 'done', label: 'Đạt' },
    { title: 'Chứng chỉ Ngoại ngữ (B1/VSTEP)', detail: 'Chứng chỉ quốc tế IELTS 6.5 tương đương B2+', status: 'done', label: 'Đạt' },
    { title: 'Chứng chỉ Giáo dục Quốc phòng - An ninh', detail: 'Đã cấp chứng chỉ GDQP khóa K21', status: 'done', label: 'Đạt' },
    { title: 'Chứng chỉ Giáo dục Thể chất', detail: 'Hoàn thành 4 học phần Giáo dục thể chất', status: 'done', label: 'Đạt' },
    { title: 'Tư cách đạo đức & Không bị kỷ luật', detail: 'Đạt điểm rèn luyện tốt toàn khóa, không có vi phạm', status: 'done', label: 'Đạt' },
  ];

  return (
    <div className="fade-in">
      <div className="page-banner">
        <div>
          <div className="page-pretitle">ĐIỀU KIỆN XÉT TỐT NGHIỆP</div>
          <h1 className="page-title">Thẩm Định &amp; Xét Tốt Nghiệp</h1>
          <p className="page-subtitle">Theo dõi tiến độ hoàn thành các điều kiện để được công nhận tốt nghiệp ra trường.</p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span className="badge badge-blue" style={{ fontSize: '0.85rem', padding: '0.4rem 0.85rem', fontWeight: 700 }}>
            Tiến độ: 6 / 7 điều kiện (85%)
          </span>
        </div>
      </div>

      <div className="card" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
          <strong style={{ fontSize: '0.95rem' }}>Tiến độ thẩm định hồ sơ tốt nghiệp Đợt 1 • 2025</strong>
          <span style={{ fontWeight: 800, color: '#005b96' }}>85%</span>
        </div>
        <div style={{ width: '100%', height: '9px', background: '#e2e8f0', borderRadius: '999px', overflow: 'hidden' }}>
          <div style={{ width: '85%', height: '100%', background: '#005b96', borderRadius: '999px' }}></div>
        </div>
      </div>

      <div className="card" style={{ padding: '1.5rem' }}>
        <h2 style={{ fontSize: '1.05rem', fontWeight: 800, marginBottom: '1.25rem' }}>Danh Sách 7 Tiêu Chuẩn Tốt Nghiệp</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          {requirements.map((req, i) => (
            <div
              key={i}
              style={{
                padding: '1rem',
                borderRadius: '8px',
                background: req.status === 'done' ? '#f0fdf4' : '#fffbeb',
                border: `1px solid ${req.status === 'done' ? '#bbf7d0' : '#fde68a'}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '0.75rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <span style={{ fontSize: '1.2rem', color: req.status === 'done' ? '#16a34a' : '#d97706' }}>
                  {req.status === 'done' ? '✓' : '⏳'}
                </span>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-main)' }}>{req.title}</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{req.detail}</div>
                </div>
              </div>

              <span className={`badge ${req.status === 'done' ? 'badge-green' : 'badge-orange'}`} style={{ fontWeight: 700 }}>
                {req.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ==============================================================
   5. NOTIFICATIONS VIEW (/notifications)
   ============================================================== */
export function NotificationsPage() {
  const notifs = [
    { category: 'Khảo thí', time: 'Hôm qua • 16:30', title: 'Thông báo lịch thi chính thức Học kỳ 2 đợt 1', preview: 'Sinh viên kiểm tra kỹ phòng thi, ca thi và mang theo thẻ sinh viên khi vào phòng thi. Mọi thắc mắc liên hệ phòng Khảo thí P.102-A1.' },
    { category: 'Đào tạo', time: '3 ngày trước', title: 'Kế hoạch đăng ký học phần Học kỳ Hè năm học 2024–2025', preview: 'Hệ thống mở cổng đăng ký từ 09:00 ngày 05/05/2025 theo phân luồng từng khóa. Đề nghị sinh viên hoàn thành học phí đúng hạn.' },
    { category: 'Công tác SV', time: '1 tuần trước', title: 'Công bố kết quả rèn luyện học kỳ 1 năm học 2024–2025', preview: 'Hạn khiếu nại và phúc khảo điểm rèn luyện cấp khoa trước ngày 25/04/2025. Sau thời gian này hệ thống sẽ khóa sổ chính thức.' },
    { category: 'Học phí', time: '2 tuần trước', title: 'Thông báo gia hạn nộp học phí học kỳ 1', preview: 'Nhà trường gia hạn thời gian nộp học phí học kỳ 1 đến hết ngày 30/11/2024 cho sinh viên có hoàn cảnh khó khăn.' },
  ];

  return (
    <div className="fade-in">
      <div className="page-banner">
        <div>
          <div className="page-pretitle">HỆ THỐNG TIN BÁO</div>
          <h1 className="page-title">Thông Báo Học Vụ &amp; Đào Tạo</h1>
          <p className="page-subtitle">Cập nhật nhanh thông tin lịch thi, thời khóa biểu, học phí và các thông báo quan trọng.</p>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {notifs.map((n, i) => (
          <div key={i} className="card" style={{ padding: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.4rem' }}>
              <span className="badge badge-blue" style={{ fontWeight: 700 }}>{n.category}</span>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{n.time}</span>
            </div>
            <h2 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '0.4rem' }}>
              {n.title}
            </h2>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
              {n.preview}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

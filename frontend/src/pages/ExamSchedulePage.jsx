import { useState } from 'react';
import toast from 'react-hot-toast';
import {
  CalendarIcon,
  PrinterIcon,
  DownloadIcon,
  BuildingIcon,
  LaptopIcon,
  UserIcon,
  CheckBadgeIcon,
} from '../components/Icons';

export default function ExamSchedulePage() {
  const [activeSemester, setActiveSemester] = useState('hk1');

  const exams = [
    {
      stt: '01',
      code: 'IT3010',
      name: 'Lập trình Web nâng cao',
      dept: '3 Tín chỉ • Khoa CNTT',
      date: '02/12/2024',
      session: 'Ca 1 (07:30 – 09:00)',
      duration: 'Thời lượng: 90 phút',
      room: 'C2-302',
      sbd: 'SBD-042',
      format: 'Trắc nghiệm máy tính',
      formatIcon: '💻',
    },
    {
      stt: '02',
      code: 'IT3042',
      name: 'Cơ sở dữ liệu phân tán',
      dept: '3 Tín chỉ • Khoa CNTT',
      date: '05/12/2024',
      session: 'Ca 2 (09:30 – 11:00)',
      duration: 'Thời lượng: 90 phút',
      room: 'B1-105',
      sbd: 'SBD-042',
      format: 'Tự luận viết giấy',
      formatIcon: '✍️',
    },
    {
      stt: '03',
      code: 'IT2080',
      name: 'An toàn & Bảo mật hệ thống',
      dept: '3 Tín chỉ • Bộ môn An ninh mạng',
      date: '09/12/2024',
      session: 'Ca 3 (13:30 – 15:00)',
      duration: 'Thời lượng: 90 phút',
      room: 'Lab 2 - Nhà D',
      sbd: 'SBD-042',
      format: 'Thực hành',
      formatIcon: '💻',
    },
    {
      stt: '04',
      code: 'ENG201',
      name: 'Tiếng Anh chuyên ngành IT',
      dept: '2 Tín chỉ • Khoa Ngoại ngữ',
      date: '12/12/2024',
      session: 'Ca 1 (07:30 – 09:00)',
      duration: 'Thời lượng: 90 phút',
      room: 'C1-201',
      sbd: 'SBD-042',
      format: 'Vấn đáp & Thuyết trình',
      formatIcon: '🗣️',
    },
  ];

  const handlePrint = () => {
    toast.success('Đang chuẩn bị in lịch thi...');
    window.print();
  };

  const handleDownloadTicket = () => {
    toast.success('Đang tải Giấy báo dự thi chính thức (PDF) có mã QR xác thực...');
  };

  return (
    <div className="fade-in">
      {/* Page Header */}
      <div className="page-banner">
        <div>
          <div className="page-pretitle">
            <span>📅</span>
            <span>KỲ THI CHÍNH QUY 2024 – 2025</span>
          </div>
          <h1 className="page-title">Lịch Thi Học Kỳ &amp; Ca Thi</h1>
          <p className="page-subtitle">
            Tra cứu thời gian, địa điểm, số báo danh và quy chế thi học kỳ dành cho sinh viên.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
          <button
            onClick={handlePrint}
            className="btn btn-secondary"
            style={{ fontSize: '0.825rem', padding: '0.5rem 0.85rem', gap: '0.4rem' }}
          >
            <PrinterIcon size={15} />
            <span>In lịch thi</span>
          </button>

          <button
            onClick={handleDownloadTicket}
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
            <span>Tải Giấy báo dự thi (PDF)</span>
          </button>
        </div>
      </div>

      {/* 4 Summary Metric Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: '1.25rem',
          marginBottom: '1.5rem',
        }}
      >
        {/* Card 1 */}
        <div className="card" style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', marginBottom: '0.25rem' }}>
              TỔNG SỐ MÔN THI
            </div>
            <div style={{ fontSize: '1.65rem', fontWeight: 800, color: 'var(--text-main)', lineHeight: 1.15 }}>
              04 <span style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Môn</span>
            </div>
            <div style={{ fontSize: '0.78rem', color: '#005b96', fontWeight: 600, marginTop: '0.25rem' }}>
              HK1: Hoàn tất đăng ký
            </div>
          </div>
          <div
            style={{
              width: '44px',
              height: '44px',
              borderRadius: '10px',
              background: '#eff6ff',
              color: '#005b96',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <CalendarIcon size={20} />
          </div>
        </div>

        {/* Card 2 */}
        <div className="card" style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', marginBottom: '0.25rem' }}>
              MÔN THI KẾ TIẾP
            </div>
            <div style={{ fontSize: '1.45rem', fontWeight: 800, color: '#005b96', lineHeight: 1.15 }}>
              02/12/2024
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
              IT3010 • Ca 1 (07:30)
            </div>
          </div>
          <div
            style={{
              width: '44px',
              height: '44px',
              borderRadius: '10px',
              background: '#eff6ff',
              color: '#0284c7',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <span>🕒</span>
          </div>
        </div>

        {/* Card 3 */}
        <div className="card" style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', marginBottom: '0.25rem' }}>
              SỐ BÁO DANH CHUẨN
            </div>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-main)', lineHeight: 1.15, fontFamily: 'monospace' }}>
              SBD-042
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
              Áp dụng toàn bộ HK1
            </div>
          </div>
          <div
            style={{
              width: '44px',
              height: '44px',
              borderRadius: '10px',
              background: '#eff6ff',
              color: '#005b96',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <UserIcon size={20} />
          </div>
        </div>

        {/* Card 4 */}
        <div className="card" style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', marginBottom: '0.25rem' }}>
              TRẠNG THÁI HỒ SƠ
            </div>
            <div style={{ fontSize: '1.35rem', fontWeight: 800, color: '#15803d', lineHeight: 1.15 }}>
              Đủ điều kiện
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
              Không nợ học phí
            </div>
          </div>
          <div
            style={{
              width: '44px',
              height: '44px',
              borderRadius: '10px',
              background: '#dcfce7',
              color: '#15803d',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <CheckBadgeIcon size={22} />
          </div>
        </div>
      </div>

      {/* Semester Switcher Tabs */}
      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.25rem', flexWrap: 'wrap' }}>
        <button
          onClick={() => setActiveSemester('hk1')}
          className={`btn ${activeSemester === 'hk1' ? 'btn-primary' : 'btn-secondary'}`}
          style={{
            background: activeSemester === 'hk1' ? '#005b96' : '#ffffff',
            borderColor: activeSemester === 'hk1' ? '#005b96' : '#cbd5e1',
            borderRadius: '8px',
            fontSize: '0.85rem',
            padding: '0.55rem 1rem',
          }}
        >
          <CalendarIcon size={15} />
          <span>Lịch Thi Học Kỳ 1 (Năm học 2024 – 2025)</span>
          <span className="badge badge-blue" style={{ background: activeSemester === 'hk1' ? '#eff6ff' : '#e0f2fe', color: '#005b96', marginLeft: '0.3rem', fontSize: '0.7rem' }}>
            4 Môn chính thức
          </span>
        </button>

        <button
          onClick={() => {
            setActiveSemester('hk2');
            toast('Lịch thi Học kỳ 2 hiện đang ở trạng thái dự kiến, chưa chính thức.');
          }}
          className={`btn ${activeSemester === 'hk2' ? 'btn-primary' : 'btn-secondary'}`}
          style={{
            background: activeSemester === 'hk2' ? '#005b96' : '#ffffff',
            borderColor: activeSemester === 'hk2' ? '#005b96' : '#cbd5e1',
            borderRadius: '8px',
            fontSize: '0.85rem',
            padding: '0.55rem 1rem',
          }}
        >
          <span>📋</span>
          <span>Lịch Thi Học Kỳ 2 (Năm học 2024 – 2025)</span>
          <span className="badge badge-gray" style={{ marginLeft: '0.3rem', fontSize: '0.7rem' }}>
            Dự kiến
          </span>
        </button>
      </div>

      {/* Main Table Card */}
      <div className="card" style={{ padding: '1.5rem', marginBottom: '1.5rem', background: '#ffffff' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.15rem', flexWrap: 'wrap', gap: '0.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#005b96' }}></span>
            <h2 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-main)' }}>
              Danh sách phòng thi &amp; ca thi chính thức
            </h2>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Cập nhật lúc: 08:30 20/11/2024</span>
            <span className="badge badge-blue" style={{ fontSize: '0.72rem', fontWeight: 700 }}>
              Phòng Đào tạo xác nhận
            </span>
          </div>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th style={{ width: '5%', textAlign: 'center' }}>STT</th>
                <th style={{ width: '10%' }}>MÃ HP</th>
                <th style={{ width: '25%' }}>TÊN MÔN THI</th>
                <th style={{ width: '13%' }}>NGÀY THI</th>
                <th style={{ width: '18%' }}>CA &amp; GIỜ THI</th>
                <th style={{ width: '11%' }}>PHÒNG THI</th>
                <th style={{ width: '8%', textAlign: 'center' }}>SBD</th>
                <th style={{ width: '10%' }}>HÌNH THỨC THI</th>
              </tr>
            </thead>
            <tbody>
              {exams.map((e) => (
                <tr key={e.stt}>
                  <td style={{ textAlign: 'center', fontWeight: 600, color: 'var(--text-muted)' }}>
                    {e.stt}
                  </td>
                  <td style={{ fontWeight: 700, color: '#005b96' }}>
                    {e.code}
                  </td>
                  <td>
                    <div style={{ fontWeight: 700, color: 'var(--text-main)' }}>{e.name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{e.dept}</div>
                  </td>
                  <td style={{ fontWeight: 600, color: 'var(--text-main)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <CalendarIcon size={14} className="text-primary" />
                      <span>{e.date}</span>
                    </div>
                  </td>
                  <td>
                    <div style={{ fontWeight: 700, color: 'var(--text-main)' }}>{e.session}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{e.duration}</div>
                  </td>
                  <td>
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.35rem',
                        padding: '0.3rem 0.65rem',
                        borderRadius: '6px',
                        background: '#eff6ff',
                        color: '#005b96',
                        fontWeight: 700,
                        fontSize: '0.8rem',
                        border: '1px solid #bfdbfe',
                      }}
                    >
                      <BuildingIcon size={13} />
                      <span>{e.room}</span>
                    </span>
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <span style={{ fontWeight: 700, color: '#005b96', fontFamily: 'monospace' }}>
                      {e.sbd}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.8rem', fontWeight: 500 }}>
                      <span>{e.formatIcon}</span>
                      <span>{e.format}</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bottom Section: Exam Rules (Left) + Digital Ticket (Right) */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1.85fr) minmax(0, 1.15fr)',
          gap: '1.5rem',
          alignItems: 'start',
        }}
      >
        {/* Left: Quy chế & Lưu ý */}
        <div className="card" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
            <span style={{ fontSize: '1.15rem' }}>📐</span>
            <h2 style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--text-main)' }}>
              Quy chế &amp; Lưu ý quan trọng cho thí sinh
            </h2>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'flex', gap: '0.85rem', padding: '1rem', background: '#f8fafc', borderRadius: '10px', border: '1px solid var(--border-light)' }}>
              <div style={{ fontSize: '1.4rem' }}>🪪</div>
              <div>
                <strong style={{ display: 'block', fontSize: '0.875rem', color: 'var(--text-main)', marginBottom: '0.2rem' }}>
                  Giấy tờ tùy thân bắt buộc
                </strong>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                  Sinh viên bắt buộc phải xuất trình <strong>Thẻ sinh viên</strong> hoặc <strong>Căn cước công dân (CCCD)</strong> hợp lệ khi vào phòng thi. Trường hợp mất thẻ phải xin giấy xác nhận tại Phòng Công tác Sinh viên trước ngày thi.
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.85rem', padding: '1rem', background: '#f8fafc', borderRadius: '10px', border: '1px solid var(--border-light)' }}>
              <div style={{ fontSize: '1.4rem' }}>⏰</div>
              <div>
                <strong style={{ display: 'block', fontSize: '0.875rem', color: 'var(--text-main)', marginBottom: '0.2rem' }}>
                  Thời gian tập trung
                </strong>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                  Có mặt tại cửa phòng thi <strong>trước ít nhất 15 phút</strong> so với giờ phát đề. Thí sinh đến muộn quá 15 phút sau khi phát đề sẽ không được tham gia ca thi theo Quy chế đào tạo của Nhà trường.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Phiếu dự thi điện tử */}
        <div className="card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', height: '100%' }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>
                PHIẾU DỰ THI ĐIỆN TỬ
              </span>
              <span className="badge badge-blue" style={{ fontSize: '0.7rem', fontWeight: 700 }}>
                Mã: HK1-2024
              </span>
            </div>

            <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '0.65rem' }}>
              Giấy Báo Dự Thi Chính Thức
            </h3>

            <p style={{ fontSize: '0.825rem', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '1.25rem' }}>
              File PDF bao gồm con dấu xác thực số hóa của Phòng Đào tạo, danh sách 4 ca thi, SBD và mã QR điểm danh tại cửa phòng thi.
            </p>
          </div>

          <button
            onClick={handleDownloadTicket}
            className="btn btn-primary btn-w-full"
            style={{
              background: '#005b96',
              borderColor: '#005b96',
              fontSize: '0.875rem',
              fontWeight: 700,
              padding: '0.7rem 1rem',
              gap: '0.5rem',
            }}
          >
            <DownloadIcon size={16} />
            <span>Tải Báo Dự Thi Điện Tử (PDF)</span>
          </button>
        </div>
      </div>
    </div>
  );
}

import { useState } from 'react';
import toast from 'react-hot-toast';
import {
  CalendarIcon,
  BuildingIcon,
  LaptopIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  PrinterIcon,
  DownloadIcon,
  MapPinIcon,
  UserIcon,
} from '../components/Icons';

export default function SchedulePage() {
  const [currentWeek, setCurrentWeek] = useState(12);

  const handlePrint = () => {
    toast.success('Đang chuẩn bị bản in thời khóa biểu...');
    window.print();
  };

  const handleExport = () => {
    toast.success('Đã xuất lịch ra định dạng iCal/PDF!');
  };

  return (
    <div className="fade-in">
      {/* Top Banner */}
      <div className="page-banner">
        <div>
          <div className="page-pretitle">
            <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#10b981' }}></span>
            <span>ĐANG DIỄN RA</span>
            <span>•</span>
            <span style={{ color: 'var(--text-muted)' }}>Năm học 2024 – 2025</span>
          </div>
          <h1 className="page-title">Lịch Học Trong Tuần</h1>
          <p className="page-subtitle">
            Theo dõi lịch trình giảng dạy, vị trí phòng học và giảng viên phụ trách bộ môn.
          </p>
        </div>

        {/* Week Switcher */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              background: '#ffffff',
              border: '1px solid var(--border-light)',
              borderRadius: '8px',
              padding: '0.25rem 0.5rem',
              boxShadow: 'var(--shadow-xs)',
            }}
          >
            <button
              onClick={() => setCurrentWeek((w) => Math.max(1, w - 1))}
              className="icon-btn"
              style={{ width: '28px', height: '28px', border: 'none' }}
              title="Tuần trước"
            >
              <ChevronLeftIcon size={16} />
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', padding: '0 0.5rem', fontSize: '0.825rem', fontWeight: 600 }}>
              <CalendarIcon size={15} className="text-primary" />
              <span>Học kỳ 1 • Tuần {currentWeek} (18/11/2024 – 24/11/2024)</span>
            </div>

            <button
              onClick={() => setCurrentWeek((w) => Math.min(20, w + 1))}
              className="icon-btn"
              style={{ width: '28px', height: '28px', border: 'none' }}
              title="Tuần kế tiếp"
            >
              <ChevronRightIcon size={16} />
            </button>
          </div>

          <button
            onClick={() => setCurrentWeek(12)}
            className="btn btn-primary"
            style={{ background: '#005b96', borderColor: '#005b96', padding: '0.45rem 0.9rem', fontSize: '0.825rem' }}
          >
            Hiện tại
          </button>
        </div>
      </div>

      {/* 3 Metric Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
          gap: '1.25rem',
          marginBottom: '1.5rem',
        }}
      >
        {/* Card 1 */}
        <div className="card" style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', marginBottom: '0.25rem' }}>
              KHỐI LƯỢNG HỌC
            </div>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#005b96', lineHeight: 1.1 }}>
              18 <span style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Tín chỉ</span>
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.35rem' }}>
              5 Môn học song hành
            </div>
          </div>
          <div
            style={{
              width: '46px',
              height: '46px',
              borderRadius: '10px',
              background: '#eff6ff',
              color: '#005b96',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <CalendarIcon size={22} />
          </div>
        </div>

        {/* Card 2 */}
        <div className="card" style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', marginBottom: '0.25rem' }}>
              LÝ THUYẾT TẬP TRUNG
            </div>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#005b96', lineHeight: 1.1 }}>
              5 <span style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Buổi học</span>
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.35rem' }}>
              Khu giảng đường B2, B1, C1, C2
            </div>
          </div>
          <div
            style={{
              width: '46px',
              height: '46px',
              borderRadius: '10px',
              background: '#eff6ff',
              color: '#005b96',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <BuildingIcon size={22} />
          </div>
        </div>

        {/* Card 3 */}
        <div className="card" style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', marginBottom: '0.25rem' }}>
              THỰC HÀNH PHÒNG LAB
            </div>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#005b96', lineHeight: 1.1 }}>
              1 <span style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Buổi Lab / Tuần</span>
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.35rem' }}>
              Lab 3 • Tòa nhà D (Chiều T4)
            </div>
          </div>
          <div
            style={{
              width: '46px',
              height: '46px',
              borderRadius: '10px',
              background: '#eff6ff',
              color: '#005b96',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <LaptopIcon size={22} />
          </div>
        </div>
      </div>

      {/* Timetable Card */}
      <div className="card" style={{ padding: '1.5rem' }}>
        {/* Card Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#005b96' }}></span>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-main)' }}>
              Thời Khóa Biểu Chi Tiết
            </h2>
            <span className="badge badge-blue" style={{ fontSize: '0.7rem', fontWeight: 700 }}>
              Tuần {currentWeek}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <button onClick={handlePrint} className="btn btn-secondary btn-sm" style={{ gap: '0.4rem' }}>
              <PrinterIcon size={14} />
              <span>In lịch</span>
            </button>
            <button onClick={handleExport} className="btn btn-secondary btn-sm" style={{ gap: '0.4rem' }}>
              <DownloadIcon size={14} />
              <span>Xuất iCal/PDF</span>
            </button>
          </div>
        </div>

        {/* Timetable Grid */}
        <div className="table-wrap">
          <table style={{ border: '1px solid var(--border-light)', borderRadius: '8px', overflow: 'hidden' }}>
            <thead>
              <tr>
                <th style={{ width: '13%', padding: '0.85rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <span>🕒</span>
                    <span>Ca / Tiết</span>
                  </div>
                </th>
                <th style={{ width: '14.5%', textAlign: 'center', padding: '0.85rem' }}>
                  <div style={{ fontWeight: 700, color: 'var(--text-main)' }}>Thứ 2</div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>18/11</div>
                </th>
                <th style={{ width: '14.5%', textAlign: 'center', padding: '0.85rem' }}>
                  <div style={{ fontWeight: 700, color: 'var(--text-main)' }}>Thứ 3</div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>19/11</div>
                </th>
                <th style={{ width: '14.5%', textAlign: 'center', padding: '0.85rem', background: '#eff6ff' }}>
                  <div style={{ fontWeight: 800, color: '#005b96' }}>Thứ 4</div>
                  <div style={{ fontSize: '0.72rem', color: '#005b96', fontWeight: 700 }}>20/11 (Hôm nay)</div>
                </th>
                <th style={{ width: '14.5%', textAlign: 'center', padding: '0.85rem' }}>
                  <div style={{ fontWeight: 700, color: 'var(--text-main)' }}>Thứ 5</div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>21/11</div>
                </th>
                <th style={{ width: '14.5%', textAlign: 'center', padding: '0.85rem' }}>
                  <div style={{ fontWeight: 700, color: 'var(--text-main)' }}>Thứ 6</div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>22/11</div>
                </th>
                <th style={{ width: '14.5%', textAlign: 'center', padding: '0.85rem' }}>
                  <div style={{ fontWeight: 700, color: 'var(--text-main)' }}>Thứ 7</div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>23/11</div>
                </th>
              </tr>
            </thead>
            <tbody>
              {/* Row 1: Sáng Tiết 1 - 3 */}
              <tr style={{ height: '140px' }}>
                <td style={{ background: '#f8fafc', verticalAlign: 'top', padding: '1rem 0.75rem', borderRight: '1px solid var(--border-light)' }}>
                  <div style={{ fontWeight: 700, color: '#005b96', fontSize: '0.85rem' }}>Sáng • Tiết 1 – 3</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>07:00 – 09:30</div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-subtle)', marginTop: '0.25rem' }}>3 Tiết lý thuyết</div>
                </td>

                {/* Thứ 2 */}
                <td style={{ verticalAlign: 'top', padding: '0.65rem' }}>
                  <div style={{ background: '#ffffff', border: '1px solid #bfdbfe', borderRadius: '8px', padding: '0.75rem', borderLeft: '4px solid #005b96', height: '100%', boxShadow: 'var(--shadow-xs)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                      <span className="badge badge-blue" style={{ fontSize: '0.65rem', padding: '0.1rem 0.4rem', fontWeight: 700 }}>
                        Lý thuyết
                      </span>
                      <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 600 }}>3 TC</span>
                    </div>
                    <div style={{ fontWeight: 800, fontSize: '0.85rem', color: 'var(--text-main)', marginBottom: '0.4rem' }}>
                      Lập trình Web
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.3rem', marginBottom: '0.2rem' }}>
                      <MapPinIcon size={13} className="text-primary" />
                      <span>B2-301</span>
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                      <UserIcon size={13} />
                      <span>ThS. Lê Văn B</span>
                    </div>
                  </div>
                </td>

                {/* Thứ 3 */}
                <td style={{ textAlign: 'center', verticalAlign: 'middle', color: '#cbd5e1' }}>—</td>

                {/* Thứ 4 (Hôm nay) */}
                <td style={{ verticalAlign: 'top', padding: '0.65rem', background: '#f8fafc' }}>
                  <div style={{ background: '#ffffff', border: '1px solid #bfdbfe', borderRadius: '8px', padding: '0.75rem', borderLeft: '4px solid #005b96', height: '100%', boxShadow: 'var(--shadow-xs)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                      <span className="badge badge-blue" style={{ fontSize: '0.65rem', padding: '0.1rem 0.4rem', fontWeight: 700 }}>
                        Lý thuyết
                      </span>
                      <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 600 }}>4 TC</span>
                    </div>
                    <div style={{ fontWeight: 800, fontSize: '0.85rem', color: 'var(--text-main)', marginBottom: '0.4rem' }}>
                      Cơ sở dữ liệu nâng cao
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.3rem', marginBottom: '0.2rem' }}>
                      <MapPinIcon size={13} className="text-primary" />
                      <span>B1-204</span>
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                      <UserIcon size={13} />
                      <span>TS. Hoàng C</span>
                    </div>
                  </div>
                </td>

                {/* Thứ 5 */}
                <td style={{ textAlign: 'center', verticalAlign: 'middle', color: '#cbd5e1' }}>—</td>

                {/* Thứ 6 */}
                <td style={{ verticalAlign: 'top', padding: '0.65rem' }}>
                  <div style={{ background: '#ffffff', border: '1px solid #bfdbfe', borderRadius: '8px', padding: '0.75rem', borderLeft: '4px solid #005b96', height: '100%', boxShadow: 'var(--shadow-xs)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                      <span className="badge badge-blue" style={{ fontSize: '0.65rem', padding: '0.1rem 0.4rem', fontWeight: 700 }}>
                        Lý thuyết
                      </span>
                      <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 600 }}>3 TC</span>
                    </div>
                    <div style={{ fontWeight: 800, fontSize: '0.85rem', color: 'var(--text-main)', marginBottom: '0.4rem' }}>
                      Mạng máy tính
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.3rem', marginBottom: '0.2rem' }}>
                      <MapPinIcon size={13} className="text-primary" />
                      <span>B2-102</span>
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                      <UserIcon size={13} />
                      <span>ThS. Đỗ D</span>
                    </div>
                  </div>
                </td>

                {/* Thứ 7 */}
                <td style={{ textAlign: 'center', verticalAlign: 'middle', color: '#cbd5e1' }}>—</td>
              </tr>

              {/* Row 2: Sáng Tiết 4 - 6 */}
              <tr style={{ height: '140px' }}>
                <td style={{ background: '#f8fafc', verticalAlign: 'top', padding: '1rem 0.75rem', borderRight: '1px solid var(--border-light)' }}>
                  <div style={{ fontWeight: 700, color: '#005b96', fontSize: '0.85rem' }}>Sáng • Tiết 4 – 6</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>09:45 – 12:15</div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-subtle)', marginTop: '0.25rem' }}>3 Tiết lý thuyết</div>
                </td>

                {/* Thứ 2 */}
                <td style={{ textAlign: 'center', verticalAlign: 'middle', color: '#cbd5e1' }}>—</td>

                {/* Thứ 3 */}
                <td style={{ verticalAlign: 'top', padding: '0.65rem' }}>
                  <div style={{ background: '#ffffff', border: '1px solid #bfdbfe', borderRadius: '8px', padding: '0.75rem', borderLeft: '4px solid #0284c7', height: '100%', boxShadow: 'var(--shadow-xs)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                      <span className="badge badge-primary" style={{ fontSize: '0.65rem', padding: '0.1rem 0.4rem', fontWeight: 700 }}>
                        Chuyên ngành
                      </span>
                      <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 600 }}>4 TC</span>
                    </div>
                    <div style={{ fontWeight: 800, fontSize: '0.85rem', color: 'var(--text-main)', marginBottom: '0.4rem' }}>
                      Kiến trúc phần mềm
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.3rem', marginBottom: '0.2rem' }}>
                      <MapPinIcon size={13} className="text-primary" />
                      <span>C1-305</span>
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                      <UserIcon size={13} />
                      <span>PGS. Nguyễn A</span>
                    </div>
                  </div>
                </td>

                {/* Thứ 4 */}
                <td style={{ textAlign: 'center', verticalAlign: 'middle', color: '#cbd5e1', background: '#f8fafc' }}>—</td>

                {/* Thứ 5 */}
                <td style={{ verticalAlign: 'top', padding: '0.65rem' }}>
                  <div style={{ background: '#ffffff', border: '1px solid #bfdbfe', borderRadius: '8px', padding: '0.75rem', borderLeft: '4px solid #0284c7', height: '100%', boxShadow: 'var(--shadow-xs)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                      <span className="badge badge-primary" style={{ fontSize: '0.65rem', padding: '0.1rem 0.4rem', fontWeight: 700 }}>
                        Chuyên ngành
                      </span>
                      <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 600 }}>3 TC</span>
                    </div>
                    <div style={{ fontWeight: 800, fontSize: '0.85rem', color: 'var(--text-main)', marginBottom: '0.4rem' }}>
                      Trí tuệ nhân tạo cơ sở
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.3rem', marginBottom: '0.2rem' }}>
                      <MapPinIcon size={13} className="text-primary" />
                      <span>C2-401</span>
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                      <UserIcon size={13} />
                      <span>TS. Vũ E</span>
                    </div>
                  </div>
                </td>

                {/* Thứ 6 */}
                <td style={{ textAlign: 'center', verticalAlign: 'middle', color: '#cbd5e1' }}>—</td>

                {/* Thứ 7 */}
                <td style={{ textAlign: 'center', verticalAlign: 'middle', color: '#cbd5e1' }}>—</td>
              </tr>

              {/* Row 3: Chiều Tiết 7 - 9 */}
              <tr style={{ height: '140px' }}>
                <td style={{ background: '#f8fafc', verticalAlign: 'top', padding: '1rem 0.75rem', borderRight: '1px solid var(--border-light)' }}>
                  <div style={{ fontWeight: 700, color: '#005b96', fontSize: '0.85rem' }}>Chiều • Tiết 7 – 9</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>13:00 – 15:30</div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-subtle)', marginTop: '0.25rem' }}>Thực hành LAB</div>
                </td>

                {/* Thứ 2 */}
                <td style={{ textAlign: 'center', verticalAlign: 'middle', color: '#cbd5e1' }}>—</td>
                {/* Thứ 3 */}
                <td style={{ textAlign: 'center', verticalAlign: 'middle', color: '#cbd5e1' }}>—</td>

                {/* Thứ 4 */}
                <td style={{ verticalAlign: 'top', padding: '0.65rem', background: '#f8fafc' }}>
                  <div style={{ background: '#ffffff', border: '1px solid #bfdbfe', borderRadius: '8px', padding: '0.75rem', borderLeft: '4px solid #10b981', height: '100%', boxShadow: 'var(--shadow-xs)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                      <span className="badge badge-green" style={{ fontSize: '0.65rem', padding: '0.1rem 0.4rem', fontWeight: 700 }}>
                        Phòng máy
                      </span>
                      <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 600 }}>1 TC</span>
                    </div>
                    <div style={{ fontWeight: 800, fontSize: '0.85rem', color: 'var(--text-main)', marginBottom: '0.4rem' }}>
                      Thực hành Mạng máy tính
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.3rem', marginBottom: '0.2rem' }}>
                      <MapPinIcon size={13} className="text-primary" />
                      <span>Lab 3 - Tòa D</span>
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                      <UserIcon size={13} />
                      <span>ThS. Đỗ D</span>
                    </div>
                  </div>
                </td>

                {/* Thứ 5 */}
                <td style={{ textAlign: 'center', verticalAlign: 'middle', color: '#cbd5e1' }}>—</td>
                {/* Thứ 6 */}
                <td style={{ textAlign: 'center', verticalAlign: 'middle', color: '#cbd5e1' }}>—</td>
                {/* Thứ 7 */}
                <td style={{ textAlign: 'center', verticalAlign: 'middle', color: '#cbd5e1' }}>—</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

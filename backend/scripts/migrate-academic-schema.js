require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const sql = require('mssql');

function buildConfig() {
  let server = process.env.DB_SERVER || 'localhost';
  let instanceName = process.env.DB_INSTANCE;
  if (server.includes('\\')) {
    const parts = server.split('\\');
    server = parts[0];
    instanceName = parts[1];
  }
  return {
    server,
    database: process.env.DB_DATABASE || 'StudentLookupDB',
    user: process.env.DB_USER || 'studentlookup_app',
    password: process.env.DB_PASSWORD || 'StrongPassword123!',
    options: {
      encrypt: process.env.DB_ENCRYPT === 'true',
      trustServerCertificate: true,
      enableArithAbort: true,
      ...(instanceName ? { instanceName } : {}),
    },
    connectionTimeout: 30000,
  };
}

async function runMigration() {
  let pool;
  try {
    pool = await sql.connect(buildConfig());
    console.log('✅ Kết nối database thành công, bắt đầu cập nhật bảng Học Vụ...');

    // 1. Bảng HocKy (Học kỳ)
    await pool.request().query(`
      IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'HocKy')
      BEGIN
        CREATE TABLE HocKy (
          HocKyId     INT IDENTITY(1,1) PRIMARY KEY,
          MaHocKy     NVARCHAR(20) NOT NULL UNIQUE,
          TenHocKy    NVARCHAR(100) NOT NULL,
          NamHoc      NVARCHAR(50) NOT NULL,
          NgayBatDau  DATE NULL,
          NgayKetThuc DATE NULL,
          IsCurrent   BIT NOT NULL DEFAULT 0,
          CreatedAt   DATETIME2 NOT NULL DEFAULT SYSDATETIME()
        );
        PRINT 'Đã tạo bảng HocKy';
      END
    `);

    // 2. Bảng HocPhan (Học phần / Môn học)
    await pool.request().query(`
      IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'HocPhan')
      BEGIN
        CREATE TABLE HocPhan (
          HocPhanId       INT IDENTITY(1,1) PRIMARY KEY,
          MaHocPhan       NVARCHAR(20) NOT NULL UNIQUE,
          TenHocPhan      NVARCHAR(200) NOT NULL,
          SoTinChi        INT NOT NULL DEFAULT 3,
          FacultyId       INT NULL,
          SoTietLyThuyet  INT NOT NULL DEFAULT 45,
          SoTietThucHanh  INT NOT NULL DEFAULT 0,
          MoTa            NVARCHAR(500) NULL,
          IsActive        BIT NOT NULL DEFAULT 1,
          CreatedAt       DATETIME2 NOT NULL DEFAULT SYSDATETIME()
        );
        PRINT 'Đã tạo bảng HocPhan';
      END
    `);

    // 3. Bảng ChuongTrinhDaoTao
    await pool.request().query(`
      IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'ChuongTrinhDaoTao')
      BEGIN
        CREATE TABLE ChuongTrinhDaoTao (
          CTDTId      INT IDENTITY(1,1) PRIMARY KEY,
          MaCTDT      NVARCHAR(30) NOT NULL UNIQUE,
          TenCTDT     NVARCHAR(200) NOT NULL,
          MajorId     INT NULL,
          KhoaHoc     NVARCHAR(50) NULL,
          TongTinChi  INT NOT NULL DEFAULT 145,
          IsActive    BIT NOT NULL DEFAULT 1,
          CreatedAt   DATETIME2 NOT NULL DEFAULT SYSDATETIME()
        );
        PRINT 'Đã tạo bảng ChuongTrinhDaoTao';
      END
    `);

    // 4. Bảng LopHocPhan
    await pool.request().query(`
      IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'LopHocPhan')
      BEGIN
        CREATE TABLE LopHocPhan (
          LopHocPhanId    INT IDENTITY(1,1) PRIMARY KEY,
          MaLopHocPhan    NVARCHAR(50) NOT NULL UNIQUE,
          HocPhanId       INT NOT NULL,
          HocKyId         INT NULL,
          GiangVien       NVARCHAR(150) NULL,
          PhongHoc        NVARCHAR(50) NULL,
          ThuTrongTuan    INT NOT NULL DEFAULT 2, -- 2: Thứ 2, ..., 7: Thứ 7
          TietBatDau      INT NOT NULL DEFAULT 1,
          SoTiet          INT NOT NULL DEFAULT 3,
          SiSoToiDa       INT NOT NULL DEFAULT 60,
          TrangThai       NVARCHAR(50) NOT NULL DEFAULT N'Đang mở',
          CreatedAt       DATETIME2 NOT NULL DEFAULT SYSDATETIME()
        );
        PRINT 'Đã tạo bảng LopHocPhan';
      END
    `);

    // 5. Bảng DangKyHocPhan
    await pool.request().query(`
      IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'DangKyHocPhan')
      BEGIN
        CREATE TABLE DangKyHocPhan (
          DangKyId        INT IDENTITY(1,1) PRIMARY KEY,
          StudentId       NVARCHAR(20) NOT NULL,
          LopHocPhanId    INT NOT NULL,
          NgayDangKy      DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
          TrangThai       NVARCHAR(50) NOT NULL DEFAULT N'Đã đăng ký',
          CONSTRAINT UQ_Student_LopHP UNIQUE (StudentId, LopHocPhanId)
        );
        PRINT 'Đã tạo bảng DangKyHocPhan';
      END
    `);

    // 6. Bảng LichThi
    await pool.request().query(`
      IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'LichThi')
      BEGIN
        CREATE TABLE LichThi (
          LichThiId       INT IDENTITY(1,1) PRIMARY KEY,
          LopHocPhanId    INT NOT NULL,
          HocKyId         INT NULL,
          NgayThi         DATE NOT NULL,
          CaThi           INT NOT NULL DEFAULT 1,
          GioThi          NVARCHAR(50) NOT NULL DEFAULT '07:30 - 09:00',
          PhongThi        NVARCHAR(50) NOT NULL DEFAULT 'C2-302',
          HinhThucThi     NVARCHAR(100) NOT NULL DEFAULT N'Trắc nghiệm máy tính',
          ThoiLuongPhut   INT NOT NULL DEFAULT 90,
          GhiChu          NVARCHAR(255) NULL
        );
        PRINT 'Đã tạo bảng LichThi';
      END
    `);

    // 7. Bảng DiemDanh
    await pool.request().query(`
      IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'DiemDanh')
      BEGIN
        CREATE TABLE DiemDanh (
          DiemDanhId      INT IDENTITY(1,1) PRIMARY KEY,
          LopHocPhanId    INT NOT NULL,
          StudentId       NVARCHAR(20) NOT NULL,
          NgayDiemDanh    DATE NOT NULL,
          TrangThai       NVARCHAR(30) NOT NULL DEFAULT N'Có mặt', -- Có mặt, Có phép, Vắng
          GhiChu          NVARCHAR(255) NULL
        );
        PRINT 'Đã tạo bảng DiemDanh';
      END
    `);

    // 8. Bảng Diem
    await pool.request().query(`
      IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Diem')
      BEGIN
        CREATE TABLE Diem (
          DiemId          INT IDENTITY(1,1) PRIMARY KEY,
          StudentId       NVARCHAR(20) NOT NULL,
          LopHocPhanId    INT NOT NULL,
          DiemChuyenCan   DECIMAL(4,2) NULL,
          DiemGiuaKy      DECIMAL(4,2) NULL,
          DiemCuoiKy      DECIMAL(4,2) NULL,
          DiemTongKet     DECIMAL(4,2) NULL,
          DiemChu         NVARCHAR(5) NULL,
          KetQua          NVARCHAR(20) NULL,
          UpdatedAt       DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
          CONSTRAINT UQ_Diem_Student_LopHP UNIQUE (StudentId, LopHocPhanId)
        );
        PRINT 'Đã tạo bảng Diem';
      END
    `);

    // Gieo dữ liệu mẫu ban đầu nếu chưa có
    // HocKy
    await pool.request().query(`
      IF NOT EXISTS (SELECT 1 FROM HocKy WHERE MaHocKy = '2024_1')
      BEGIN
        INSERT INTO HocKy (MaHocKy, TenHocKy, NamHoc, NgayBatDau, NgayKetThuc, IsCurrent)
        VALUES 
        ('2024_1', N'Học kỳ 1', N'2024–2025', '2024-09-05', '2025-01-15', 1),
        ('2024_2', N'Học kỳ 2', N'2024–2025', '2025-02-10', '2025-06-25', 0),
        ('2024_3', N'Học kỳ Hè', N'2024–2025', '2025-07-01', '2025-08-20', 0);
      END
    `);

    // HocPhan
    await pool.request().query(`
      IF NOT EXISTS (SELECT 1 FROM HocPhan WHERE MaHocPhan = 'IT3010')
      BEGIN
        INSERT INTO HocPhan (MaHocPhan, TenHocPhan, SoTinChi, SoTietLyThuyet, SoTietThucHanh, MoTa)
        VALUES
        ('IT3010', N'Lập trình Web nâng cao', 3, 30, 30, N'Phát triển ứng dụng Web hiện đại fullstack với React và Node.js'),
        ('IT3042', N'Cơ sở dữ liệu phân tán', 3, 30, 30, N'Hệ quản trị CSDL phân tán, tối ưu hóa truy vấn và sao lưu'),
        ('IT2080', N'An toàn & Bảo mật hệ thống', 2, 30, 0, N'Mã hóa, xác thực JWT, kiểm soát truy cập và bảo mật mạng'),
        ('ENG201', N'Tiếng Anh chuyên ngành IT', 3, 45, 0, N'Từ vựng, đọc hiểu tài liệu kỹ thuật và thuyết trình chuyên ngành'),
        ('IT3022', N'Kiến trúc phần mềm ứng dụng', 4, 45, 30, N'Các mô hình kiến trúc Microservices, Clean Architecture');
      END
    `);

    // LopHocPhan
    await pool.request().query(`
      IF NOT EXISTS (SELECT 1 FROM LopHocPhan WHERE MaLopHocPhan = 'LHP_IT3010_01')
      BEGIN
        DECLARE @hp1 INT = (SELECT TOP 1 HocPhanId FROM HocPhan WHERE MaHocPhan = 'IT3010');
        DECLARE @hp2 INT = (SELECT TOP 1 HocPhanId FROM HocPhan WHERE MaHocPhan = 'IT3042');
        DECLARE @hp3 INT = (SELECT TOP 1 HocPhanId FROM HocPhan WHERE MaHocPhan = 'IT2080');
        DECLARE @hp4 INT = (SELECT TOP 1 HocPhanId FROM HocPhan WHERE MaHocPhan = 'ENG201');
        DECLARE @hk1 INT = (SELECT TOP 1 HocKyId FROM HocKy WHERE MaHocKy = '2024_1');

        INSERT INTO LopHocPhan (MaLopHocPhan, HocPhanId, HocKyId, GiangVien, PhongHoc, ThuTrongTuan, TietBatDau, SoTiet, SiSoToiDa)
        VALUES
        ('LHP_IT3010_01', @hp1, @hk1, N'ThS. Lê Văn B', 'B2-301', 2, 1, 3, 50),
        ('LHP_IT3042_01', @hp2, @hk1, N'TS. Hoàng C', 'B1-204', 4, 1, 3, 50),
        ('LHP_IT2080_01', @hp3, @hk1, N'ThS. Đỗ D', 'B2-102', 6, 1, 3, 50),
        ('LHP_ENG201_01', @hp4, @hk1, N'TS. Vũ E', 'C1-305', 3, 4, 3, 45);
      END
    `);

    // DangKyHocPhan cho 22A010001
    await pool.request().query(`
      IF NOT EXISTS (SELECT 1 FROM DangKyHocPhan WHERE StudentId = '22A010001')
      BEGIN
        INSERT INTO DangKyHocPhan (StudentId, LopHocPhanId)
        SELECT '22A010001', LopHocPhanId FROM LopHocPhan;
      END
    `);

    // Diem mẫu cho 22A010001
    await pool.request().query(`
      IF NOT EXISTS (SELECT 1 FROM Diem WHERE StudentId = '22A010001')
      BEGIN
        DECLARE @lhp1 INT = (SELECT TOP 1 LopHocPhanId FROM LopHocPhan WHERE MaLopHocPhan = 'LHP_IT3010_01');
        DECLARE @lhp2 INT = (SELECT TOP 1 LopHocPhanId FROM LopHocPhan WHERE MaLopHocPhan = 'LHP_IT3042_01');
        DECLARE @lhp3 INT = (SELECT TOP 1 LopHocPhanId FROM LopHocPhan WHERE MaLopHocPhan = 'LHP_IT2080_01');
        DECLARE @lhp4 INT = (SELECT TOP 1 LopHocPhanId FROM LopHocPhan WHERE MaLopHocPhan = 'LHP_ENG201_01');

        INSERT INTO Diem (StudentId, LopHocPhanId, DiemChuyenCan, DiemGiuaKy, DiemCuoiKy, DiemTongKet, DiemChu, KetQua)
        VALUES
        ('22A010001', @lhp1, 10.0, 9.0, 9.0, 9.0, 'A+', N'Đạt'),
        ('22A010001', @lhp2, 9.0, 8.5, 8.5, 8.5, 'A', N'Đạt'),
        ('22A010001', @lhp3, 9.0, 8.0, 8.0, 8.0, 'B+', N'Đạt'),
        ('22A010001', @lhp4, 9.5, 8.5, 8.8, 8.8, 'A', N'Đạt');
      END
    `);

    console.log('🎉 Hoàn tất cập nhật cấu trúc và dữ liệu bảng Học Vụ!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Lỗi khi cập nhật bảng học vụ:', err);
    process.exit(1);
  } finally {
    if (pool) await pool.close();
  }
}

runMigration();

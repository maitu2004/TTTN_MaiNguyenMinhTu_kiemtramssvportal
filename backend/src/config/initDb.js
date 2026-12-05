/**
 * Tự động khởi tạo bảng và dữ liệu mẫu cho MySQL / TiDB Cloud
 * Chỉ chạy một lần nếu bảng Users chưa tồn tại trong database
 */
const bcrypt = require('bcryptjs');

const SCHEMA_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS Faculties (
    FacultyId   INT AUTO_INCREMENT PRIMARY KEY,
    FacultyCode VARCHAR(20) NOT NULL UNIQUE,
    FacultyName VARCHAR(200) NOT NULL,
    Description VARCHAR(500) NULL,
    IsActive    TINYINT(1) NOT NULL DEFAULT 1,
    CreatedAt   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UpdatedAt   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS Majors (
    MajorId     INT AUTO_INCREMENT PRIMARY KEY,
    MajorCode   VARCHAR(20) NOT NULL UNIQUE,
    MajorName   VARCHAR(200) NOT NULL,
    FacultyId   INT NOT NULL,
    Description VARCHAR(500) NULL,
    IsActive    TINYINT(1) NOT NULL DEFAULT 1,
    CreatedAt   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UpdatedAt   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT FK_Majors_Faculties FOREIGN KEY (FacultyId) REFERENCES Faculties(FacultyId)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS Classes (
    ClassId      INT AUTO_INCREMENT PRIMARY KEY,
    ClassName    VARCHAR(50) NOT NULL UNIQUE,
    MajorId      INT NOT NULL,
    AcademicYear INT NOT NULL,
    MaxStudents  INT NOT NULL DEFAULT 50,
    IsActive     TINYINT(1) NOT NULL DEFAULT 1,
    CreatedAt    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UpdatedAt    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT FK_Classes_Majors FOREIGN KEY (MajorId) REFERENCES Majors(MajorId)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS Students (
    StudentId      VARCHAR(20) NOT NULL PRIMARY KEY,
    FullName       VARCHAR(150) NOT NULL,
    DateOfBirth    DATE NULL,
    Gender         VARCHAR(10) NOT NULL DEFAULT 'Khác',
    Email          VARCHAR(150) NOT NULL UNIQUE,
    Phone          VARCHAR(20) NULL,
    ClassId        INT NULL,
    MajorId        INT NULL,
    EnrollmentYear INT NOT NULL,
    EducationType  VARCHAR(50) NOT NULL DEFAULT 'Chính quy',
    AcademicStatus VARCHAR(50) NOT NULL DEFAULT 'Đang học',
    GPA            DECIMAL(4, 2) NULL,
    AvatarUrl      VARCHAR(500) NULL,
    Address        VARCHAR(500) NULL,
    CreatedAt      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UpdatedAt      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX IX_Students_FullName (FullName),
    INDEX IX_Students_ClassId (ClassId),
    INDEX IX_Students_MajorId (MajorId),
    INDEX IX_Students_AcademicStatus (AcademicStatus),
    CONSTRAINT FK_Students_Classes FOREIGN KEY (ClassId) REFERENCES Classes(ClassId),
    CONSTRAINT FK_Students_Majors FOREIGN KEY (MajorId) REFERENCES Majors(MajorId)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS Users (
    UserId           INT AUTO_INCREMENT PRIMARY KEY,
    Username         VARCHAR(100) NOT NULL UNIQUE,
    PasswordHash     VARCHAR(255) NOT NULL,
    Role             VARCHAR(20) NOT NULL DEFAULT 'Student',
    StudentId        VARCHAR(20) NULL,
    FullName         VARCHAR(150) NULL,
    Email            VARCHAR(150) NULL,
    IsActive         TINYINT(1) NOT NULL DEFAULT 1,
    LastLoginAt      DATETIME NULL,
    FailedLoginCount INT NOT NULL DEFAULT 0,
    LockedUntil      DATETIME NULL,
    CreatedAt        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UpdatedAt        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX IX_Users_StudentId (StudentId),
    CONSTRAINT FK_Users_Students FOREIGN KEY (StudentId) REFERENCES Students(StudentId)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS AuditLogs (
    LogId      BIGINT AUTO_INCREMENT PRIMARY KEY,
    UserId     INT NULL,
    Username   VARCHAR(100) NULL,
    Action     VARCHAR(100) NOT NULL,
    EntityName VARCHAR(100) NULL,
    EntityId   VARCHAR(100) NULL,
    OldValues  LONGTEXT NULL,
    NewValues  LONGTEXT NULL,
    IpAddress  VARCHAR(50) NULL,
    UserAgent  VARCHAR(500) NULL,
    CreatedAt  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX IX_AuditLogs_UserId (UserId),
    INDEX IX_AuditLogs_CreatedAt (CreatedAt)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS HocKy (
    HocKyId     INT AUTO_INCREMENT PRIMARY KEY,
    MaHocKy     VARCHAR(20) NOT NULL UNIQUE,
    TenHocKy    VARCHAR(100) NOT NULL,
    NamHoc      VARCHAR(50) NOT NULL,
    NgayBatDau  DATE NULL,
    NgayKetThuc DATE NULL,
    IsCurrent   TINYINT(1) NOT NULL DEFAULT 0,
    CreatedAt   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS HocPhan (
    HocPhanId      INT AUTO_INCREMENT PRIMARY KEY,
    MaHocPhan      VARCHAR(20) NOT NULL UNIQUE,
    TenHocPhan     VARCHAR(200) NOT NULL,
    SoTinChi       INT NOT NULL DEFAULT 3,
    FacultyId      INT NULL,
    SoTietLyThuyet INT NOT NULL DEFAULT 45,
    SoTietThucHanh INT NOT NULL DEFAULT 0,
    MoTa           VARCHAR(500) NULL,
    IsActive       TINYINT(1) NOT NULL DEFAULT 1,
    CreatedAt      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT FK_HocPhan_Faculty FOREIGN KEY (FacultyId) REFERENCES Faculties(FacultyId)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS ChuongTrinhDaoTao (
    CTDTId     INT AUTO_INCREMENT PRIMARY KEY,
    MaCTDT     VARCHAR(30) NOT NULL UNIQUE,
    TenCTDT    VARCHAR(200) NOT NULL,
    MajorId    INT NULL,
    KhoaHoc    VARCHAR(50) NULL,
    TongTinChi INT NOT NULL DEFAULT 145,
    IsActive   TINYINT(1) NOT NULL DEFAULT 1,
    CreatedAt  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT FK_CTDT_Majors FOREIGN KEY (MajorId) REFERENCES Majors(MajorId)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS LopHocPhan (
    LopHocPhanId INT AUTO_INCREMENT PRIMARY KEY,
    MaLopHocPhan VARCHAR(50) NOT NULL UNIQUE,
    HocPhanId    INT NOT NULL,
    HocKyId      INT NULL,
    GiangVien    VARCHAR(150) NULL,
    PhongHoc     VARCHAR(50) NULL,
    ThuTrongTuan INT NOT NULL DEFAULT 2,
    TietBatDau   INT NOT NULL DEFAULT 1,
    SoTiet       INT NOT NULL DEFAULT 3,
    SiSoToiDa    INT NOT NULL DEFAULT 60,
    TrangThai    VARCHAR(50) NOT NULL DEFAULT 'Đang mở',
    CreatedAt    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT FK_LHP_HocPhan FOREIGN KEY (HocPhanId) REFERENCES HocPhan(HocPhanId),
    CONSTRAINT FK_LHP_HocKy FOREIGN KEY (HocKyId) REFERENCES HocKy(HocKyId)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS DangKyHocPhan (
    DangKyId     INT AUTO_INCREMENT PRIMARY KEY,
    StudentId    VARCHAR(20) NOT NULL,
    LopHocPhanId INT NOT NULL,
    NgayDangKy   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    TrangThai    VARCHAR(50) NOT NULL DEFAULT 'Đã đăng ký',
    CONSTRAINT FK_DKHP_Students FOREIGN KEY (StudentId) REFERENCES Students(StudentId),
    CONSTRAINT FK_DKHP_LopHP FOREIGN KEY (LopHocPhanId) REFERENCES LopHocPhan(LopHocPhanId),
    CONSTRAINT UQ_Student_LopHP UNIQUE (StudentId, LopHocPhanId)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS LichThi (
    LichThiId     INT AUTO_INCREMENT PRIMARY KEY,
    LopHocPhanId  INT NOT NULL,
    HocKyId       INT NULL,
    NgayThi       DATE NOT NULL,
    CaThi         INT NOT NULL DEFAULT 1,
    GioThi        VARCHAR(50) NOT NULL DEFAULT '07:30 - 09:00',
    PhongThi      VARCHAR(50) NOT NULL DEFAULT 'C2-302',
    HinhThucThi   VARCHAR(100) NOT NULL DEFAULT 'Trắc nghiệm máy tính',
    ThoiLuongPhut INT NOT NULL DEFAULT 90,
    GhiChu        VARCHAR(255) NULL,
    CONSTRAINT FK_LichThi_LopHP FOREIGN KEY (LopHocPhanId) REFERENCES LopHocPhan(LopHocPhanId),
    CONSTRAINT FK_LichThi_HocKy FOREIGN KEY (HocKyId) REFERENCES HocKy(HocKyId)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS DiemDanh (
    DiemDanhId   INT AUTO_INCREMENT PRIMARY KEY,
    LopHocPhanId INT NOT NULL,
    StudentId    VARCHAR(20) NOT NULL,
    NgayDiemDanh DATE NOT NULL,
    TrangThai    VARCHAR(30) NOT NULL DEFAULT 'Có mặt',
    GhiChu       VARCHAR(255) NULL,
    CONSTRAINT FK_DiemDanh_LopHP FOREIGN KEY (LopHocPhanId) REFERENCES LopHocPhan(LopHocPhanId),
    CONSTRAINT FK_DiemDanh_Students FOREIGN KEY (StudentId) REFERENCES Students(StudentId)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS Diem (
    DiemId        INT AUTO_INCREMENT PRIMARY KEY,
    StudentId     VARCHAR(20) NOT NULL,
    LopHocPhanId  INT NOT NULL,
    DiemChuyenCan DECIMAL(4,2) NULL,
    DiemGiuaKy    DECIMAL(4,2) NULL,
    DiemCuoiKy    DECIMAL(4,2) NULL,
    DiemTongKet   DECIMAL(4,2) NULL,
    DiemChu       VARCHAR(5) NULL,
    KetQua        VARCHAR(20) NULL,
    UpdatedAt     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT FK_Diem_Students FOREIGN KEY (StudentId) REFERENCES Students(StudentId),
    CONSTRAINT FK_Diem_LopHP FOREIGN KEY (LopHocPhanId) REFERENCES LopHocPhan(LopHocPhanId),
    CONSTRAINT UQ_Diem_Student_LopHP UNIQUE (StudentId, LopHocPhanId)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
];

async function seedInitialData(pool) {
  await pool.query(`
    INSERT IGNORE INTO Faculties (FacultyCode, FacultyName, Description) VALUES
    ('CNTT', 'Công nghệ thông tin', 'Khoa đào tạo các ngành công nghệ thông tin, kỹ thuật phần mềm'),
    ('KTKT', 'Kỹ thuật & Kinh tế', 'Khoa đào tạo kỹ thuật điện, điện tử, kinh tế kỹ thuật'),
    ('QTKD', 'Quản trị kinh doanh', 'Khoa đào tạo quản trị kinh doanh, marketing, tài chính'),
    ('NNVH', 'Ngôn ngữ & Văn hóa', 'Khoa đào tạo ngôn ngữ Anh, Nhật, Hàn'),
    ('XDMT', 'Xây dựng & Môi trường', 'Khoa đào tạo kỹ thuật xây dựng, môi trường')
  `);

  await pool.query(`
    INSERT IGNORE INTO Majors (MajorCode, MajorName, FacultyId) VALUES
    ('KTPM', 'Kỹ thuật phần mềm', (SELECT FacultyId FROM Faculties WHERE FacultyCode = 'CNTT' LIMIT 1)),
    ('CNTT', 'Công nghệ thông tin', (SELECT FacultyId FROM Faculties WHERE FacultyCode = 'CNTT' LIMIT 1)),
    ('KHMT', 'Khoa học máy tính', (SELECT FacultyId FROM Faculties WHERE FacultyCode = 'CNTT' LIMIT 1)),
    ('HTTT', 'Hệ thống thông tin', (SELECT FacultyId FROM Faculties WHERE FacultyCode = 'CNTT' LIMIT 1)),
    ('ATTT', 'An toàn thông tin', (SELECT FacultyId FROM Faculties WHERE FacultyCode = 'CNTT' LIMIT 1)),
    ('KTDIEN', 'Kỹ thuật điện', (SELECT FacultyId FROM Faculties WHERE FacultyCode = 'KTKT' LIMIT 1)),
    ('DTTT', 'Điện tử viễn thông', (SELECT FacultyId FROM Faculties WHERE FacultyCode = 'KTKT' LIMIT 1)),
    ('QTKD', 'Quản trị kinh doanh', (SELECT FacultyId FROM Faculties WHERE FacultyCode = 'QTKD' LIMIT 1)),
    ('TCNH', 'Tài chính ngân hàng', (SELECT FacultyId FROM Faculties WHERE FacultyCode = 'QTKD' LIMIT 1)),
    ('MAR', 'Marketing', (SELECT FacultyId FROM Faculties WHERE FacultyCode = 'QTKD' LIMIT 1)),
    ('NNANH', 'Ngôn ngữ Anh', (SELECT FacultyId FROM Faculties WHERE FacultyCode = 'NNVH' LIMIT 1)),
    ('NNNHAT', 'Ngôn ngữ Nhật', (SELECT FacultyId FROM Faculties WHERE FacultyCode = 'NNVH' LIMIT 1))
  `);

  await pool.query(`
    INSERT IGNORE INTO Classes (ClassName, MajorId, AcademicYear) VALUES
    ('CNTT22A', (SELECT MajorId FROM Majors WHERE MajorCode = 'CNTT' LIMIT 1), 2022),
    ('CNTT22B', (SELECT MajorId FROM Majors WHERE MajorCode = 'CNTT' LIMIT 1), 2022),
    ('KTPM22A', (SELECT MajorId FROM Majors WHERE MajorCode = 'KTPM' LIMIT 1), 2022),
    ('KTPM22B', (SELECT MajorId FROM Majors WHERE MajorCode = 'KTPM' LIMIT 1), 2022),
    ('KHMT22A', (SELECT MajorId FROM Majors WHERE MajorCode = 'KHMT' LIMIT 1), 2022),
    ('HTTT22A', (SELECT MajorId FROM Majors WHERE MajorCode = 'HTTT' LIMIT 1), 2022),
    ('ATTT22A', (SELECT MajorId FROM Majors WHERE MajorCode = 'ATTT' LIMIT 1), 2022),
    ('QTKD22A', (SELECT MajorId FROM Majors WHERE MajorCode = 'QTKD' LIMIT 1), 2022),
    ('NNANH22A', (SELECT MajorId FROM Majors WHERE MajorCode = 'NNANH' LIMIT 1), 2022),
    ('KTPM23A', (SELECT MajorId FROM Majors WHERE MajorCode = 'KTPM' LIMIT 1), 2023),
    ('CNTT23A', (SELECT MajorId FROM Majors WHERE MajorCode = 'CNTT' LIMIT 1), 2023)
  `);

  await pool.query(`
    INSERT IGNORE INTO Students (StudentId, FullName, DateOfBirth, Gender, Email, Phone, ClassId, MajorId, EnrollmentYear, EducationType, AcademicStatus, GPA, Address) VALUES
    ('22A010001', 'Nguyễn Văn An', '2004-03-15', 'Nam', 'nvan.an@student.edu.vn', '0901234501', (SELECT ClassId FROM Classes WHERE ClassName='CNTT22A' LIMIT 1), (SELECT MajorId FROM Majors WHERE MajorCode='CNTT' LIMIT 1), 2022, 'Chính quy', 'Đang học', 3.20, '12 Trần Hưng Đạo, Q.1, TP.HCM'),
    ('22A010002', 'Trần Thị Bảo', '2004-07-22', 'Nữ', 'tthi.bao@student.edu.vn', '0901234502', (SELECT ClassId FROM Classes WHERE ClassName='CNTT22A' LIMIT 1), (SELECT MajorId FROM Majors WHERE MajorCode='CNTT' LIMIT 1), 2022, 'Chính quy', 'Đang học', 3.55, '45 Lê Lợi, Q.3, TP.HCM'),
    ('22A010003', 'Lê Quốc Cường', '2003-11-08', 'Nam', 'lq.cuong@student.edu.vn', '0901234503', (SELECT ClassId FROM Classes WHERE ClassName='CNTT22A' LIMIT 1), (SELECT MajorId FROM Majors WHERE MajorCode='CNTT' LIMIT 1), 2022, 'Chính quy', 'Bảo lưu', 2.80, '78 Nguyễn Huệ, Q.1, TP.HCM'),
    ('22A010004', 'Phạm Thị Dung', '2004-01-30', 'Nữ', 'pthi.dung@student.edu.vn', '0901234504', (SELECT ClassId FROM Classes WHERE ClassName='CNTT22B' LIMIT 1), (SELECT MajorId FROM Majors WHERE MajorCode='CNTT' LIMIT 1), 2022, 'Chính quy', 'Đang học', 3.75, '23 Điện Biên Phủ, Q.Bình Thạnh, TP.HCM'),
    ('22A020001', 'Hoàng Minh Đức', '2004-05-12', 'Nam', 'hm.duc@student.edu.vn', '0901234505', (SELECT ClassId FROM Classes WHERE ClassName='KTPM22A' LIMIT 1), (SELECT MajorId FROM Majors WHERE MajorCode='KTPM' LIMIT 1), 2022, 'Chính quy', 'Đang học', 3.40, '56 Võ Văn Tần, Q.3, TP.HCM'),
    ('22A020002', 'Vũ Thị Hoa', '2004-09-25', 'Nữ', 'vthi.hoa@student.edu.vn', '0901234506', (SELECT ClassId FROM Classes WHERE ClassName='KTPM22A' LIMIT 1), (SELECT MajorId FROM Majors WHERE MajorCode='KTPM' LIMIT 1), 2022, 'Chính quy', 'Đang học', 3.90, '89 Lý Thường Kiệt, Q.10, TP.HCM'),
    ('22A020003', 'Đặng Văn Giang', '2003-12-17', 'Nam', 'dv.giang@student.edu.vn', '0901234507', (SELECT ClassId FROM Classes WHERE ClassName='KTPM22B' LIMIT 1), (SELECT MajorId FROM Majors WHERE MajorCode='KTPM' LIMIT 1), 2022, 'Chính quy', 'Tốt nghiệp', 3.60, '34 Cách Mạng Tháng 8, Q.Tân Bình, TP.HCM'),
    ('22A020004', 'Bùi Thị Hương', '2004-04-03', 'Nữ', 'bthi.huong@student.edu.vn', '0901234508', (SELECT ClassId FROM Classes WHERE ClassName='KTPM22B' LIMIT 1), (SELECT MajorId FROM Majors WHERE MajorCode='KTPM' LIMIT 1), 2022, 'Chính quy', 'Đang học', 2.95, '67 Hai Bà Trưng, Q.1, TP.HCM'),
    ('22A030001', 'Ngô Quang Khải', '2004-08-19', 'Nam', 'nq.khai@student.edu.vn', '0901234509', (SELECT ClassId FROM Classes WHERE ClassName='KHMT22A' LIMIT 1), (SELECT MajorId FROM Majors WHERE MajorCode='KHMT' LIMIT 1), 2022, 'Chính quy', 'Đang học', 3.15, '11 Pasteur, Q.1, TP.HCM'),
    ('22A030002', 'Trương Thị Lan', '2003-06-27', 'Nữ', 'tthi.lan@student.edu.vn', '0901234510', (SELECT ClassId FROM Classes WHERE ClassName='KHMT22A' LIMIT 1), (SELECT MajorId FROM Majors WHERE MajorCode='KHMT' LIMIT 1), 2022, 'Chính quy', 'Thôi học', NULL, '88 Nam Kỳ Khởi Nghĩa, Q.3, TP.HCM'),
    ('22A040001', 'Đinh Văn Mạnh', '2004-02-14', 'Nam', 'dv.manh@student.edu.vn', '0901234511', (SELECT ClassId FROM Classes WHERE ClassName='HTTT22A' LIMIT 1), (SELECT MajorId FROM Majors WHERE MajorCode='HTTT' LIMIT 1), 2022, 'Chính quy', 'Đang học', 3.50, '100 Hùng Vương, Q.5, TP.HCM'),
    ('22A040002', 'Lý Thị Ngọc', '2004-10-06', 'Nữ', 'lthi.ngoc@student.edu.vn', '0901234512', (SELECT ClassId FROM Classes WHERE ClassName='HTTT22A' LIMIT 1), (SELECT MajorId FROM Majors WHERE MajorCode='HTTT' LIMIT 1), 2022, 'Chính quy', 'Đang học', 3.85, '25 Bùi Thị Xuân, Q.1, TP.HCM'),
    ('22A050001', 'Phan Đức Phú', '2003-07-31', 'Nam', 'pd.phu@student.edu.vn', '0901234513', (SELECT ClassId FROM Classes WHERE ClassName='ATTT22A' LIMIT 1), (SELECT MajorId FROM Majors WHERE MajorCode='ATTT' LIMIT 1), 2022, 'Chính quy', 'Đang học', 3.30, '5 Ngô Quyền, Q.10, TP.HCM'),
    ('22A050002', 'Hồ Thị Quỳnh', '2004-03-22', 'Nữ', 'hthi.quynh@student.edu.vn', '0901234514', (SELECT ClassId FROM Classes WHERE ClassName='ATTT22A' LIMIT 1), (SELECT MajorId FROM Majors WHERE MajorCode='ATTT' LIMIT 1), 2022, 'Chính quy', 'Đang học', 3.70, '72 Trường Sa, Q.Bình Thạnh, TP.HCM'),
    ('22A060001', 'Mai Văn Sơn', '2004-11-09', 'Nam', 'mv.son@student.edu.vn', '0901234515', (SELECT ClassId FROM Classes WHERE ClassName='QTKD22A' LIMIT 1), (SELECT MajorId FROM Majors WHERE MajorCode='QTKD' LIMIT 1), 2022, 'Chính quy', 'Đang học', 2.70, '33 Cống Quỳnh, Q.1, TP.HCM'),
    ('22A060002', 'Tô Thị Thu', '2003-05-16', 'Nữ', 'tthi.thu@student.edu.vn', '0901234516', (SELECT ClassId FROM Classes WHERE ClassName='QTKD22A' LIMIT 1), (SELECT MajorId FROM Majors WHERE MajorCode='QTKD' LIMIT 1), 2022, 'Chính quy', 'Đang học', 3.45, '58 Khánh Hội, Q.4, TP.HCM'),
    ('22A070001', 'Châu Thị Uyên', '2004-08-04', 'Nữ', 'cthi.uyen@student.edu.vn', '0901234517', (SELECT ClassId FROM Classes WHERE ClassName='NNANH22A' LIMIT 1), (SELECT MajorId FROM Majors WHERE MajorCode='NNANH' LIMIT 1), 2022, 'Chính quy', 'Đang học', 3.60, '17 Phan Đình Phùng, Q.Phú Nhuận, TP.HCM'),
    ('22A070002', 'Lưu Quốc Việt', '2004-01-28', 'Nam', 'lq.viet@student.edu.vn', '0901234518', (SELECT ClassId FROM Classes WHERE ClassName='NNANH22A' LIMIT 1), (SELECT MajorId FROM Majors WHERE MajorCode='NNANH' LIMIT 1), 2022, 'Chính quy', 'Đình chỉ', NULL, '44 Phan Văn Trị, Q.Gò Vấp, TP.HCM'),
    ('23A020001', 'Đỗ Thị Xuân', '2005-04-13', 'Nữ', 'dthi.xuan@student.edu.vn', '0901234519', (SELECT ClassId FROM Classes WHERE ClassName='KTPM23A' LIMIT 1), (SELECT MajorId FROM Majors WHERE MajorCode='KTPM' LIMIT 1), 2023, 'Chính quy', 'Đang học', 3.80, '92 Nguyễn Trãi, Q.5, TP.HCM'),
    ('23A020002', 'Kiều Văn Yên', '2005-09-07', 'Nam', 'kv.yen@student.edu.vn', '0901234520', (SELECT ClassId FROM Classes WHERE ClassName='KTPM23A' LIMIT 1), (SELECT MajorId FROM Majors WHERE MajorCode='KTPM' LIMIT 1), 2023, 'Chính quy', 'Đang học', 3.25, '16 Nguyễn Đình Chiểu, Q.3, TP.HCM'),
    ('23A010001', 'Nghiêm Thị Zoan', '2005-12-30', 'Nữ', 'nthi.zoan@student.edu.vn', '0901234521', (SELECT ClassId FROM Classes WHERE ClassName='CNTT23A' LIMIT 1), (SELECT MajorId FROM Majors WHERE MajorCode='CNTT' LIMIT 1), 2023, 'Chính quy', 'Đang học', 3.10, '62 Nguyễn Tri Phương, Q.10, TP.HCM')
  `);

  const rounds = parseInt(process.env.BCRYPT_ROUNDS) || 10;
  const accounts = [
    {
      username: 'admin',
      password: process.env.ADMIN_PASSWORD || 'Admin@123456',
      role: 'Admin',
      studentId: null,
      fullName: 'Quản trị viên hệ thống',
      email: 'admin@edu.vn',
    },
    {
      username: 'staff01',
      password: process.env.STAFF_PASSWORD || 'Staff@123456',
      role: 'Staff',
      studentId: null,
      fullName: 'Cán bộ Phòng Đào Tạo',
      email: 'staff@edu.vn',
    },
    {
      username: '22A010001',
      password: process.env.STUDENT_DEFAULT_PASSWORD || 'Sv@123456',
      role: 'Student',
      studentId: '22A010001',
      fullName: 'Nguyễn Văn An',
      email: 'nvan.an@student.edu.vn',
    },
    {
      username: '22A010002',
      password: process.env.STUDENT_DEFAULT_PASSWORD || 'Sv@123456',
      role: 'Student',
      studentId: '22A010002',
      fullName: 'Trần Thị Bảo',
      email: 'tthi.bao@student.edu.vn',
    },
    {
      username: '22A020001',
      password: process.env.STUDENT_DEFAULT_PASSWORD || 'Sv@123456',
      role: 'Student',
      studentId: '22A020001',
      fullName: 'Hoàng Minh Đức',
      email: 'hm.duc@student.edu.vn',
    },
  ];

  for (const acc of accounts) {
    const hash = await bcrypt.hash(acc.password, rounds);
    await pool.query(
      `INSERT IGNORE INTO Users (Username, PasswordHash, Role, StudentId, FullName, Email, IsActive)
       VALUES (?, ?, ?, ?, ?, ?, 1)`,
      [acc.username, hash, acc.role, acc.studentId, acc.fullName, acc.email]
    );
  }
}

async function ensureDatabaseReady(pool) {
  const [tables] = await pool.query("SHOW TABLES LIKE 'Users'");
  if (tables.length > 0) {
    const [users] = await pool.query('SELECT COUNT(*) AS total FROM Users');
    if ((users[0]?.total || 0) > 0) return;
  }

  for (const stmt of SCHEMA_STATEMENTS) {
    await pool.query(stmt);
  }
  await seedInitialData(pool);
  console.log('✅ Đã tự động khởi tạo bảng và dữ liệu mẫu MySQL!');
}

module.exports = { ensureDatabaseReady, SCHEMA_STATEMENTS, seedInitialData };

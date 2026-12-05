-- ============================================================
-- StudentLookupDB - Schema MySQL / TiDB Cloud
-- Hệ thống tra cứu thông tin sinh viên EduPortal
-- ============================================================

CREATE TABLE IF NOT EXISTS Faculties (
    FacultyId   INT             AUTO_INCREMENT PRIMARY KEY,
    FacultyCode VARCHAR(20)     NOT NULL UNIQUE,
    FacultyName VARCHAR(200)    NOT NULL,
    Description VARCHAR(500)    NULL,
    IsActive    TINYINT(1)      NOT NULL DEFAULT 1,
    CreatedAt   DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UpdatedAt   DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS Majors (
    MajorId     INT             AUTO_INCREMENT PRIMARY KEY,
    MajorCode   VARCHAR(20)     NOT NULL UNIQUE,
    MajorName   VARCHAR(200)    NOT NULL,
    FacultyId   INT             NOT NULL,
    Description VARCHAR(500)    NULL,
    IsActive    TINYINT(1)      NOT NULL DEFAULT 1,
    CreatedAt   DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UpdatedAt   DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT FK_Majors_Faculties FOREIGN KEY (FacultyId) REFERENCES Faculties(FacultyId)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS Classes (
    ClassId         INT             AUTO_INCREMENT PRIMARY KEY,
    ClassName       VARCHAR(50)     NOT NULL UNIQUE,
    MajorId         INT             NOT NULL,
    AcademicYear    INT             NOT NULL,
    MaxStudents     INT             NOT NULL DEFAULT 50,
    IsActive        TINYINT(1)      NOT NULL DEFAULT 1,
    CreatedAt       DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UpdatedAt       DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT FK_Classes_Majors FOREIGN KEY (MajorId) REFERENCES Majors(MajorId)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS Students (
    StudentId       VARCHAR(20)     NOT NULL PRIMARY KEY,
    FullName        VARCHAR(150)    NOT NULL,
    DateOfBirth     DATE            NULL,
    Gender          VARCHAR(10)     NOT NULL DEFAULT 'Khác',
    Email           VARCHAR(150)    NOT NULL UNIQUE,
    Phone           VARCHAR(20)     NULL,
    ClassId         INT             NULL,
    MajorId         INT             NULL,
    EnrollmentYear  INT             NOT NULL,
    EducationType   VARCHAR(50)     NOT NULL DEFAULT 'Chính quy',
    AcademicStatus  VARCHAR(50)     NOT NULL DEFAULT 'Đang học',
    GPA             DECIMAL(4, 2)   NULL,
    AvatarUrl       VARCHAR(500)    NULL,
    Address         VARCHAR(500)    NULL,
    CreatedAt       DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UpdatedAt       DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX IX_Students_FullName (FullName),
    INDEX IX_Students_ClassId (ClassId),
    INDEX IX_Students_MajorId (MajorId),
    INDEX IX_Students_AcademicStatus (AcademicStatus),
    CONSTRAINT FK_Students_Classes FOREIGN KEY (ClassId) REFERENCES Classes(ClassId),
    CONSTRAINT FK_Students_Majors FOREIGN KEY (MajorId) REFERENCES Majors(MajorId)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS Users (
    UserId           INT             AUTO_INCREMENT PRIMARY KEY,
    Username         VARCHAR(100)    NOT NULL UNIQUE,
    PasswordHash     VARCHAR(255)    NOT NULL,
    Role             VARCHAR(20)     NOT NULL DEFAULT 'Student',
    StudentId        VARCHAR(20)     NULL,
    FullName         VARCHAR(150)    NULL,
    Email            VARCHAR(150)    NULL,
    IsActive         TINYINT(1)      NOT NULL DEFAULT 1,
    LastLoginAt      DATETIME        NULL,
    FailedLoginCount INT             NOT NULL DEFAULT 0,
    LockedUntil      DATETIME        NULL,
    CreatedAt        DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UpdatedAt        DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX IX_Users_StudentId (StudentId),
    CONSTRAINT FK_Users_Students FOREIGN KEY (StudentId) REFERENCES Students(StudentId)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS AuditLogs (
    LogId       BIGINT          AUTO_INCREMENT PRIMARY KEY,
    UserId      INT             NULL,
    Username    VARCHAR(100)    NULL,
    Action      VARCHAR(100)    NOT NULL,
    EntityName  VARCHAR(100)    NULL,
    EntityId    VARCHAR(100)    NULL,
    OldValues   LONGTEXT        NULL,
    NewValues   LONGTEXT        NULL,
    IpAddress   VARCHAR(50)     NULL,
    UserAgent   VARCHAR(500)    NULL,
    CreatedAt   DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX IX_AuditLogs_UserId (UserId),
    INDEX IX_AuditLogs_CreatedAt (CreatedAt)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS HocKy (
    HocKyId     INT             AUTO_INCREMENT PRIMARY KEY,
    MaHocKy     VARCHAR(20)     NOT NULL UNIQUE,
    TenHocKy    VARCHAR(100)    NOT NULL,
    NamHoc      VARCHAR(50)     NOT NULL,
    NgayBatDau  DATE            NULL,
    NgayKetThuc DATE            NULL,
    IsCurrent   TINYINT(1)      NOT NULL DEFAULT 0,
    CreatedAt   DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS HocPhan (
    HocPhanId       INT             AUTO_INCREMENT PRIMARY KEY,
    MaHocPhan       VARCHAR(20)     NOT NULL UNIQUE,
    TenHocPhan      VARCHAR(200)    NOT NULL,
    SoTinChi        INT             NOT NULL DEFAULT 3,
    FacultyId       INT             NULL,
    SoTietLyThuyet  INT             NOT NULL DEFAULT 45,
    SoTietThucHanh  INT             NOT NULL DEFAULT 0,
    MoTa            VARCHAR(500)    NULL,
    IsActive        TINYINT(1)      NOT NULL DEFAULT 1,
    CreatedAt       DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT FK_HocPhan_Faculty FOREIGN KEY (FacultyId) REFERENCES Faculties(FacultyId)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS ChuongTrinhDaoTao (
    CTDTId      INT             AUTO_INCREMENT PRIMARY KEY,
    MaCTDT      VARCHAR(30)     NOT NULL UNIQUE,
    TenCTDT     VARCHAR(200)    NOT NULL,
    MajorId     INT             NULL,
    KhoaHoc     VARCHAR(50)     NULL,
    TongTinChi  INT             NOT NULL DEFAULT 145,
    IsActive    TINYINT(1)      NOT NULL DEFAULT 1,
    CreatedAt   DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT FK_CTDT_Majors FOREIGN KEY (MajorId) REFERENCES Majors(MajorId)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS LopHocPhan (
    LopHocPhanId    INT             AUTO_INCREMENT PRIMARY KEY,
    MaLopHocPhan    VARCHAR(50)     NOT NULL UNIQUE,
    HocPhanId       INT             NOT NULL,
    HocKyId         INT             NULL,
    GiangVien       VARCHAR(150)    NULL,
    PhongHoc        VARCHAR(50)     NULL,
    ThuTrongTuan    INT             NOT NULL DEFAULT 2,
    TietBatDau      INT             NOT NULL DEFAULT 1,
    SoTiet          INT             NOT NULL DEFAULT 3,
    SiSoToiDa       INT             NOT NULL DEFAULT 60,
    TrangThai       VARCHAR(50)     NOT NULL DEFAULT 'Đang mở',
    CreatedAt       DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT FK_LHP_HocPhan FOREIGN KEY (HocPhanId) REFERENCES HocPhan(HocPhanId),
    CONSTRAINT FK_LHP_HocKy FOREIGN KEY (HocKyId) REFERENCES HocKy(HocKyId)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS DangKyHocPhan (
    DangKyId        INT             AUTO_INCREMENT PRIMARY KEY,
    StudentId       VARCHAR(20)     NOT NULL,
    LopHocPhanId    INT             NOT NULL,
    NgayDangKy      DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    TrangThai       VARCHAR(50)     NOT NULL DEFAULT 'Đã đăng ký',
    CONSTRAINT FK_DKHP_Students FOREIGN KEY (StudentId) REFERENCES Students(StudentId),
    CONSTRAINT FK_DKHP_LopHP FOREIGN KEY (LopHocPhanId) REFERENCES LopHocPhan(LopHocPhanId),
    CONSTRAINT UQ_Student_LopHP UNIQUE (StudentId, LopHocPhanId)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS LichThi (
    LichThiId       INT             AUTO_INCREMENT PRIMARY KEY,
    LopHocPhanId    INT             NOT NULL,
    HocKyId         INT             NULL,
    NgayThi         DATE            NOT NULL,
    CaThi           INT             NOT NULL DEFAULT 1,
    GioThi          VARCHAR(50)     NOT NULL DEFAULT '07:30 - 09:00',
    PhongThi        VARCHAR(50)     NOT NULL DEFAULT 'C2-302',
    HinhThucThi     VARCHAR(100)    NOT NULL DEFAULT 'Trắc nghiệm máy tính',
    ThoiLuongPhut   INT             NOT NULL DEFAULT 90,
    GhiChu          VARCHAR(255)    NULL,
    CONSTRAINT FK_LichThi_LopHP FOREIGN KEY (LopHocPhanId) REFERENCES LopHocPhan(LopHocPhanId),
    CONSTRAINT FK_LichThi_HocKy FOREIGN KEY (HocKyId) REFERENCES HocKy(HocKyId)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS DiemDanh (
    DiemDanhId      INT             AUTO_INCREMENT PRIMARY KEY,
    LopHocPhanId    INT             NOT NULL,
    StudentId       VARCHAR(20)     NOT NULL,
    NgayDiemDanh    DATE            NOT NULL,
    TrangThai       VARCHAR(30)     NOT NULL DEFAULT 'Có mặt',
    GhiChu          VARCHAR(255)    NULL,
    CONSTRAINT FK_DiemDanh_LopHP FOREIGN KEY (LopHocPhanId) REFERENCES LopHocPhan(LopHocPhanId),
    CONSTRAINT FK_DiemDanh_Students FOREIGN KEY (StudentId) REFERENCES Students(StudentId)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS Diem (
    DiemId          INT             AUTO_INCREMENT PRIMARY KEY,
    StudentId       VARCHAR(20)     NOT NULL,
    LopHocPhanId    INT             NOT NULL,
    DiemChuyenCan   DECIMAL(4,2)    NULL,
    DiemGiuaKy      DECIMAL(4,2)    NULL,
    DiemCuoiKy      DECIMAL(4,2)    NULL,
    DiemTongKet     DECIMAL(4,2)    NULL,
    DiemChu         VARCHAR(5)      NULL,
    KetQua          VARCHAR(20)     NULL,
    UpdatedAt       DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT FK_Diem_Students FOREIGN KEY (StudentId) REFERENCES Students(StudentId),
    CONSTRAINT FK_Diem_LopHP FOREIGN KEY (LopHocPhanId) REFERENCES LopHocPhan(LopHocPhanId),
    CONSTRAINT UQ_Diem_Student_LopHP UNIQUE (StudentId, LopHocPhanId)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

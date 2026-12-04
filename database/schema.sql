-- ============================================================
-- StudentLookupDB - Schema SQL
-- Hệ thống tra cứu thông tin sinh viên
-- ============================================================

USE master;
GO

-- Tạo database nếu chưa tồn tại
IF NOT EXISTS (SELECT name FROM sys.databases WHERE name = N'StudentLookupDB')
BEGIN
    CREATE DATABASE StudentLookupDB
    COLLATE Vietnamese_CI_AS;
    PRINT 'Database StudentLookupDB đã được tạo.';
END
ELSE
BEGIN
    PRINT 'Database StudentLookupDB đã tồn tại.';
END
GO

USE StudentLookupDB;
GO

-- ============================================================
-- Bảng Faculties (Khoa)
-- ============================================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Faculties')
BEGIN
    CREATE TABLE Faculties (
        FacultyId   INT             IDENTITY(1,1) PRIMARY KEY,
        FacultyCode NVARCHAR(20)    NOT NULL UNIQUE,
        FacultyName NVARCHAR(200)   NOT NULL,
        Description NVARCHAR(500)   NULL,
        IsActive    BIT             NOT NULL DEFAULT 1,
        CreatedAt   DATETIME2       NOT NULL DEFAULT SYSDATETIME(),
        UpdatedAt   DATETIME2       NOT NULL DEFAULT SYSDATETIME()
    );
    PRINT 'Bảng Faculties đã được tạo.';
END
GO

-- ============================================================
-- Bảng Majors (Ngành học)
-- ============================================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Majors')
BEGIN
    CREATE TABLE Majors (
        MajorId     INT             IDENTITY(1,1) PRIMARY KEY,
        MajorCode   NVARCHAR(20)    NOT NULL UNIQUE,
        MajorName   NVARCHAR(200)   NOT NULL,
        FacultyId   INT             NOT NULL,
        Description NVARCHAR(500)   NULL,
        IsActive    BIT             NOT NULL DEFAULT 1,
        CreatedAt   DATETIME2       NOT NULL DEFAULT SYSDATETIME(),
        UpdatedAt   DATETIME2       NOT NULL DEFAULT SYSDATETIME(),

        CONSTRAINT FK_Majors_Faculties FOREIGN KEY (FacultyId)
            REFERENCES Faculties(FacultyId)
    );
    PRINT 'Bảng Majors đã được tạo.';
END
GO

-- ============================================================
-- Bảng Classes (Lớp học)
-- ============================================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Classes')
BEGIN
    CREATE TABLE Classes (
        ClassId         INT             IDENTITY(1,1) PRIMARY KEY,
        ClassName       NVARCHAR(50)    NOT NULL UNIQUE,
        MajorId         INT             NOT NULL,
        AcademicYear    INT             NOT NULL,
        MaxStudents     INT             NOT NULL DEFAULT 50,
        IsActive        BIT             NOT NULL DEFAULT 1,
        CreatedAt       DATETIME2       NOT NULL DEFAULT SYSDATETIME(),
        UpdatedAt       DATETIME2       NOT NULL DEFAULT SYSDATETIME(),

        CONSTRAINT FK_Classes_Majors FOREIGN KEY (MajorId)
            REFERENCES Majors(MajorId),
        CONSTRAINT CHK_Classes_AcademicYear CHECK (AcademicYear >= 2000 AND AcademicYear <= 2100),
        CONSTRAINT CHK_Classes_MaxStudents CHECK (MaxStudents > 0)
    );
    PRINT 'Bảng Classes đã được tạo.';
END
GO

-- ============================================================
-- Bảng Students (Sinh viên)
-- ============================================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Students')
BEGIN
    CREATE TABLE Students (
        StudentId       NVARCHAR(20)    NOT NULL PRIMARY KEY,   -- MSSV
        FullName        NVARCHAR(150)   NOT NULL,
        DateOfBirth     DATE            NULL,
        Gender          NVARCHAR(10)    NOT NULL DEFAULT N'Khác',
        Email           NVARCHAR(150)   NOT NULL UNIQUE,
        Phone           NVARCHAR(20)    NULL,
        ClassId         INT             NULL,
        MajorId         INT             NULL,
        EnrollmentYear  INT             NOT NULL,
        EducationType   NVARCHAR(50)    NOT NULL DEFAULT N'Chính quy',
        AcademicStatus  NVARCHAR(50)    NOT NULL DEFAULT N'Đang học',
        GPA             DECIMAL(4, 2)   NULL,
        AvatarUrl       NVARCHAR(500)   NULL,
        Address         NVARCHAR(500)   NULL,
        CreatedAt       DATETIME2       NOT NULL DEFAULT SYSDATETIME(),
        UpdatedAt       DATETIME2       NOT NULL DEFAULT SYSDATETIME(),

        CONSTRAINT FK_Students_Classes FOREIGN KEY (ClassId)
            REFERENCES Classes(ClassId),
        CONSTRAINT FK_Students_Majors FOREIGN KEY (MajorId)
            REFERENCES Majors(MajorId),
        CONSTRAINT CHK_Students_Gender CHECK (Gender IN (N'Nam', N'Nữ', N'Khác')),
        CONSTRAINT CHK_Students_AcademicStatus CHECK (AcademicStatus IN (
            N'Đang học', N'Bảo lưu', N'Tốt nghiệp', N'Thôi học', N'Đình chỉ'
        )),
        CONSTRAINT CHK_Students_EducationType CHECK (EducationType IN (
            N'Chính quy', N'Liên thông', N'Vừa làm vừa học', N'Từ xa'
        )),
        CONSTRAINT CHK_Students_GPA CHECK (GPA IS NULL OR (GPA >= 0.0 AND GPA <= 4.0)),
        CONSTRAINT CHK_Students_Email CHECK (Email LIKE '%@%.%'),
        CONSTRAINT CHK_Students_EnrollmentYear CHECK (EnrollmentYear >= 2000 AND EnrollmentYear <= 2100)
    );
    PRINT 'Bảng Students đã được tạo.';
END
GO

-- ============================================================
-- Bảng Users (Tài khoản người dùng)
-- ============================================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Users')
BEGIN
    CREATE TABLE Users (
        UserId          INT             IDENTITY(1,1) PRIMARY KEY,
        Username        NVARCHAR(100)   NOT NULL UNIQUE,
        PasswordHash    NVARCHAR(255)   NOT NULL,
        Role            NVARCHAR(20)    NOT NULL DEFAULT 'Student',
        StudentId       NVARCHAR(20)    NULL,
        FullName        NVARCHAR(150)   NULL,
        Email           NVARCHAR(150)   NULL,
        IsActive        BIT             NOT NULL DEFAULT 1,
        LastLoginAt     DATETIME2       NULL,
        FailedLoginCount INT            NOT NULL DEFAULT 0,
        LockedUntil     DATETIME2       NULL,
        CreatedAt       DATETIME2       NOT NULL DEFAULT SYSDATETIME(),
        UpdatedAt       DATETIME2       NOT NULL DEFAULT SYSDATETIME(),

        CONSTRAINT FK_Users_Students FOREIGN KEY (StudentId)
            REFERENCES Students(StudentId),
        CONSTRAINT CHK_Users_Role CHECK (Role IN ('Admin', 'Staff', 'Student'))
    );
    PRINT 'Bảng Users đã được tạo.';
END
GO

-- ============================================================
-- Bảng AuditLogs (Nhật ký hoạt động)
-- ============================================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'AuditLogs')
BEGIN
    CREATE TABLE AuditLogs (
        LogId       BIGINT          IDENTITY(1,1) PRIMARY KEY,
        UserId      INT             NULL,
        Username    NVARCHAR(100)   NULL,
        Action      NVARCHAR(100)   NOT NULL,
        EntityName  NVARCHAR(100)   NULL,
        EntityId    NVARCHAR(100)   NULL,
        OldValues   NVARCHAR(MAX)   NULL,
        NewValues   NVARCHAR(MAX)   NULL,
        IpAddress   NVARCHAR(50)    NULL,
        UserAgent   NVARCHAR(500)   NULL,
        CreatedAt   DATETIME2       NOT NULL DEFAULT SYSDATETIME()
    );
    PRINT 'Bảng AuditLogs đã được tạo.';
END
GO

-- ============================================================
-- Chỉ mục (Indexes) để tối ưu hiệu năng tìm kiếm
-- ============================================================

-- Index cho tìm kiếm sinh viên
IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_Students_FullName')
    CREATE NONCLUSTERED INDEX IX_Students_FullName ON Students(FullName);

IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_Students_Email')
    CREATE NONCLUSTERED INDEX IX_Students_Email ON Students(Email);

IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_Students_ClassId')
    CREATE NONCLUSTERED INDEX IX_Students_ClassId ON Students(ClassId);

IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_Students_MajorId')
    CREATE NONCLUSTERED INDEX IX_Students_MajorId ON Students(MajorId);

IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_Students_AcademicStatus')
    CREATE NONCLUSTERED INDEX IX_Students_AcademicStatus ON Students(AcademicStatus);

-- Index cho tài khoản
IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_Users_Username')
    CREATE NONCLUSTERED INDEX IX_Users_Username ON Users(Username);

IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_Users_StudentId')
    CREATE NONCLUSTERED INDEX IX_Users_StudentId ON Users(StudentId);

-- Index cho audit log
IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_AuditLogs_UserId')
    CREATE NONCLUSTERED INDEX IX_AuditLogs_UserId ON AuditLogs(UserId);

IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_AuditLogs_CreatedAt')
    CREATE NONCLUSTERED INDEX IX_AuditLogs_CreatedAt ON AuditLogs(CreatedAt DESC);

PRINT 'Tất cả chỉ mục đã được tạo.';
GO

-- ============================================================
-- Stored Procedure: Tìm kiếm sinh viên với phân trang
-- ============================================================
IF EXISTS (SELECT * FROM sys.procedures WHERE name = 'sp_SearchStudents')
    DROP PROCEDURE sp_SearchStudents;
GO

CREATE PROCEDURE sp_SearchStudents
    @SearchTerm     NVARCHAR(200)   = NULL,
    @FacultyId      INT             = NULL,
    @MajorId        INT             = NULL,
    @ClassId        INT             = NULL,
    @AcademicStatus NVARCHAR(50)    = NULL,
    @EnrollmentYear INT             = NULL,
    @PageNumber     INT             = 1,
    @PageSize       INT             = 20,
    @SortBy         NVARCHAR(50)    = 'StudentId',
    @SortDir        NVARCHAR(4)     = 'ASC',
    @TotalCount     INT             OUTPUT
AS
BEGIN
    SET NOCOUNT ON;

    -- Validate page parameters
    IF @PageNumber < 1 SET @PageNumber = 1;
    IF @PageSize < 1 OR @PageSize > 100 SET @PageSize = 20;

    DECLARE @Offset INT = (@PageNumber - 1) * @PageSize;

    -- Tính tổng số bản ghi
    SELECT @TotalCount = COUNT(*)
    FROM Students s
    LEFT JOIN Classes c ON s.ClassId = c.ClassId
    LEFT JOIN Majors m ON s.MajorId = m.MajorId
    LEFT JOIN Faculties f ON m.FacultyId = f.FacultyId
    WHERE
        (@SearchTerm IS NULL OR
            s.StudentId LIKE '%' + @SearchTerm + '%' OR
            s.FullName LIKE '%' + @SearchTerm + '%' OR
            s.Email LIKE '%' + @SearchTerm + '%')
        AND (@FacultyId IS NULL OR f.FacultyId = @FacultyId)
        AND (@MajorId IS NULL OR s.MajorId = @MajorId)
        AND (@ClassId IS NULL OR s.ClassId = @ClassId)
        AND (@AcademicStatus IS NULL OR s.AcademicStatus = @AcademicStatus)
        AND (@EnrollmentYear IS NULL OR s.EnrollmentYear = @EnrollmentYear);

    -- Trả về dữ liệu có phân trang
    SELECT
        s.StudentId,
        s.FullName,
        s.Email,
        s.Phone,
        s.Gender,
        s.AcademicStatus,
        s.EnrollmentYear,
        s.EducationType,
        s.GPA,
        s.AvatarUrl,
        s.UpdatedAt,
        c.ClassName,
        m.MajorName,
        m.MajorId,
        f.FacultyName,
        f.FacultyId
    FROM Students s
    LEFT JOIN Classes c ON s.ClassId = c.ClassId
    LEFT JOIN Majors m ON s.MajorId = m.MajorId
    LEFT JOIN Faculties f ON m.FacultyId = f.FacultyId
    WHERE
        (@SearchTerm IS NULL OR
            s.StudentId LIKE '%' + @SearchTerm + '%' OR
            s.FullName LIKE '%' + @SearchTerm + '%' OR
            s.Email LIKE '%' + @SearchTerm + '%')
        AND (@FacultyId IS NULL OR f.FacultyId = @FacultyId)
        AND (@MajorId IS NULL OR s.MajorId = @MajorId)
        AND (@ClassId IS NULL OR s.ClassId = @ClassId)
        AND (@AcademicStatus IS NULL OR s.AcademicStatus = @AcademicStatus)
        AND (@EnrollmentYear IS NULL OR s.EnrollmentYear = @EnrollmentYear)
    ORDER BY
        CASE WHEN @SortBy = 'StudentId' AND @SortDir = 'ASC' THEN s.StudentId END ASC,
        CASE WHEN @SortBy = 'StudentId' AND @SortDir = 'DESC' THEN s.StudentId END DESC,
        CASE WHEN @SortBy = 'FullName' AND @SortDir = 'ASC' THEN s.FullName END ASC,
        CASE WHEN @SortBy = 'FullName' AND @SortDir = 'DESC' THEN s.FullName END DESC,
        CASE WHEN @SortBy = 'UpdatedAt' AND @SortDir = 'ASC' THEN s.UpdatedAt END ASC,
        CASE WHEN @SortBy = 'UpdatedAt' AND @SortDir = 'DESC' THEN s.UpdatedAt END DESC,
        s.StudentId ASC
    OFFSET @Offset ROWS
    FETCH NEXT @PageSize ROWS ONLY;
END
GO

PRINT 'Stored Procedure sp_SearchStudents đã được tạo.';
GO

-- ============================================================
-- PHẦN HỌC VỤ (HocKy, HocPhan, ChuongTrinhDaoTao, LopHocPhan,
--               DangKyHocPhan, LichThi, DiemDanh, Diem)
-- ============================================================

-- 1. HocKy (Học kỳ)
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
END
GO

-- 2. HocPhan (Học phần / Môn học)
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
        CreatedAt       DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        CONSTRAINT FK_HocPhan_Faculty FOREIGN KEY (FacultyId) REFERENCES Faculties(FacultyId)
    );
END
GO

-- 3. ChuongTrinhDaoTao (Chương trình đào tạo)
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
        CreatedAt   DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        CONSTRAINT FK_CTDT_Majors FOREIGN KEY (MajorId) REFERENCES Majors(MajorId)
    );
END
GO

-- 4. LopHocPhan (Lớp học phần)
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'LopHocPhan')
BEGIN
    CREATE TABLE LopHocPhan (
        LopHocPhanId    INT IDENTITY(1,1) PRIMARY KEY,
        MaLopHocPhan    NVARCHAR(50) NOT NULL UNIQUE,
        HocPhanId       INT NOT NULL,
        HocKyId         INT NULL,
        GiangVien       NVARCHAR(150) NULL,
        PhongHoc        NVARCHAR(50) NULL,
        ThuTrongTuan    INT NOT NULL DEFAULT 2,
        TietBatDau      INT NOT NULL DEFAULT 1,
        SoTiet          INT NOT NULL DEFAULT 3,
        SiSoToiDa       INT NOT NULL DEFAULT 60,
        TrangThai       NVARCHAR(50) NOT NULL DEFAULT N'Đang mở',
        CreatedAt       DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        CONSTRAINT FK_LHP_HocPhan FOREIGN KEY (HocPhanId) REFERENCES HocPhan(HocPhanId),
        CONSTRAINT FK_LHP_HocKy FOREIGN KEY (HocKyId) REFERENCES HocKy(HocKyId)
    );
END
GO

-- 5. DangKyHocPhan (Đăng ký học phần)
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'DangKyHocPhan')
BEGIN
    CREATE TABLE DangKyHocPhan (
        DangKyId        INT IDENTITY(1,1) PRIMARY KEY,
        StudentId       NVARCHAR(20) NOT NULL,
        LopHocPhanId    INT NOT NULL,
        NgayDangKy      DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        TrangThai       NVARCHAR(50) NOT NULL DEFAULT N'Đã đăng ký',
        CONSTRAINT FK_DKHP_Students FOREIGN KEY (StudentId) REFERENCES Students(StudentId),
        CONSTRAINT FK_DKHP_LopHP FOREIGN KEY (LopHocPhanId) REFERENCES LopHocPhan(LopHocPhanId),
        CONSTRAINT UQ_Student_LopHP UNIQUE (StudentId, LopHocPhanId)
    );
END
GO

-- 6. LichThi (Lịch thi)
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
        GhiChu          NVARCHAR(255) NULL,
        CONSTRAINT FK_LichThi_LopHP FOREIGN KEY (LopHocPhanId) REFERENCES LopHocPhan(LopHocPhanId),
        CONSTRAINT FK_LichThi_HocKy FOREIGN KEY (HocKyId) REFERENCES HocKy(HocKyId)
    );
END
GO

-- 7. DiemDanh (Điểm danh / Chuyên cần)
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'DiemDanh')
BEGIN
    CREATE TABLE DiemDanh (
        DiemDanhId      INT IDENTITY(1,1) PRIMARY KEY,
        LopHocPhanId    INT NOT NULL,
        StudentId       NVARCHAR(20) NOT NULL,
        NgayDiemDanh    DATE NOT NULL,
        TrangThai       NVARCHAR(30) NOT NULL DEFAULT N'Có mặt',
        GhiChu          NVARCHAR(255) NULL,
        CONSTRAINT FK_DiemDanh_LopHP FOREIGN KEY (LopHocPhanId) REFERENCES LopHocPhan(LopHocPhanId),
        CONSTRAINT FK_DiemDanh_Students FOREIGN KEY (StudentId) REFERENCES Students(StudentId)
    );
END
GO

-- 8. Diem (Bảng điểm)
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
        CONSTRAINT FK_Diem_Students FOREIGN KEY (StudentId) REFERENCES Students(StudentId),
        CONSTRAINT FK_Diem_LopHP FOREIGN KEY (LopHocPhanId) REFERENCES LopHocPhan(LopHocPhanId),
        CONSTRAINT UQ_Diem_Student_LopHP UNIQUE (StudentId, LopHocPhanId),
        CONSTRAINT CHK_Diem_TongKet CHECK (DiemTongKet IS NULL OR (DiemTongKet >= 0.0 AND DiemTongKet <= 10.0))
    );
END
GO

PRINT '=== Schema đã được tạo thành công! ===';
GO

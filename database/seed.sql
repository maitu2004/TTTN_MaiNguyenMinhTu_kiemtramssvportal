-- ============================================================
-- StudentLookupDB - Seed Data (Dữ liệu mẫu)
-- Chạy file này SAU KHI đã chạy schema.sql
-- ============================================================

USE StudentLookupDB;
GO

-- ============================================================
-- Dữ liệu mẫu: Khoa
-- ============================================================
IF NOT EXISTS (SELECT 1 FROM Faculties WHERE FacultyCode = 'CNTT')
BEGIN
    INSERT INTO Faculties (FacultyCode, FacultyName, Description) VALUES
    (N'CNTT',   N'Công nghệ thông tin',             N'Khoa đào tạo các ngành công nghệ thông tin, kỹ thuật phần mềm'),
    (N'KTKT',   N'Kỹ thuật & Kinh tế',              N'Khoa đào tạo kỹ thuật điện, điện tử, kinh tế kỹ thuật'),
    (N'QTKD',   N'Quản trị kinh doanh',             N'Khoa đào tạo quản trị kinh doanh, marketing, tài chính'),
    (N'NNVH',   N'Ngôn ngữ & Văn hóa',              N'Khoa đào tạo ngôn ngữ Anh, Nhật, Hàn'),
    (N'XDMT',   N'Xây dựng & Môi trường',           N'Khoa đào tạo kỹ thuật xây dựng, môi trường');
    PRINT 'Dữ liệu Faculties đã được thêm.';
END
GO

-- ============================================================
-- Dữ liệu mẫu: Ngành học
-- ============================================================
IF NOT EXISTS (SELECT 1 FROM Majors WHERE MajorCode = 'KTPM')
BEGIN
    INSERT INTO Majors (MajorCode, MajorName, FacultyId) VALUES
    (N'KTPM',   N'Kỹ thuật phần mềm',          (SELECT FacultyId FROM Faculties WHERE FacultyCode = 'CNTT')),
    (N'CNTT',   N'Công nghệ thông tin',         (SELECT FacultyId FROM Faculties WHERE FacultyCode = 'CNTT')),
    (N'KHMT',   N'Khoa học máy tính',           (SELECT FacultyId FROM Faculties WHERE FacultyCode = 'CNTT')),
    (N'HTTT',   N'Hệ thống thông tin',          (SELECT FacultyId FROM Faculties WHERE FacultyCode = 'CNTT')),
    (N'ATTT',   N'An toàn thông tin',           (SELECT FacultyId FROM Faculties WHERE FacultyCode = 'CNTT')),
    (N'KTDIEN', N'Kỹ thuật điện',               (SELECT FacultyId FROM Faculties WHERE FacultyCode = 'KTKT')),
    (N'DTTT',   N'Điện tử viễn thông',          (SELECT FacultyId FROM Faculties WHERE FacultyCode = 'KTKT')),
    (N'QTKD',   N'Quản trị kinh doanh',         (SELECT FacultyId FROM Faculties WHERE FacultyCode = 'QTKD')),
    (N'TCNH',   N'Tài chính ngân hàng',         (SELECT FacultyId FROM Faculties WHERE FacultyCode = 'QTKD')),
    (N'MAR',    N'Marketing',                   (SELECT FacultyId FROM Faculties WHERE FacultyCode = 'QTKD')),
    (N'NNANH',  N'Ngôn ngữ Anh',               (SELECT FacultyId FROM Faculties WHERE FacultyCode = 'NNVH')),
    (N'NNNHAT', N'Ngôn ngữ Nhật',              (SELECT FacultyId FROM Faculties WHERE FacultyCode = 'NNVH'));
    PRINT 'Dữ liệu Majors đã được thêm.';
END
GO

-- ============================================================
-- Dữ liệu mẫu: Lớp học
-- ============================================================
IF NOT EXISTS (SELECT 1 FROM Classes WHERE ClassName = 'CNTT22A')
BEGIN
    INSERT INTO Classes (ClassName, MajorId, AcademicYear) VALUES
    -- Lớp CNTT K22
    (N'CNTT22A',    (SELECT MajorId FROM Majors WHERE MajorCode = 'CNTT'), 2022),
    (N'CNTT22B',    (SELECT MajorId FROM Majors WHERE MajorCode = 'CNTT'), 2022),
    -- Lớp KTPM K22
    (N'KTPM22A',    (SELECT MajorId FROM Majors WHERE MajorCode = 'KTPM'), 2022),
    (N'KTPM22B',    (SELECT MajorId FROM Majors WHERE MajorCode = 'KTPM'), 2022),
    -- Lớp KHMT K22
    (N'KHMT22A',    (SELECT MajorId FROM Majors WHERE MajorCode = 'KHMT'), 2022),
    -- Lớp HTTT K22
    (N'HTTT22A',    (SELECT MajorId FROM Majors WHERE MajorCode = 'HTTT'), 2022),
    -- Lớp ATTT K22
    (N'ATTT22A',    (SELECT MajorId FROM Majors WHERE MajorCode = 'ATTT'), 2022),
    -- Lớp QTKD K22
    (N'QTKD22A',    (SELECT MajorId FROM Majors WHERE MajorCode = 'QTKD'), 2022),
    -- Lớp ngôn ngữ K22
    (N'NNANH22A',   (SELECT MajorId FROM Majors WHERE MajorCode = 'NNANH'), 2022),
    -- Lớp K23
    (N'KTPM23A',    (SELECT MajorId FROM Majors WHERE MajorCode = 'KTPM'), 2023),
    (N'CNTT23A',    (SELECT MajorId FROM Majors WHERE MajorCode = 'CNTT'), 2023);
    PRINT 'Dữ liệu Classes đã được thêm.';
END
GO

-- ============================================================
-- Dữ liệu mẫu: Sinh viên (20+ sinh viên)
-- ============================================================
IF NOT EXISTS (SELECT 1 FROM Students WHERE StudentId = '22A010001')
BEGIN
    INSERT INTO Students (StudentId, FullName, DateOfBirth, Gender, Email, Phone, ClassId, MajorId, EnrollmentYear, EducationType, AcademicStatus, GPA, Address) VALUES
    -- Lớp CNTT22A
    (N'22A010001', N'Nguyễn Văn An',        '2004-03-15', N'Nam',   N'nvan.an@student.edu.vn',       N'0901234501', (SELECT ClassId FROM Classes WHERE ClassName='CNTT22A'), (SELECT MajorId FROM Majors WHERE MajorCode='CNTT'), 2022, N'Chính quy', N'Đang học',    3.20, N'12 Trần Hưng Đạo, Q.1, TP.HCM'),
    (N'22A010002', N'Trần Thị Bảo',         '2004-07-22', N'Nữ',    N'tthi.bao@student.edu.vn',      N'0901234502', (SELECT ClassId FROM Classes WHERE ClassName='CNTT22A'), (SELECT MajorId FROM Majors WHERE MajorCode='CNTT'), 2022, N'Chính quy', N'Đang học',    3.55, N'45 Lê Lợi, Q.3, TP.HCM'),
    (N'22A010003', N'Lê Quốc Cường',        '2003-11-08', N'Nam',   N'lq.cuong@student.edu.vn',      N'0901234503', (SELECT ClassId FROM Classes WHERE ClassName='CNTT22A'), (SELECT MajorId FROM Majors WHERE MajorCode='CNTT'), 2022, N'Chính quy', N'Bảo lưu',     2.80, N'78 Nguyễn Huệ, Q.1, TP.HCM'),
    (N'22A010004', N'Phạm Thị Dung',        '2004-01-30', N'Nữ',    N'pthi.dung@student.edu.vn',     N'0901234504', (SELECT ClassId FROM Classes WHERE ClassName='CNTT22B'), (SELECT MajorId FROM Majors WHERE MajorCode='CNTT'), 2022, N'Chính quy', N'Đang học',    3.75, N'23 Điện Biên Phủ, Q.Bình Thạnh, TP.HCM'),

    -- Lớp KTPM22A
    (N'22A020001', N'Hoàng Minh Đức',       '2004-05-12', N'Nam',   N'hm.duc@student.edu.vn',        N'0901234505', (SELECT ClassId FROM Classes WHERE ClassName='KTPM22A'), (SELECT MajorId FROM Majors WHERE MajorCode='KTPM'), 2022, N'Chính quy', N'Đang học',    3.40, N'56 Võ Văn Tần, Q.3, TP.HCM'),
    (N'22A020002', N'Vũ Thị Hoa',           '2004-09-25', N'Nữ',    N'vthi.hoa@student.edu.vn',      N'0901234506', (SELECT ClassId FROM Classes WHERE ClassName='KTPM22A'), (SELECT MajorId FROM Majors WHERE MajorCode='KTPM'), 2022, N'Chính quy', N'Đang học',    3.90, N'89 Lý Thường Kiệt, Q.10, TP.HCM'),
    (N'22A020003', N'Đặng Văn Giang',       '2003-12-17', N'Nam',   N'dv.giang@student.edu.vn',      N'0901234507', (SELECT ClassId FROM Classes WHERE ClassName='KTPM22B'), (SELECT MajorId FROM Majors WHERE MajorCode='KTPM'), 2022, N'Chính quy', N'Tốt nghiệp',  3.60, N'34 Cách Mạng Tháng 8, Q.Tân Bình, TP.HCM'),
    (N'22A020004', N'Bùi Thị Hương',        '2004-04-03', N'Nữ',    N'bthi.huong@student.edu.vn',    N'0901234508', (SELECT ClassId FROM Classes WHERE ClassName='KTPM22B'), (SELECT MajorId FROM Majors WHERE MajorCode='KTPM'), 2022, N'Chính quy', N'Đang học',    2.95, N'67 Hai Bà Trưng, Q.1, TP.HCM'),

    -- Lớp KHMT22A
    (N'22A030001', N'Ngô Quang Khải',       '2004-08-19', N'Nam',   N'nq.khai@student.edu.vn',       N'0901234509', (SELECT ClassId FROM Classes WHERE ClassName='KHMT22A'), (SELECT MajorId FROM Majors WHERE MajorCode='KHMT'), 2022, N'Chính quy', N'Đang học',    3.15, N'11 Pasteur, Q.1, TP.HCM'),
    (N'22A030002', N'Trương Thị Lan',       '2003-06-27', N'Nữ',    N'tthi.lan@student.edu.vn',      N'0901234510', (SELECT ClassId FROM Classes WHERE ClassName='KHMT22A'), (SELECT MajorId FROM Majors WHERE MajorCode='KHMT'), 2022, N'Chính quy', N'Thôi học',    NULL, N'88 Nam Kỳ Khởi Nghĩa, Q.3, TP.HCM'),

    -- Lớp HTTT22A
    (N'22A040001', N'Đinh Văn Mạnh',        '2004-02-14', N'Nam',   N'dv.manh@student.edu.vn',       N'0901234511', (SELECT ClassId FROM Classes WHERE ClassName='HTTT22A'), (SELECT MajorId FROM Majors WHERE MajorCode='HTTT'), 2022, N'Chính quy', N'Đang học',    3.50, N'100 Hùng Vương, Q.5, TP.HCM'),
    (N'22A040002', N'Lý Thị Ngọc',          '2004-10-06', N'Nữ',    N'lthi.ngoc@student.edu.vn',     N'0901234512', (SELECT ClassId FROM Classes WHERE ClassName='HTTT22A'), (SELECT MajorId FROM Majors WHERE MajorCode='HTTT'), 2022, N'Chính quy', N'Đang học',    3.85, N'25 Bùi Thị Xuân, Q.1, TP.HCM'),

    -- Lớp ATTT22A
    (N'22A050001', N'Phan Đức Phú',         '2003-07-31', N'Nam',   N'pd.phu@student.edu.vn',        N'0901234513', (SELECT ClassId FROM Classes WHERE ClassName='ATTT22A'), (SELECT MajorId FROM Majors WHERE MajorCode='ATTT'), 2022, N'Chính quy', N'Đang học',    3.30, N'5 Ngô Quyền, Q.10, TP.HCM'),
    (N'22A050002', N'Hồ Thị Quỳnh',         '2004-03-22', N'Nữ',    N'hthi.quynh@student.edu.vn',    N'0901234514', (SELECT ClassId FROM Classes WHERE ClassName='ATTT22A'), (SELECT MajorId FROM Majors WHERE MajorCode='ATTT'), 2022, N'Chính quy', N'Đang học',    3.70, N'72 Trường Sa, Q.Bình Thạnh, TP.HCM'),

    -- Lớp QTKD22A
    (N'22A060001', N'Mai Văn Sơn',          '2004-11-09', N'Nam',   N'mv.son@student.edu.vn',        N'0901234515', (SELECT ClassId FROM Classes WHERE ClassName='QTKD22A'), (SELECT MajorId FROM Majors WHERE MajorCode='QTKD'), 2022, N'Chính quy', N'Đang học',    2.70, N'33 Cống Quỳnh, Q.1, TP.HCM'),
    (N'22A060002', N'Tô Thị Thu',           '2003-05-16', N'Nữ',    N'tthi.thu@student.edu.vn',      N'0901234516', (SELECT ClassId FROM Classes WHERE ClassName='QTKD22A'), (SELECT MajorId FROM Majors WHERE MajorCode='QTKD'), 2022, N'Chính quy', N'Đang học',    3.45, N'58 Khánh Hội, Q.4, TP.HCM'),

    -- Lớp NNANH22A
    (N'22A070001', N'Châu Thị Uyên',        '2004-08-04', N'Nữ',    N'cthi.uyen@student.edu.vn',     N'0901234517', (SELECT ClassId FROM Classes WHERE ClassName='NNANH22A'), (SELECT MajorId FROM Majors WHERE MajorCode='NNANH'), 2022, N'Chính quy', N'Đang học',   3.60, N'17 Phan Đình Phùng, Q.Phú Nhuận, TP.HCM'),
    (N'22A070002', N'Lưu Quốc Việt',        '2004-01-28', N'Nam',   N'lq.viet@student.edu.vn',       N'0901234518', (SELECT ClassId FROM Classes WHERE ClassName='NNANH22A'), (SELECT MajorId FROM Majors WHERE MajorCode='NNANH'), 2022, N'Chính quy', N'Đình chỉ',   NULL, N'44 Phan Văn Trị, Q.Gò Vấp, TP.HCM'),

    -- Lớp K23
    (N'23A020001', N'Đỗ Thị Xuân',          '2005-04-13', N'Nữ',    N'dthi.xuan@student.edu.vn',     N'0901234519', (SELECT ClassId FROM Classes WHERE ClassName='KTPM23A'), (SELECT MajorId FROM Majors WHERE MajorCode='KTPM'), 2023, N'Chính quy', N'Đang học',    3.80, N'92 Nguyễn Trãi, Q.5, TP.HCM'),
    (N'23A020002', N'Kiều Văn Yên',          '2005-09-07', N'Nam',   N'kv.yen@student.edu.vn',        N'0901234520', (SELECT ClassId FROM Classes WHERE ClassName='KTPM23A'), (SELECT MajorId FROM Majors WHERE MajorCode='KTPM'), 2023, N'Chính quy', N'Đang học',    3.25, N'16 Nguyễn Đình Chiểu, Q.3, TP.HCM'),
    (N'23A010001', N'Nghiêm Thị Zoan',      '2005-12-30', N'Nữ',    N'nthi.zoan@student.edu.vn',     N'0901234521', (SELECT ClassId FROM Classes WHERE ClassName='CNTT23A'), (SELECT MajorId FROM Majors WHERE MajorCode='CNTT'), 2023, N'Chính quy', N'Đang học',    3.10, N'62 Nguyễn Tri Phương, Q.10, TP.HCM');

    PRINT 'Dữ liệu Students (21 sinh viên) đã được thêm.';
END
GO

-- ============================================================
-- Dữ liệu mẫu: Tài khoản người dùng
-- LƯU Ý: Mật khẩu dưới đây là HASH của bcrypt, KHÔNG phải mật khẩu thật.
-- Mật khẩu thật sẽ được cấu hình qua script create-admin.js hoặc seed-users.js
-- Xem file database/README.md để biết cách tạo tài khoản an toàn.
-- ============================================================



-- Liên kết tài khoản sinh viên (placeholder, cần chạy seed script)
IF NOT EXISTS (SELECT 1 FROM Users WHERE Username = '22A010001')
BEGIN
    INSERT INTO Users (Username, PasswordHash, Role, StudentId, FullName, Email, IsActive) VALUES
    ('22A010001', 'PLACEHOLDER_RUN_SEED_SCRIPT', 'Student', '22A010001', N'Nguyễn Văn An',   'nvan.an@student.edu.vn', 1),
    ('22A010002', 'PLACEHOLDER_RUN_SEED_SCRIPT', 'Student', '22A010002', N'Trần Thị Bảo',    'tthi.bao@student.edu.vn', 1),
    ('22A020001', 'PLACEHOLDER_RUN_SEED_SCRIPT', 'Student', '22A020001', N'Hoàng Minh Đức',  'hm.duc@student.edu.vn', 1);
    PRINT 'Tài khoản sinh viên mẫu đã được tạo (cần chạy seed script để đặt mật khẩu).';
END
GO

PRINT '=== Seed data đã được chèn thành công! ===';
PRINT 'QUAN TRỌNG: Chạy lệnh sau để tạo tài khoản admin và đặt mật khẩu thật:';
PRINT '  cd backend && npm run seed';
GO

-- ============================================================
-- Câu lệnh kiểm tra dữ liệu
-- ============================================================
PRINT '';
PRINT '--- Thống kê dữ liệu ---';
SELECT 'Faculties' AS TableName, COUNT(*) AS RecordCount FROM Faculties
UNION ALL
SELECT 'Majors',   COUNT(*) FROM Majors
UNION ALL
SELECT 'Classes',  COUNT(*) FROM Classes
UNION ALL
SELECT 'Students', COUNT(*) FROM Students
UNION ALL
SELECT 'Users',    COUNT(*) FROM Users;
GO

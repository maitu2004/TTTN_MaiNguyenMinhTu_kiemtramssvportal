-- ============================================================
-- StudentLookupDB - Seed Data MySQL / TiDB Cloud
-- Chạy file này SAU KHI đã chạy schema.mysql.sql
-- ============================================================

INSERT IGNORE INTO Faculties (FacultyCode, FacultyName, Description) VALUES
('CNTT', 'Công nghệ thông tin', 'Khoa đào tạo các ngành công nghệ thông tin, kỹ thuật phần mềm'),
('KTKT', 'Kỹ thuật & Kinh tế', 'Khoa đào tạo kỹ thuật điện, điện tử, kinh tế kỹ thuật'),
('QTKD', 'Quản trị kinh doanh', 'Khoa đào tạo quản trị kinh doanh, marketing, tài chính'),
('NNVH', 'Ngôn ngữ & Văn hóa', 'Khoa đào tạo ngôn ngữ Anh, Nhật, Hàn'),
('XDMT', 'Xây dựng & Môi trường', 'Khoa đào tạo kỹ thuật xây dựng, môi trường');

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
('NNNHAT', 'Ngôn ngữ Nhật', (SELECT FacultyId FROM Faculties WHERE FacultyCode = 'NNVH' LIMIT 1));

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
('CNTT23A', (SELECT MajorId FROM Majors WHERE MajorCode = 'CNTT' LIMIT 1), 2023);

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
('23A010001', 'Nghiêm Thị Zoan', '2005-12-30', 'Nữ', 'nthi.zoan@student.edu.vn', '0901234521', (SELECT ClassId FROM Classes WHERE ClassName='CNTT23A' LIMIT 1), (SELECT MajorId FROM Majors WHERE MajorCode='CNTT' LIMIT 1), 2023, 'Chính quy', 'Đang học', 3.10, '62 Nguyễn Tri Phương, Q.10, TP.HCM');

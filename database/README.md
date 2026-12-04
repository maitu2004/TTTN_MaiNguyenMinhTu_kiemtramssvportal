# Hướng dẫn cài đặt và cấu hình Database

## Yêu cầu

- Microsoft SQL Server 2019 hoặc mới hơn (Express, Developer, hoặc Standard)
- SQL Server Management Studio (SSMS) để quản lý database
- SQL Server phải đang chạy và có thể kết nối

## Bước 1: Tạo cấu trúc Database

Mở SSMS, kết nối vào SQL Server của bạn, rồi chạy file `schema.sql`:

```sql
-- Mở file schema.sql trong SSMS và nhấn F5 để chạy
```

Hoặc dùng sqlcmd từ terminal:

```powershell
sqlcmd -S localhost -E -i schema.sql
# Nếu dùng SQL Authentication:
sqlcmd -S localhost -U sa -P "YourPassword" -i schema.sql
# Nếu dùng named instance (ví dụ SQL Server Express):
sqlcmd -S localhost\SQLEXPRESS -E -i schema.sql
```

## Bước 2: Chèn dữ liệu mẫu (cơ bản)

```powershell
sqlcmd -S localhost -E -i seed.sql
```

File `seed.sql` tạo:
- 5 Khoa
- 12 Ngành học
- 11 Lớp học
- 21 Sinh viên mẫu (dữ liệu giả, không phải thật)
- Tài khoản placeholder (chưa có mật khẩu thật)

## Bước 3: Tạo tài khoản Admin và đặt mật khẩu thật

> ⚠️ **QUAN TRỌNG**: Không được đặt mật khẩu trực tiếp trong file SQL. Phải dùng script Node.js để bcrypt hash mật khẩu.

```powershell
cd backend
npm install
npm run seed
```

Script `seed` sẽ:
1. Đọc mật khẩu từ biến môi trường hoặc nhắc bạn nhập
2. Băm mật khẩu bằng bcrypt
3. Tạo tài khoản Admin trong database
4. Cập nhật tài khoản placeholder với hash thật

Xem chi tiết trong file `backend/scripts/seed-users.js`.

## Bước 4: Cấu hình SQL Server Authentication

### Option A: Windows Authentication (Khuyến nghị cho môi trường dev)

```env
DB_SERVER=localhost
DB_TRUST_SERVER_CERTIFICATE=true
# Bỏ trống DB_USER và DB_PASSWORD để dùng Windows Auth
```

### Option B: SQL Authentication

Tạo login và user trong SQL Server:

```sql
USE master;
CREATE LOGIN studentlookup_app WITH PASSWORD = 'StrongPassword123!';

USE StudentLookupDB;
CREATE USER studentlookup_app FOR LOGIN studentlookup_app;

-- Cấp quyền tối thiểu cần thiết
GRANT SELECT, INSERT, UPDATE, DELETE ON SCHEMA::dbo TO studentlookup_app;
GRANT EXECUTE ON SCHEMA::dbo TO studentlookup_app;
```

Rồi cập nhật `.env`:

```env
DB_SERVER=localhost
DB_USER=studentlookup_app
DB_PASSWORD=StrongPassword123!
DB_DATABASE=StudentLookupDB
DB_TRUST_SERVER_CERTIFICATE=true
```

### Named Instance (SQL Server Express)

```env
DB_SERVER=localhost\SQLEXPRESS
DB_PORT=  # Để trống, dùng named pipe
```

### Bật TCP/IP cho SQL Server

1. Mở **SQL Server Configuration Manager**
2. Vào **SQL Server Network Configuration > Protocols for MSSQLSERVER**
3. Enable **TCP/IP**
4. Click đúp TCP/IP > tab **IP Addresses** > cuộn xuống **IPAll**
5. Đặt **TCP Port = 1433**
6. Khởi động lại SQL Server service

## Bước 5: Kiểm tra kết nối

Sau khi backend đang chạy, gọi API kiểm tra:

```powershell
curl http://localhost:5000/api/health
```

Nếu thành công, response sẽ là:

```json
{
  "success": true,
  "message": "Server đang hoạt động",
  "database": "connected",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

## Câu lệnh kiểm tra dữ liệu

```sql
USE StudentLookupDB;

-- Xem tất cả sinh viên
SELECT s.StudentId, s.FullName, c.ClassName, m.MajorName, f.FacultyName, s.AcademicStatus
FROM Students s
LEFT JOIN Classes c ON s.ClassId = c.ClassId
LEFT JOIN Majors m ON s.MajorId = m.MajorId
LEFT JOIN Faculties f ON m.FacultyId = f.FacultyId
ORDER BY s.StudentId;

-- Xem tất cả tài khoản (không hiển thị hash)
SELECT UserId, Username, Role, StudentId, FullName, IsActive, CreatedAt
FROM Users;

-- Thống kê sinh viên theo khoa
SELECT f.FacultyName, COUNT(*) AS SoSinhVien
FROM Students s
JOIN Majors m ON s.MajorId = m.MajorId
JOIN Faculties f ON m.FacultyId = f.FacultyId
GROUP BY f.FacultyName
ORDER BY SoSinhVien DESC;
```

## Lưu ý bảo mật

- Không commit file `.env` lên Git
- Không dùng tài khoản `sa` cho ứng dụng
- Trong môi trường production, bật `DB_ENCRYPT=true`
- Đặt mật khẩu database đủ mạnh (chữ hoa, chữ thường, số, ký tự đặc biệt)
- Định kỳ backup database

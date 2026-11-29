# 🎧 LyricaJP — Trình phát nhạc J-Pop & Phụ đề 4 lớp

Web nghe nhạc J-Pop cá nhân tích hợp phụ đề karaoke đồng bộ theo nhịp hát với 4 lớp hiển thị (**Kanji**, **Furigana**, **Romaji**, **Tiếng Việt**), cho phép tự chỉnh sửa lời dịch trực tiếp và dùng AI (Gemini) để trợ giúp dịch thuật, canh mốc thời gian khi đăng bài mới.

Hiện tại chỉ mới hỗ trợ dịch tiếng Nhật sang tiếng Việt là chủ yếu.

---

## 1. Công cụ cần cài sẵn trên máy

Trước khi chạy dự án, máy cần có sẵn 3 môi trường sau:
* **Java JDK 17** trở lên (để chạy Backend Spring Boot).
* **Node.js 18** trở lên (để chạy Frontend Next.js).
* **MySQL Server 8.0** trở lên (để lưu danh sách bài hát và lời dịch).

---

## 2. Tải mã nguồn & Cài thư viện Frontend

Mở Terminal (hoặc Command Prompt / Git Bash) và chạy lần lượt các lệnh sau:

```bash
# 1. Tải dự án về máy
git clone https://github.com/thebao-123/lyrica-music-platform.git
cd lyrica-music-platform

# 2. Cài đặt các gói thư viện cho Frontend (chỉ cần chạy 1 lần đầu)
cd frontend
npm install
cd ..
```

---

## 3. Khởi tạo cơ sở dữ liệu MySQL

1. Mở **MySQL Workbench** (hoặc công cụ quản lý MySQL bất kỳ) và tạo một database mới tên là **`lyrica_platform`**.
2. Mở và chạy lần lượt 2 tệp SQL có sẵn trong thư mục `backend/`:
   * Chạy **`backend/schema.sql`** trước để tạo cấu trúc bảng.
   * Chạy **`backend/seed.sql`** sau để nạp sẵn dữ liệu 4 bài hát mẫu (*Tabun*, *Mugen*, *RuLe*, *Hare no hi ni*).

---

## 4. Tạo tệp cấu hình cá nhân (`application-local.properties`)

Vì lý do bảo mật, tệp chứa mật khẩu MySQL và API Key không được đẩy lên GitHub. Bạn tạo thủ công tệp mới tại đường dẫn:

`backend/src/main/resources/application-local.properties`

Sau đó dán nội dung sau vào và thay bằng thông tin trên máy bạn:

```properties
# Điền mật khẩu tài khoản root MySQL của máy bạn
spring.datasource.password=mat_khau_mysql_cua_ban

# (Không bắt buộc) Điền API Key lấy miễn phí tại https://aistudio.google.com/apikey
# Dùng để AI tự động nghe nhạc & dịch lời khi đăng bài hát mới
gemini.api.key=
```

---

## 5. Thêm tệp nhạc & ảnh bìa mẫu (`uploads/`)

Thư mục chứa tệp âm thanh (`.mp3`) và ảnh bìa (`.jpg`) cũng được bỏ qua trên Git để giữ kho mã nguồn nhẹ. Bạn có thể chọn 1 trong 2 cách:
* **Cách 1:** Xin thư mục **`uploads`** từ chủ repo và chép thẳng vào thư mục gốc của dự án (`lyrica-music-platform/uploads/`) để nghe ngay 4 bài hát mẫu.
* **Cách 2:** Tự tạo thư mục trống tên là **`uploads`** tại thư mục gốc dự án, sau đó lên web bấm nút **`+ Đăng bài hát mới`** để tự tải nhạc `.mp3` của bạn lên.

---

## 6. Khởi chạy ứng dụng

### Cách A: Chạy nhanh bằng 1 cú click (Windows)
* Nhấp đúp vào tệp **`start-lyrica.bat`** ở thư mục gốc dự án.
* Hệ thống sẽ tự động bật cả Backend, Frontend và mở trình duyệt tại địa chỉ **`http://localhost:3000`**.
* *(Khi nghe xong, có thể chạy `stop-lyrica.bat` hoặc tắt 2 cửa sổ dòng lệnh).*

### Cách B: Chạy thủ công bằng Terminal (Windows / macOS / Linux)
Mở 2 cửa sổ Terminal riêng biệt:

* **Terminal 1 (Chạy Backend - cổng 8080):**
  ```bash
  cd backend
  ./mvnw spring-boot:run
  ```
  *(Trên Windows dùng `mvnw.cmd spring-boot:run`)*

* **Terminal 2 (Chạy Frontend - cổng 3000):**
  ```bash
  cd frontend
  npm run dev
  ```

Sau khi cả hai khởi động xong, mở trình duyệt và truy cập **`http://localhost:3000`**.

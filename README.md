# Tiệm Bánh :) - Website Bán Bánh Hiện Đại

Dự án này là một ứng dụng full-stack (React + Express) dùng để quản lý và bán các loại bánh.

## Tính năng chính

- **Trang người dùng:** Xem sản phẩm, chi tiết bánh, đánh giá, giỏ hàng, đặt hàng.
- **Trang quản trị (Admin):** Thống kê doanh thu, quản lý sản phẩm (thêm/sửa/xóa với upload ảnh), quản lý đơn hàng.
- **Giao diện Modern Blue:** Hiện đại, responsive, hiệu ứng mượt mà.

## Hướng dẫn cài đặt và chạy trên VS Code (Local)

### 1. Yêu cầu hệ thống
- Đã cài đặt [Node.js](https://nodejs.org/) (khuyên dùng bản LTS).
- Đã cài đặt [VS Code](https://code.visualstudio.com/).

### 2. Cài đặt Dependencies
Mở terminal trong VS Code và chạy lệnh sau:
```bash
npm install
```

### 3. Chạy ứng dụng (Development mode)
Lệnh này sẽ khởi động cả Backend (Express) và Frontend (Vite) đồng thời:
```bash
npm run dev
```
Sau đó truy cập vào địa chỉ: `http://localhost:3000`

### 4. Build và Chạy (Production mode)
Nếu bạn muốn build ứng dụng để tối ưu hiệu suất:
```bash
npm run build
npm start
```

## Tài khoản quản trị mặc định
- **Email:** `admin@gmail.com`
- **Mật khẩu:** `123`

## Cấu trúc thư mục
- `server.ts`: Backend Express server.
- `db.json`: Cơ sở dữ liệu dạng file (lưu người dùng, sản phẩm, đơn hàng).
- `src/`: Mã nguồn Frontend React.
- `src/pages/admin/`: Các trang dành cho quản trị viên.

Chúc bạn có trải nghiệm tuyệt vời với "Tiệm Bánh :)"!

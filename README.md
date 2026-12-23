# Dashboard điều hành hồ sơ TTHC – phường Tân Thuận

Web app Next.js, xuất ra trang tĩnh. Chỉ có giao diện: số liệu lấy từ Google Apps Script sau khi nhập mã truy cập.

- `npm install`, rồi `npm run dev` để sửa, `npm run build` để xuất ra thư mục `out/`.
- Cấu hình: `lib/cauhinh.ts` (link Apps Script, thư mục đặt trang).
- Đặt ở gốc tên miền riêng: chạy `build` với biến môi trường `NEXT_PUBLIC_DUONG_DAN=/`.
- Không ghi mã truy cập, token hay số liệu hồ sơ vào kho này.

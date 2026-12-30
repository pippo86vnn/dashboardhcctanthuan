# Dashboard điều hành hồ sơ TTHC – phường Tân Thuận

Web app Next.js, xuất ra trang tĩnh. Chỉ có giao diện: số liệu lấy từ máy chủ dữ liệu trên Supabase sau khi đăng nhập; xuất Word, gửi Zalo, tài khoản, nhật ký do Google Apps Script làm, máy chủ dữ liệu tự chuyển sang. Quyền xem, nhập, xuất báo cáo do máy chủ kiểm tra, web chỉ hiện theo.

- `npm install`, rồi `npm run dev` để sửa, `npm run build` để xuất ra thư mục `out/`.
- Cấu hình: `lib/cauhinh.ts` (địa chỉ máy chủ, link Apps Script dự phòng, thư mục đặt trang).
- Đặt ở gốc tên miền riêng: chạy `build` với biến môi trường `NEXT_PUBLIC_DUONG_DAN=/`.
- `lib/excel.ts` đọc file Excel ngay trên trình duyệt. `public/mau_nhap_ho_so.xlsx` là biểu Excel của Trung tâm; khi người dùng tải về, `taoMau` điền quầy, cán bộ, thủ tục vào trang DANH_MUC. Trang đó phải nằm cuối tệp nén, đổi biểu thì giữ đúng vị trí này.
- `lib/anh.ts` (tìm mép giấy, nắn thẳng, làm rõ chữ), `lib/pdf.ts`, `lib/docx.ts`, `lib/vanban.ts` (mẫu văn bản theo Nghị định 30/2020/NĐ-CP) chạy hẳn trên trình duyệt, không gửi ảnh hay nội dung đi đâu.
- Không ghi tên cán bộ, mật khẩu, mã truy cập, token hay số liệu hồ sơ vào kho này.

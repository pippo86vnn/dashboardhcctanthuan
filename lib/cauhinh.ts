/** Máy chủ dữ liệu trên Supabase. Việc nào cần Google (Word, Zalo, tài khoản, nhật ký) thì máy chủ này tự chuyển sang. */
export const DIA_CHI_API = process.env.NEXT_PUBLIC_API
  || 'https://mfkjrpulfsnvzpsiclxx.supabase.co/functions/v1/dashboard?forceFunctionRegion=ap-south-1';
/** Link /exec của Apps Script: gọi thẳng vào đây khi không gọi được địa chỉ trên. Để trống là không có dự phòng. */
export const DIA_CHI_DU_PHONG = process.env.NEXT_PUBLIC_API ? process.env.NEXT_PUBLIC_DU_PHONG || ''
  : 'https://script.google.com/macros/s/AKfycbz4q4Fi6uynJ0YerBjduO5Xr9eDCEwkoxuoNfChDbFuGsr2t_lC-w00SZMUtGa8LhHr/exec';

/** Thư mục chứa web app. GitHub Pages: /dashboardhcctanthuan. Đặt ở gốc tên miền thì dùng NEXT_PUBLIC_DUONG_DAN=/ */
const d = process.env.NEXT_PUBLIC_DUONG_DAN ?? '/dashboardhcctanthuan';
export const DUONG_DAN = d === '/' ? '' : d;

export const TEN_TRANG = 'Điều hành hồ sơ TTHC - Tân Thuận';
export const SO_HO_SO_HIEN_TRUOC = 8; // trên điện thoại; đổi số này thì đổi cả nth-child(n+9) trong globals.css

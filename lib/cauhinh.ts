/** Link /exec của Apps Script: nơi lấy số liệu, xuất Word và gửi Zalo. */
export const DIA_CHI_API = process.env.NEXT_PUBLIC_API
  || 'https://script.google.com/macros/s/AKfycbz4q4Fi6uynJ0YerBjduO5Xr9eDCEwkoxuoNfChDbFuGsr2t_lC-w00SZMUtGa8LhHr/exec';

/** Thư mục chứa web app. GitHub Pages: /dashboardhcctanthuan. Đặt ở gốc tên miền thì dùng NEXT_PUBLIC_DUONG_DAN=/ */
const d = process.env.NEXT_PUBLIC_DUONG_DAN ?? '/dashboardhcctanthuan';
export const DUONG_DAN = d === '/' ? '' : d;

export const TEN_TRANG = 'Điều hành hồ sơ TTHC - Tân Thuận';
export const SO_HO_SO_HIEN_TRUOC = 8; // trên điện thoại; đổi số này thì đổi cả nth-child(n+9) trong globals.css

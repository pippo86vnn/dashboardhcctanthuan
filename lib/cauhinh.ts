/** Nhánh thử: hàm máy chủ trên Supabase, chạy cạnh cơ sở dữ liệu ở Mumbai. Chỉ có dữ liệu giả. */
export const DIA_CHI_API = process.env.NEXT_PUBLIC_API
  || 'https://mfkjrpulfsnvzpsiclxx.supabase.co/functions/v1/dashboard-thu?forceFunctionRegion=ap-south-1';

/** Thư mục chứa web app. GitHub Pages: /dashboardhcctanthuan. Đặt ở gốc tên miền thì dùng NEXT_PUBLIC_DUONG_DAN=/ */
const d = process.env.NEXT_PUBLIC_DUONG_DAN ?? '/dashboardhcctanthuan';
export const DUONG_DAN = d === '/' ? '' : d;

export const TEN_TRANG = 'Bản thử Supabase - Điều hành hồ sơ TTHC';
export const SO_HO_SO_HIEN_TRUOC = 8; // trên điện thoại; đổi số này thì đổi cả nth-child(n+9) trong globals.css

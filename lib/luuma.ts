/** Phiên đăng nhập chỉ giữ đến khi đóng tab, không lưu lâu dài trên máy. */
const KHOA = 'dieuhanh-phien';
const thu = <T,>(f: () => T, macDinh: T): T => { try { return f(); } catch { return macDinh; } };
export const docPhien = () => thu(() => { localStorage.removeItem('dieuhanh-ma'); sessionStorage.removeItem('dieuhanh-ma'); return sessionStorage.getItem(KHOA) || ''; }, ''); // dọn mã truy cập của bản cũ
export const xoaPhien = () => thu(() => sessionStorage.removeItem(KHOA), undefined);
export const luuPhien = (p: string) => thu(() => sessionStorage.setItem(KHOA, p), undefined);

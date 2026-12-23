/** Mặc định chỉ nhớ mã đến khi đóng tab. Chọn "Ghi nhớ" thì lưu trên máy đó. */
const KHOA = 'dieuhanh-ma';
const thu = <T,>(f: () => T, macDinh: T): T => { try { return f(); } catch { return macDinh; } };
export const docMa = () => thu(() => sessionStorage.getItem(KHOA) || localStorage.getItem(KHOA) || '', '');
export const xoaMa = () => thu(() => { sessionStorage.removeItem(KHOA); localStorage.removeItem(KHOA); }, undefined);
export const luuMa = (ma: string, lau: boolean) => thu(() => { (lau ? localStorage : sessionStorage).setItem(KHOA, ma); }, undefined);

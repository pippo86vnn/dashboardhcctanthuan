export const so = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
export const phanTram = (v: number | null | undefined) => (v == null ? '-' : v.toFixed(2).replace('.', ',') + '%');
/** 'yyyy-mm-dd' → 'dd/mm/yyyy', 'yyyy-mm' → 'mm/yyyy' */
export const vn = (d: string) => (d.length === 7 ? d.slice(5) + '/' + d.slice(0, 4) : d.slice(8, 10) + '/' + d.slice(5, 7) + '/' + d.slice(0, 4));

const THU = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
/** Ô chọn ngày hiện theo ngôn ngữ trình duyệt (có máy hiện tháng trước ngày), nên ghi kèm ngày kiểu Việt Nam để khỏi nhầm. */
export const vnThu = (d: string | undefined) => (d && /^\d{4}-\d{2}-\d{2}$/.test(d) ? `${THU[new Date(d + 'T00:00:00Z').getUTCDay()]}, ${vn(d)}` : '');
export const khongDau = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase();

export type Ky = 'ngay' | 'thang' | 'quy' | 'nam';
export const CAC_KY: [Ky, string][] = [['ngay', 'Hôm nay'], ['thang', 'Tháng này'], ['quy', 'Quý này'], ['nam', 'Năm nay']];
const cuoiThang = (y: number, m: number) => new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10);
export function khoangKy(k: Ky, homNay: string): [string, string] {
  const y = +homNay.slice(0, 4), m = +homNay.slice(5, 7), q = Math.floor((m - 1) / 3) * 3 + 1;
  if (k === 'ngay') return [homNay, homNay];
  if (k === 'thang') return [homNay.slice(0, 8) + '01', cuoiThang(y, m)];
  if (k === 'quy') return [`${y}-${String(q).padStart(2, '0')}-01`, cuoiThang(y, q + 2)];
  return [`${y}-01-01`, `${y}-12-31`];
}

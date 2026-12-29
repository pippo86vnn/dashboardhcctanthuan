import { DIA_CHI_API } from './cauhinh';
import type { DanhSachNhap, DemTep, DongNhap, DongTep, DuLieu, GiaTri, HoSo, KetQuaNhac, KetQuaVao, Loc, TaiKhoan, TepWord, XemTep, YeuCau } from './kieu';

const CHO_TOI_DA = 90_000;

/** Gọi doPost của Apps Script. Dùng text/plain để trình duyệt không hỏi trước (Apps Script không trả lời được OPTIONS). */
async function goi<T>(ham: string, ma: string, yc: unknown, quaGio: string): Promise<T> {
  const dung = new AbortController(), hen = setTimeout(() => dung.abort(), CHO_TOI_DA);
  try {
    let chu: string;
    try {
      const r = await fetch(DIA_CHI_API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ ham, ma, yc }), credentials: 'omit', signal: dung.signal });
      chu = await r.text();
    } catch {
      throw new Error(dung.signal.aborted ? quaGio : 'Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.');
    }
    let j: { ok: boolean; kq: T; loi?: string };
    try { j = JSON.parse(chu); } catch { throw new Error('Máy chủ Google đang bận hoặc trả về dữ liệu lạ. Thử lại sau ít phút.'); }
    if (!j.ok) throw new Error(j.loi || 'Có lỗi chưa rõ.');
    return j.kq;
  } finally { clearTimeout(hen); }
}

const CHAM = 'Máy chủ phản hồi quá lâu. Thử lại sau ít phút.';
export const layDuLieu = (ma: string, yc: YeuCau) => goi<DuLieu>('layDuLieu', ma, yc, CHAM);
export const xuatBaoCao = (ma: string, yc: { tu: string; den: string; paNhan: string; paXuLy: string }) => goi<TepWord>('xuatBaoCao', ma, yc, CHAM);
export const nhacCanBo = (ma: string, x: HoSo) =>
  goi<KetQuaNhac>('nhacCanBo', ma, { dong: x.dong, ma: x.ma, thuTuc: x.thuTuc, canBo: x.canBo, hen: x.hen }, 'Máy chủ phản hồi quá lâu, chưa rõ tin đã gửi hay chưa. Xem Zalo có tin xác nhận không trước khi bấm lại.');

export const dangNhap = (ten: string, mk: string) => goi<KetQuaVao>('dangNhap', '', { ten, mk }, CHAM);
export const dangXuat = (ma: string) => goi<boolean>('dangXuat', ma, {}, CHAM);
export const doiMatKhau = (ma: string, cu: string, moi: string) => goi<KetQuaVao>('doiMatKhau', ma, { cu, moi }, CHAM);
export const dsTaiKhoan = (ma: string) => goi<TaiKhoan[]>('dsTaiKhoan', ma, {}, CHAM);
export const suaTaiKhoan = (ma: string, ten: string, viec: 'capLai' | 'khoa' | 'mo') => goi<{ matKhauTam: string; ds: TaiKhoan[] }>('suaTaiKhoan', ma, { ten, viec }, CHAM);

export const layNhap = (ma: string, yc: { loc: Loc; tim: string; danhMuc?: boolean }) => goi<DanhSachNhap>('layNhap', ma, yc, CHAM);
const CHUA_RO = 'Máy chủ phản hồi quá lâu, chưa rõ đã lưu hay chưa. Bấm lại nút lưu: hồ sơ không bị ghi hai lần.';
/** lan: mã của một lần bấm lưu, gửi lại cùng mã thì máy chủ không ghi thêm lần nữa. */
export const luuHoSo = (ma: string, yc: { gt: GiaTri; lan: string; dong?: number; dau?: string }) => goi<DongNhap>('luuHoSo', ma, yc, CHUA_RO);
export const kiemTraTep = (ma: string, dong: DongTep[]) => goi<XemTep>('kiemTraTep', ma, { dong }, CHAM);
export const ghiTep = (ma: string, dong: DongTep[], capNhat: boolean) => goi<{ them: number; sua: number; dem: DemTep }>('ghiTep', ma, { dong, capNhat }, 'Máy chủ phản hồi quá lâu, chưa rõ đã ghi hay chưa. Chọn lại file này để kiểm tra: dòng đã ghi sẽ hiện là đã có.');

/** Lỗi do hết phiên: phải đăng nhập lại. */
export const hetPhien = (t: string) => /^(Phiên đăng nhập|Mã truy cập)/.test(t);
export const thongBaoLoi = (e: unknown) => (e instanceof Error ? e.message : String(e));

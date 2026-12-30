import { DIA_CHI_API, DIA_CHI_DU_PHONG } from './cauhinh';
import type { DanhSachNhap, DemTep, DongNhap, DongTep, DuLieu, GiaTri, HoSo, KetQuaGui, KetQuaNhac, KetQuaVao, Loc, MotGopY, NhatKy, NhomNK, SoanZalo, TaiKhoan, TepGui, TepWord, TinMoi, TinZalo, TtGopY, XemTep, YeuCau } from './kieu';

const CHO_TOI_DA = 90_000;

/** Những lần không gọi được máy chủ, báo vào nhật ký ở lần gọi được kế tiếp. */
let rot: { luc: string; soLan: number; loi: string } | null = null;
function loiMang(ham: string, loi: string) {
  if (ham !== 'baoLoi') rot = { luc: rot?.luc ?? new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }), soLan: (rot?.soLan ?? 0) + 1, loi };
  return new Error(loi);
}

/** Địa chỉ chính gọi hai lần không được thì hai phút kế tiếp gọi địa chỉ dự phòng, sau đó thử lại địa chỉ chính. */
let duPhongToi = 0;
/** Những việc gọi lại lần nữa cũng không làm hai lần. Việc khác thì để người dùng xem lại rồi tự bấm. */
const GOI_LAI = /^(lay|dang(Nhap|Xuat)$|dsTaiKhoan$|xuatBaoCao$|kiemTraTep$|luuHoSo$|guiTin$|baoLoi$)/;

/** Gọi máy chủ. Dùng text/plain để trình duyệt không hỏi trước (Apps Script không trả lời được OPTIONS). */
async function goi<T>(ham: string, ma: string, yc: unknown, quaGio: string): Promise<T> {
  const dung = new AbortController(), hen = setTimeout(() => dung.abort(), CHO_TOI_DA), than = JSON.stringify({ ham, ma, yc });
  try {
    let j: { ok: boolean; kq: T; loi?: string } | null = null;
    for (let lan = 0; !j; lan++) {
      const phu = !!DIA_CHI_DU_PHONG && Date.now() < duPhongToi; let loi = 'Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.';
      try {
        const r = await fetch(phu ? DIA_CHI_DU_PHONG : DIA_CHI_API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: than, credentials: 'omit', signal: dung.signal }), chu = await r.text();
        loi = 'Máy chủ đang bận hoặc trả về dữ liệu lạ. Thử lại sau ít phút.';
        const x = JSON.parse(chu); if (typeof x?.ok === 'boolean') { j = x; break; }
      } catch { if (dung.signal.aborted) throw loiMang(ham, quaGio); }
      const lai = GOI_LAI.test(ham);
      if (lai && !phu && !lan) { await new Promise(f => setTimeout(f, 300 + Math.random() * 700)); continue; } // quá tải trong chốc lát thì gọi lại là được
      duPhongToi = phu ? 0 : Date.now() + 120_000;
      if (phu || !DIA_CHI_DU_PHONG || !lai) throw loiMang(ham, loi);
    }
    if (!j) throw new Error('Có lỗi chưa rõ.');
    if (!j.ok) throw new Error(j.loi || 'Có lỗi chưa rõ.');
    if (rot && ma && ham !== 'dangXuat' && ham !== 'doiMatKhau') { const r = rot; rot = null; guiLoi(ma, 'mang', `${r.soLan} lần, lần đầu lúc ${r.luc}: ${r.loi.split('. ')[0]}`); }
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
export const suaTaiKhoan = (ma: string, ten: string, viec: 'capLai' | 'khoa' | 'mo' | 'duyet' | 'tuChoi', so?: number) => goi<{ matKhauTam: string; bao?: string; ds: TaiKhoan[] }>('suaTaiKhoan', ma, { ten, viec, so }, CHAM);

export const layNhatKy = (ma: string, yc: { nhom: NhomNK; tim: string; ngay: string; tiep: NhatKy['tiep'] }) => goi<NhatKy>('layNhatKy', ma, yc, CHAM);
/** Báo vào nhật ký lỗi xảy ra trên máy của người dùng. Gửi không được thì thôi. */
export const guiLoi = (ma: string, loai: 'docFile' | 'mang' | 'trang', loi: string) => { goi('baoLoi', ma, { loai, loi }, CHAM).catch(() => {}); };

export const laySoanZalo = (ma: string) => goi<SoanZalo>('layZalo', ma, { phan: 'soan' }, CHAM);
export const layTinZalo = (ma: string, yc: { phan: 'hop' | 'daGui'; loc?: 'chuaHieu'; tiep?: number }) => goi<{ ds: TinZalo[]; tiep: number }>('layZalo', ma, yc, CHAM);
export const layGopY = (ma: string, loc: 'mo' | 'dong') => goi<{ dem: Record<TtGopY, number>; ds: MotGopY[] }>('layZalo', ma, { phan: 'gopY', loc }, CHAM);
export const suaGopY = (ma: string, yc: { so: number; viec: 'dangLam' | 'xong' | 'khong' | 'traLoi' | 'xoaTep'; chu: string }) => goi<{ bao: string; loi: string }>('suaGopY', ma, yc, 'Máy chủ phản hồi quá lâu, chưa rõ đã báo cho người góp ý chưa. Bấm Tải lại để xem trước khi làm lại.');
export const layTepGopY = (ma: string, so: number, i: number) => goi<{ ten: string; loai: string; base64: string }>('layTepGopY', ma, { so, i }, CHAM);
/** lan: mã của một lần bấm gửi, gửi lại cùng mã thì người đã nhận không bị gửi lần nữa. */
export const guiTinZalo = (ma: string, yc: { toi?: string[]; chu: string; tep?: TepGui; lan: string; traLoi?: { dong: number; moc: number } }) => goi<KetQuaGui>('guiTin', ma, yc, 'Máy chủ phản hồi quá lâu, chưa rõ đã gửi hết chưa. Chờ ít phút rồi bấm gửi lại: người đã nhận không bị gửi lần nữa.');
export const layTinMoi = (ma: string) => goi<{ ds: TinMoi[]; luc: string }>('layTinMoi', ma, {}, CHAM);

export const layNhap = (ma: string, yc: { loc: Loc; tim: string; danhMuc?: boolean }) => goi<DanhSachNhap>('layNhap', ma, yc, CHAM);
const CHUA_RO = 'Máy chủ phản hồi quá lâu, chưa rõ đã lưu hay chưa. Bấm lại nút lưu: hồ sơ không bị ghi hai lần.';
/** lan: mã của một lần bấm lưu, gửi lại cùng mã thì máy chủ không ghi thêm lần nữa. tap: màn hình đang ở chế độ tập, máy chủ đã chuyển chế độ thì từ chối. */
export const luuHoSo = (ma: string, yc: { tap: boolean; gt: GiaTri; lan: string; dong?: number; dau?: string }) => goi<DongNhap>('luuHoSo', ma, yc, CHUA_RO);
/** Xóa hẳn hồ sơ nhập nhầm, chỉ tài khoản quản trị. */
export const xoaHoSo = (ma: string, yc: { tap: boolean; lan: string; dong: number; dau: string }) => goi<{ xoa: true }>('luuHoSo', ma, { ...yc, xoa: true, gt: {} }, 'Máy chủ phản hồi quá lâu, chưa rõ đã xóa hay chưa. Bấm lại nút xóa để kiểm tra.');
export const kiemTraTep = (ma: string, tap: boolean, dong: DongTep[]) => goi<XemTep>('kiemTraTep', ma, { tap, dong }, CHAM);
export const ghiTep = (ma: string, tap: boolean, dong: DongTep[], capNhat: boolean) => goi<{ them: number; sua: number; dem: DemTep }>('ghiTep', ma, { tap, dong, capNhat }, 'Máy chủ phản hồi quá lâu, chưa rõ đã ghi hay chưa. Chọn lại file này để kiểm tra: dòng đã ghi sẽ hiện là đã có.');

/** Lỗi do hết phiên: phải đăng nhập lại. */
export const hetPhien = (t: string) => /^(Phiên đăng nhập|Mã truy cập)/.test(t);
export const thongBaoLoi = (e: unknown) => (e instanceof Error ? e.message : String(e));

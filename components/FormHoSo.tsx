import { useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { luuHoSo, thongBaoLoi, xoaHoSo } from '@/lib/api';
import { khongDau, vnThu } from '@/lib/dinhdang';
import type { DanhMuc, DongNhap, GiaTri, Nguoi, O } from '@/lib/kieu';

export const maLan = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), x => x.toString(16).padStart(2, '0')).join('');

/** Một ô nhập: nhãn, dấu * nếu bắt buộc, ô, dòng giải thích bên dưới. */
export function Truong({ ten, bat, ghi, lop, children }: { ten: string; bat?: boolean; ghi?: ReactNode; lop?: string; children: ReactNode }) {
  return <div className={'truong' + (lop ? ' ' + lop : '')}><label><span>{ten}{bat && <i> *</i>}</span>{children}</label>{ghi ? <small>{ghi}</small> : null}</div>;
}

interface Props { phien: string; tap: boolean; nguoi: Nguoi; dm: DanhMuc; homNay: string; goc?: DongNhap; dauTien?: GiaTri; daLuu: (d: DongNhap, tiep: GiaTri | null) => void; daXoa?: (ten: string) => void; dong: () => void; baoLoi: (t: string) => boolean }

/** Thêm hồ sơ mới (không có goc) hoặc sửa hồ sơ đã có. Khi sửa chỉ gửi những ô đã đổi. */
export default function FormHoSo({ phien, tap, nguoi, dm, homNay, goc, dauTien, daLuu, daXoa, dong, baoLoi }: Props) {
  const dau = useMemo<GiaTri>(() => (goc ? goc.gt : { nhan: homNay, shTP: '', ...dauTien }), [goc, dauTien, homNay]);
  const [gt, datGt] = useState<GiaTri>(dau);
  const [moKQ, datMoKQ] = useState(!!goc);
  const [dang, datDang] = useState(false);
  const [loi, datLoi] = useState('');
  const lan = useRef({ chu: '', ma: '' });
  const [hoiXoa, datHoiXoa] = useState(''); // mã của lần xóa, có giá trị là đang hỏi lại
  const [loc, datLoc] = useState('');
  const khop = useMemo(() => { const tu = khongDau(loc).split(/\s+/).filter(Boolean); return dm.thuTuc.filter(t => { const c = khongDau(t); return tu.every(x => c.includes(x)); }); }, [dm, loc]);
  const nhom = useMemo(() => { const m = new Map<string, string[]>(); khop.forEach(t => { const l = dm.linhVuc[t] || 'Khác'; m.set(l, [...(m.get(l) || []), t]); }); return [...m]; }, [dm, khop]);
  const dat = (k: O, v: string) => datGt(c => ({ ...c, [k]: v }));
  const tatCa = nguoi.quyen.nhap === 'tatCa';

  const chon = (k: O, ten: string, ds: string[], bat = false) => (
    <Truong ten={ten} bat={bat}>
      <select value={gt[k] || ''} required={bat} onChange={e => dat(k, e.target.value)}>
        <option value="">{bat ? 'Chọn' : 'Chưa chọn'}</option>
        {gt[k] && !ds.includes(gt[k]!) && <option value={gt[k]}>{gt[k]}</option>}
        {ds.map(x => <option key={x} value={x}>{x}</option>)}
      </select>
    </Truong>
  );
  const oNhap = (k: O, ten: string, them: { inputMode?: 'numeric' | 'tel'; bat?: boolean; dai?: number; ghi?: ReactNode; lop?: string } = {}) => (
    <Truong ten={ten} bat={them.bat} ghi={them.ghi} lop={them.lop}>
      <input inputMode={them.inputMode} value={gt[k] || ''} required={them.bat} maxLength={them.dai} autoComplete="off" onChange={e => dat(k, e.target.value)} />
    </Truong>
  );
  const oNgay = (k: O, ten: string, bat = false, max?: string) => (
    <Truong ten={ten} bat={bat} ghi={vnThu(gt[k])}><input type="date" value={gt[k] || ''} required={bat} max={max} onChange={e => dat(k, e.target.value)} /></Truong>
  );
  /** Gõ vài chữ không dấu để thu gọn danh sách; chỉ còn một thủ tục thì chọn luôn. */
  function locThuTuc(v: string) {
    datLoc(v);
    const tu = khongDau(v).split(/\s+/).filter(Boolean), con = tu.length ? dm.thuTuc.filter(t => tu.every(x => khongDau(t).includes(x))) : [];
    if (con.length === 1) dat('thuTuc', con[0]);
  }

  async function gui(e: FormEvent) {
    e.preventDefault();
    const tiep = (e.nativeEvent as SubmitEvent).submitter?.getAttribute('value') === 'tiep';
    const doi: GiaTri = {};
    (Object.keys(gt) as O[]).forEach(k => { if (k !== 'linhVuc' && (goc ? (gt[k] || '') !== (goc.gt[k] || '') : !!gt[k])) doi[k] = gt[k] || ''; });
    if (goc && !Object.keys(doi).length) { datLoi('Chưa có gì thay đổi.'); return; }
    const chu = JSON.stringify(doi);
    if (lan.current.chu !== chu) lan.current = { chu, ma: maLan() }; // bấm lại cùng nội dung thì dùng lại mã, tránh ghi hai lần
    datDang(true); datLoi('');
    try {
      const d = await luuHoSo(phien, { tap, gt: doi, lan: lan.current.ma, dong: goc?.dong, dau: goc?.dau });
      daLuu(d, tiep ? { quay: d.gt.quay, canBo: d.gt.canBo, hinhThuc: d.gt.hinhThuc, nhan: d.gt.nhan, shTP: d.gt.shTP } : null);
    } catch (x) { const t = thongBaoLoi(x); if (!baoLoi(t)) datLoi(t); datDang(false); }
  }

  async function xoa(h: DongNhap) {
    datDang(true); datLoi('');
    try { await xoaHoSo(phien, { tap, lan: hoiXoa, dong: h.dong, dau: h.dau }); daXoa?.(h.gt.ma || h.gt.thuTuc); }
    catch (x) { const t = thongBaoLoi(x); if (!baoLoi(t)) datLoi(t); datDang(false); }
  }

  const linhVuc = gt.thuTuc ? dm.linhVuc[gt.thuTuc] : '';
  return (
    <form className="the" id="formHs" onSubmit={e => void gui(e)}>
      <h2>{goc ? `Sửa hồ sơ ${goc.gt.ma || 'không mã'}` : 'Thêm hồ sơ'}{tap && ' (bản tập)'}</h2>
      <div className="oNhap">
        <div className="truong dai">
          <label><span>Tìm nhanh thủ tục</span>
            <input type="search" value={loc} onChange={e => locThuTuc(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') e.preventDefault(); }} placeholder="Gõ vài chữ: khai sinh" autoComplete="off" />
          </label>
          <label><span>Loại thủ tục<i> *</i></span>
            <select value={gt.thuTuc || ''} required onChange={e => dat('thuTuc', e.target.value)}>
              <option value="">{loc ? `${khop.length} thủ tục khớp, chọn một` : 'Chọn thủ tục'}</option>
              {gt.thuTuc && !khop.includes(gt.thuTuc) && <option value={gt.thuTuc}>{gt.thuTuc}</option>}
              {nhom.map(([l, ds]) => <optgroup key={l} label={l}>{ds.map(t => <option key={t} value={t}>{t}</option>)}</optgroup>)}
            </select>
          </label>
          <small>{linhVuc ? `Lĩnh vực: ${linhVuc}` : 'Chọn thủ tục thì tự ra lĩnh vực.'}</small>
        </div>
        {oNhap('ma', 'Mã hồ sơ', { bat: !(Number(gt.sl) > 1), dai: 60, ghi: <>Chưa có mã: <button type="button" className="chuNut" onClick={() => dat('ma', 'Trực tiếp')}>ghi &quot;Trực tiếp&quot;</button></> })}
        {oNhap('sl', 'Số lượng', { inputMode: 'numeric', dai: 6, ghi: 'Để trống là 1. Sao y nhiều bản được bỏ trống mã.' })}
        {oNhap('chu', 'Chủ hồ sơ', { dai: 120 })}
        {oNhap('sdt', 'Số điện thoại', { inputMode: 'tel', dai: 20 })}
        {chon('quay', 'Quầy', dm.quay, true)}
        {tatCa ? chon('canBo', 'Cán bộ thực hiện', dm.canBo, true) : <Truong ten="Cán bộ thực hiện"><input value={nguoi.hoTen} readOnly tabIndex={-1} /></Truong>}
        {chon('hinhThuc', 'Hình thức tiếp nhận', dm.hinhThuc, true)}
        {chon('shTP', 'Số hóa thành phần hồ sơ', dm.shTP, gt.xuLy !== 'Không tiếp nhận')}
        {oNgay('nhan', 'Ngày nhận', true, homNay)}
        {oNgay('hen', 'Ngày hẹn trả', gt.xuLy !== 'Không tiếp nhận')}
        {oNhap('phi', 'Phí, lệ phí (đồng)', { inputMode: 'numeric', dai: 15 })}
        {chon('thanhToan', 'Hình thức thanh toán', dm.thanhToan, Number(String(gt.phi || '').replace(/\D/g, '')) > 0)}
        {chon('xuLy', 'Xử lý đặc biệt', dm.xuLy)}
        {moKQ && <>
          {oNgay('coKQ', 'Ngày có kết quả', false, homNay)}
          {oNgay('tra', 'Ngày trả cho dân', false, homNay)}
          {chon('shKQ', 'Số hóa kết quả', dm.shKQ, !!(gt.coKQ || gt.tra))}
          {chon('file', 'Có file kết quả đính kèm', dm.file)}
        </>}
        {oNhap('ghiChu', 'Ghi chú', { dai: 500, lop: 'rong2', ghi: 'Hồ sơ quá hạn phải ghi lý do ở đây.' })}
      </div>
      {!moKQ && <button type="button" className="chuNut" onClick={() => datMoKQ(true)}>Hồ sơ đã có kết quả: ghi luôn ngày có kết quả, ngày trả</button>}
      <p className="loi" role="alert">{loi}</p>
      <div className="nut">
        <button className="chinh" value="xong" disabled={dang}>{dang ? 'Đang lưu...' : tap ? 'Lưu bản tập' : 'Lưu'}</button>
        {!goc && <button value="tiep" disabled={dang}>Lưu và nhập tiếp</button>}
        <button type="button" onClick={dong} disabled={dang}>Đóng</button>
        {goc && daXoa && nguoi.quyen.xoa && !hoiXoa && <button type="button" className="nguy" onClick={() => datHoiXoa(maLan())} disabled={dang}>Xóa hồ sơ</button>}
      </div>
      {goc && hoiXoa && (
        <div className="gia hoiXoa" role="alert">Xóa hẳn hồ sơ <b>{goc.gt.ma || goc.gt.thuTuc}</b>? Chỉ dùng cho hồ sơ nhập nhầm, xóa rồi không lấy lại được trên web.
          <div className="nut"><button type="button" className="nguy" onClick={() => void xoa(goc)} disabled={dang}>Xóa hẳn</button><button type="button" onClick={() => datHoiXoa('')} disabled={dang}>Không xóa</button></div>
        </div>
      )}
    </form>
  );
}

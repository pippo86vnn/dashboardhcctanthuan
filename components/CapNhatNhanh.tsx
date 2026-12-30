import { useRef, useState, type FormEvent } from 'react';
import { luuHoSo, thongBaoLoi } from '@/lib/api';
import { vn, vnThu } from '@/lib/dinhdang';
import type { DanhMuc, DongNhap, GiaTri } from '@/lib/kieu';
import { maLan, Truong } from './FormHoSo';

/** Ghi nhanh "Đã có kết quả" hoặc "Đã trả dân": chỉ hỏi những ô còn thiếu. */
export default function CapNhatNhanh({ viec, h, dm, homNay, phien, tap, daLuu, dong, baoLoi }: { viec: 'coKQ' | 'tra'; h: DongNhap; dm: DanhMuc; homNay: string; phien: string; tap: boolean; daLuu: (d: DongNhap) => void; dong: () => void; baoLoi: (t: string) => boolean }) {
  const [ngay, datNgay] = useState(homNay);
  const [shKQ, datShKQ] = useState(h.gt.shKQ);
  const [file, datFile] = useState(h.gt.file);
  const [traLuon, datTraLuon] = useState(false);
  const [ghiChu, datGhiChu] = useState('');
  const [dang, datDang] = useState(false);
  const [loi, datLoi] = useState('');
  const lan = useRef({ chu: '', ma: '' });
  const tre = !!h.gt.hen && (viec === 'coKQ' ? ngay : h.gt.coKQ || ngay) > h.gt.hen && !h.gt.ghiChu;

  async function gui(e: FormEvent) {
    e.preventDefault();
    const gt: GiaTri = { [viec]: ngay };
    if (viec === 'coKQ' && traLuon) gt.tra = ngay;
    if (viec === 'tra' && !h.gt.coKQ && ngay > h.gt.hen) gt.coKQ = ngay;
    if (shKQ !== h.gt.shKQ) gt.shKQ = shKQ;
    if (file !== h.gt.file) gt.file = file;
    if (tre) gt.ghiChu = ghiChu;
    const chu = JSON.stringify(gt);
    if (lan.current.chu !== chu) lan.current = { chu, ma: maLan() };
    datDang(true); datLoi('');
    try { daLuu(await luuHoSo(phien, { tap, gt, lan: lan.current.ma, dong: h.dong, dau: h.dau })); }
    catch (x) { const t = thongBaoLoi(x); if (!baoLoi(t)) datLoi(t); datDang(false); }
  }
  return (
    <form className="nhanhKq" onSubmit={e => void gui(e)}>
      <div className="oNhap">
        <Truong ten={viec === 'coKQ' ? 'Ngày có kết quả' : 'Ngày trả cho dân'} bat ghi={vnThu(ngay)}><input type="date" value={ngay} max={homNay} min={h.gt.nhan} required onChange={e => datNgay(e.target.value)} /></Truong>
        {(viec === 'coKQ' || !h.gt.shKQ) && <>
          <Truong ten="Số hóa kết quả" bat><select value={shKQ} required onChange={e => datShKQ(e.target.value)}><option value="">Chọn</option>{dm.shKQ.map(x => <option key={x}>{x}</option>)}</select></Truong>
          <Truong ten="Có file kết quả đính kèm"><select value={file} onChange={e => datFile(e.target.value)}><option value="">Chưa chọn</option>{dm.file.map(x => <option key={x}>{x}</option>)}</select></Truong>
        </>}
        {tre && <Truong ten={`Lý do quá hạn (hẹn ${vn(h.gt.hen)})`} bat lop="rong2"><input value={ghiChu} required maxLength={500} onChange={e => datGhiChu(e.target.value)} /></Truong>}
      </div>
      {viec === 'coKQ' && <label className="nho"><input type="checkbox" checked={traLuon} onChange={e => datTraLuon(e.target.checked)} />Đã trả cho dân cùng ngày</label>}
      <p className="loi" role="alert">{loi}</p>
      <div className="nut"><button className="chinh" disabled={dang}>{dang ? 'Đang lưu...' : tap ? 'Lưu bản tập' : 'Lưu'}</button><button type="button" disabled={dang} onClick={dong}>Bỏ qua</button></div>
    </form>
  );
}

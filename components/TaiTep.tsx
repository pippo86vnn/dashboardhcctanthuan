import { useRef, useState } from 'react';
import { ghiTep, guiLoi, kiemTraTep, thongBaoLoi } from '@/lib/api';
import { so } from '@/lib/dinhdang';
import { docExcel } from '@/lib/excel';
import type { DanhMuc, DongTep, XemTep } from '@/lib/kieu';
import TaiMau from './TaiMau';

const TEN = { moi: 'Mới', capNhat: 'Cập nhật', giong: 'Đã có', loi: 'Lỗi' } as const, LOP = { moi: 'n4', capNhat: 'n3', giong: 'n5', loi: 'n1' } as const;
const HIEN = 200;

export default function TaiTep({ phien, tap, dm, toiDa, caMinh, daGhi, dong, baoLoi }: { phien: string; tap: boolean; dm: DanhMuc; toiDa: number; caMinh: boolean; daGhi: () => void; dong: () => void; baoLoi: (t: string) => boolean }) {
  const [ten, datTen] = useState('');
  const [ds, datDs] = useState<DongTep[]>([]);
  const [xem, datXem] = useState<XemTep | null>(null);
  const [conLoi, datConLoi] = useState<XemTep['ds']>([]); // các dòng lỗi giữ lại trên màn hình sau khi ghi
  const [suaCu, datSuaCu] = useState(true);
  const [dang, datDang] = useState('');
  const [tb, datTb] = useState({ loi: false, chu: '' });
  const lan = useRef(0), hs = tap ? 'hồ sơ tập' : 'hồ sơ';
  const loi = (e: unknown) => { const t = thongBaoLoi(e); if (!baoLoi(t)) datTb({ loi: true, chu: t }); };

  async function chon(f: File | undefined) {
    if (!f) return;
    const l = ++lan.current;
    datTen(f.name); datXem(null); datDs([]); datConLoi([]); datTb({ loi: false, chu: '' }); datDang('Đang đọc file...');
    let docXong = false;
    try {
      const d = await docExcel(f);
      if (d.length > toiDa) throw new Error(`File có ${so(d.length)} dòng, mỗi lần tải tối đa ${so(toiDa)} dòng. Chia file rồi tải từng phần.`);
      docXong = true; datDang(`Đang kiểm tra ${so(d.length)} dòng...`);
      const k = await kiemTraTep(phien, tap, d);
      if (l !== lan.current) return;
      datDs(d); datXem(k);
    } catch (e) { if (!docXong) guiLoi(phien, 'docFile', thongBaoLoi(e)); if (l === lan.current) loi(e); } // đọc xong rồi thì máy chủ đã tự ghi lỗi
    if (l === lan.current) datDang('');
  }
  async function ghi() {
    datDang('Đang ghi vào hệ thống...'); datTb({ loi: false, chu: '' });
    try {
      const k = await ghiTep(phien, tap, ds, suaCu);
      datConLoi((xem?.ds || []).filter(x => x.kieu === 'loi')); datXem(null); datDs([]);
      datTb({ loi: false, chu: `✓ Đã thêm ${so(k.them)} ${hs}, cập nhật ${so(k.sua)} ${hs}.` + (k.dem.loi ? ` Còn ${so(k.dem.loi)} dòng lỗi chưa ghi: sửa trong file rồi tải lại chính file đó, dòng đã ghi sẽ tự bỏ qua.` : '') });
      daGhi();
    } catch (e) { loi(e); }
    datDang('');
  }
  const n = xem ? xem.dem.moi + (suaCu ? xem.dem.capNhat : 0) : 0;
  const hien = xem ? [...xem.ds].sort((a, b) => ['loi', 'capNhat', 'moi', 'giong'].indexOf(a.kieu) - ['loi', 'capNhat', 'moi', 'giong'].indexOf(b.kieu) || a.so - b.so) : [];
  const bang = (d: XemTep['ds']) => (
    <ul className="dsTep">
      {d.slice(0, HIEN).map(x => (
        <li key={x.so}><span className={'nhan ' + LOP[x.kieu]}>{TEN[x.kieu]}</span><div><b>Dòng {x.so}</b> {x.ma || '(không mã)'} <span className="mo">{x.thuTuc}</span>{(x.ct || x.bs) && <div className={x.kieu === 'loi' ? 'loi' : 'mo'}>{x.ct}{x.ct && x.bs ? '. ' : ''}{x.bs && `Cần bổ sung: ${x.bs}`}</div>}</div></li>
      ))}
    </ul>
  );
  return (
    <section className="the" id="taiTep">
      <h2>Nhập từ file Excel{tap && ' (bản tập)'}</h2>
      <p className="mo">Dùng biểu Excel của Trung tâm, nhập ở trang NHAP_LIEU. Biểu tải ở đây đã có sẵn danh sách quầy và cán bộ. {caMinh ? 'Tài khoản này chỉ nhập được hồ sơ của mình.' : 'Mỗi dòng phải có tên cán bộ thực hiện.'} Chọn file xong sẽ xem trước rồi mới ghi.</p>
      <div className="nut">
      <TaiMau dm={dm} />
      <label className="chonTep">Chọn file đã nhập<input type="file" accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" disabled={!!dang} onChange={e => { void chon(e.target.files?.[0]); e.target.value = ''; }} /></label>
      </div>
      {ten && <p className="mo tenTep">{ten}</p>}
      {(dang || tb.chu) && <p className={tb.loi ? 'loi' : dang ? 'mo' : 'xanh'} role="status">{dang || tb.chu}</p>}
      {xem && <>
        <div className="demTep">
          <div><b>{so(xem.dem.moi)}</b>hồ sơ mới</div><div><b>{so(xem.dem.capNhat)}</b>sẽ cập nhật</div><div><b>{so(xem.dem.giong)}</b>đã có, bỏ qua</div><div className={xem.dem.loi ? 'xau' : ''}><b>{so(xem.dem.loi)}</b>dòng lỗi</div>
        </div>
        {xem.dem.boSung > 0 && <p className="mo">{so(xem.dem.boSung)} dòng ghi được nhưng còn thiếu, sẽ nằm trong mục Cần sửa.</p>}
        {xem.dem.capNhat > 0 && <label className="nho"><input type="checkbox" checked={suaCu} onChange={e => datSuaCu(e.target.checked)} />Cập nhật cả hồ sơ đã có (ô trống trong file không xóa dữ liệu cũ)</label>}
        <div className="nut"><button type="button" className="chinh" disabled={!n || !!dang} onClick={() => void ghi()}>{n ? `Ghi ${so(n)} ${hs}` : 'Không có gì để ghi'}</button><button type="button" disabled={!!dang} onClick={() => { datXem(null); datDs([]); datTen(''); }}>Bỏ file này</button></div>
        {bang(hien)}
        {hien.length > HIEN && <p className="mo">Hiện {HIEN} dòng đầu trong {so(hien.length)} dòng, dòng lỗi xếp trước.</p>}
      </>}
      {conLoi.length > 0 && bang(conLoi)}
      <div className="nut"><button type="button" onClick={dong} disabled={!!dang}>Đóng</button></div>
    </section>
  );
}

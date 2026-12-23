import { useEffect, useState, type FormEvent } from 'react';
import { thongBaoLoi, xuatBaoCao } from '@/lib/api';
import { CAC_KY, khoangKy, vn } from '@/lib/dinhdang';
import type { DuLieu, TepWord, YeuCau } from '@/lib/kieu';

interface Props { D: DuLieu; ma: string; phong: string; dangTai: boolean; loiTai: string; tai: (yc: YeuCau) => void; doiMa: () => void }

function taiTep(k: TepWord) {
  const n = Uint8Array.from(atob(k.base64), c => c.charCodeAt(0));
  const url = URL.createObjectURL(new Blob([n], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }));
  const a = document.createElement('a');
  a.href = url; a.download = k.ten; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

export default function BoLoc({ D, ma, phong: phongDau, dangTai, loiTai, tai, doiMa }: Props) {
  const [tu, datTu] = useState(D.tu);
  const [den, datDen] = useState(D.den);
  const [phong, datPhong] = useState(phongDau);
  const [moWord, datMoWord] = useState(false);
  const [paNhan, datPaNhan] = useState('0');
  const [paXuLy, datPaXuLy] = useState('0');
  const [dangTao, datDangTao] = useState(false);
  const [tbWord, datTbWord] = useState({ loi: false, chu: '' });

  useEffect(() => { datTu(D.tu); datDen(D.den); datPhong(phongDau); }, [D, phongDau]);

  const goiTai = (yc: YeuCau) => { datTbWord({ loi: false, chu: '' }); tai(yc); };
  async function taoWord(e: FormEvent) {
    e.preventDefault();
    datDangTao(true); datTbWord({ loi: false, chu: 'Đang tạo báo cáo Word...' });
    try {
      const k = await xuatBaoCao(ma, { tu, den, paNhan, paXuLy });
      taiTep(k);
      datTbWord({ loi: false, chu: `Đã tải ${k.ten}. Một bản cũng được lưu trong thư mục Drive của hệ thống.` });
    } catch (x) { datTbWord({ loi: true, chu: 'Không tạo được báo cáo: ' + thongBaoLoi(x) }); }
    datDangTao(false);
  }
  const tb = tbWord.chu ? tbWord : dangTai ? { loi: false, chu: 'Đang tính số liệu...' } : loiTai ? { loi: true, chu: loiTai }
    : { loi: false, chu: `Kỳ ${vn(D.tu)} đến ${vn(D.den)}. Cập nhật lúc ${D.luc}.` };

  return (
    <section className="the">
      <div className="loc">
        <div id="nhanh" className="loc" role="group" aria-label="Chọn nhanh kỳ">
          {CAC_KY.map(([k, ten]) => {
            const [a, b] = khoangKy(k, D.homNay);
            return <button key={k} type="button" aria-pressed={a === D.tu && b === D.den} onClick={() => goiTai({ tu: a, den: b, phong })}>{ten}</button>;
          })}
        </div>
        <label>Từ ngày<input type="date" id="tu" value={tu} onChange={e => datTu(e.target.value)} /></label>
        <label>Đến ngày<input type="date" id="den" value={den} onChange={e => datDen(e.target.value)} /></label>
        <label>Phòng
          <select id="phong" value={phong} onChange={e => { datPhong(e.target.value); goiTai({ tu, den, phong: e.target.value }); }}>
            <option value="">Tất cả phòng</option>
            {D.phong.map(p => <option key={p} value={p}>{p}</option>)}
          </select>
        </label>
        <button type="button" id="xem" disabled={dangTai} onClick={() => goiTai({ tu, den, phong })}>Xem</button>
        <button type="button" id="moWord" className="chinh" aria-expanded={moWord} onClick={() => datMoWord(!moWord)}>Xuất báo cáo Word</button>
        <button type="button" id="doiMa" onClick={doiMa}>Đổi mã</button>
      </div>
      {moWord && (
        <form id="word" onSubmit={taoWord} style={{ marginTop: 14, borderTop: '1px solid var(--line)', paddingTop: 14 }}>
          <div className="loc">
            <label>Phản ánh, kiến nghị tiếp nhận<input type="number" min={0} value={paNhan} onChange={e => datPaNhan(e.target.value)} /></label>
            <label>Đã xử lý<input type="number" min={0} value={paXuLy} onChange={e => datPaXuLy(e.target.value)} /></label>
            <button className="chinh" id="taiWord" disabled={dangTao}>{dangTao ? 'Đang tạo...' : 'Tạo và tải file'}</button>
          </div>
          <p className="mo">Báo cáo lấy kỳ đang chọn, tính cho toàn Trung tâm (không theo bộ lọc phòng). Các mục chữ để trống cho cán bộ ghi.</p>
        </form>
      )}
      <p id="tb" className={tb.loi ? 'loi' : 'mo'} role="status" style={{ margin: '10px 0 0' }}>{tb.chu}</p>
    </section>
  );
}

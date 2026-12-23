import { useRef, useState } from 'react';
import { nhacCanBo, thongBaoLoi } from '@/lib/api';
import { SO_HO_SO_HIEN_TRUOC } from '@/lib/cauhinh';
import { vn } from '@/lib/dinhdang';
import type { DuLieu, HoSo } from '@/lib/kieu';

interface TB { loi: boolean; chu: string }

function NutNhac({ x, ma, bao }: { x: HoSo; ma: string; bao: (t: TB) => void }) {
  const [tt, datTT] = useState<'san' | 'gui' | 'roi'>('san');
  const [luc, datLuc] = useState('');
  async function bam() {
    datTT('gui');
    try {
      const k = await nhacCanBo(ma, x);
      datLuc(k.luc); datTT('roi');
      bao({ loi: !!k.loiXacNhan, chu: `Đã nhắc ${k.canBo} về hồ sơ ${x.ma}` + (k.loiXacNhan ? `, nhưng chưa gửi được tin xác nhận cho lãnh đạo: ${k.loiXacNhan}` : '. Tin xác nhận đã gửi cho lãnh đạo.') });
    } catch (e) { datTT('san'); bao({ loi: true, chu: 'Chưa nhắc được: ' + thongBaoLoi(e) }); }
  }
  return (
    <button type="button" className={'nhac' + (tt === 'roi' ? ' roi' : '')} disabled={tt !== 'san'} onClick={() => void bam()} aria-label={tt === 'san' ? `Nhắc ${x.canBo} xử lý hồ sơ ${x.ma}` : undefined}>
      {tt === 'san' ? 'Nhắc cán bộ' : tt === 'gui' ? 'Đang gửi...' : '✓ Đã nhắc ' + luc}
    </button>
  );
}

export default function HoSoCanXuLy({ D, ma }: { D: DuLieu; ma: string }) {
  const [tb, datTB] = useState<TB>({ loi: false, chu: '' });
  const [het, datHet] = useState(false);
  const dau = useRef<HTMLParagraphElement>(null);
  const s = D.soCanhBao, n = D.canhBao.length;
  return (
    <section className="the">
      <h2>Hồ sơ cần xử lý ngay</h2>
      <p className="mo" id="cbMo" ref={dau}>
        Tính đến {vn(D.homNay)}: quá hạn {s.quaHan}, đến hạn hôm nay {s.homNay}, sắp đến hạn {s.sap}.
        {!D.lanhDao && ' Muốn nhắc cán bộ qua Zalo: bấm Đổi mã rồi nhập mã lãnh đạo.'}
      </p>
      <p id="tbNhac" role="status" className={tb.loi ? 'loi' : ''}>{tb.chu}</p>
      <div className="cuon khungCb">
        <table>
          <thead><tr><th>Tình trạng</th><th>Mã hồ sơ</th><th>Thủ tục</th><th>Phòng</th><th>Cán bộ</th><th className="so">Hẹn trả</th></tr></thead>
          <tbody id="cb" className={het ? 'het' : ''}>
            {D.canhBao.map(x => (
              <tr key={x.dong}>
                <td>
                  <span className={'nhan ' + (x.loai === 'Quá hạn' ? 'n1' : x.loai === 'Hôm nay' ? 'n2' : 'n3')}>{x.loai === 'Quá hạn' ? `Trễ ${x.tre} ngày` : x.loai}</span>
                  {D.lanhDao && <NutNhac x={x} ma={ma} bao={datTB} />}
                </td>
                <td className={/^\S+$/.test(x.ma) ? 'lien' : ''}>{x.ma}</td>
                <td>{x.thuTuc}</td><td>{x.phong}</td><td className="lien">{x.canBo}</td><td className="so">{vn(x.hen)}</td>
              </tr>
            ))}
            {!n && <tr><td className="rong" colSpan={6}>Không có hồ sơ quá hạn hoặc sắp đến hạn.</td></tr>}
          </tbody>
        </table>
      </div>
      <button id="themCb" type="button" hidden={n <= SO_HO_SO_HIEN_TRUOC} onClick={() => { if (het) dau.current?.scrollIntoView(); datHet(!het); }}>{het ? 'Thu gọn' : `Xem tất cả ${n} hồ sơ`}</button>
    </section>
  );
}

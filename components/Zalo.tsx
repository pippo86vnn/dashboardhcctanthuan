import { useCallback, useEffect, useState } from 'react';
import GopY from '@/components/GopY';
import HopThu from '@/components/HopThu';
import SoanTin from '@/components/SoanTin';
import { laySoanZalo, thongBaoLoi } from '@/lib/api';
import type { HanMuc, SoanZalo } from '@/lib/kieu';

type Muc = 'soan' | 'hop' | 'gopY' | 'daGui';

/** Tab Zalo: soạn tin gửi qua trợ lý Zalo. Người quản trị có thêm hộp thư và góp ý của cán bộ. */
export default function Zalo({ phien, tatCa, baoLoi }: { phien: string; tatCa: boolean; baoLoi: (t: string) => boolean }) {
  const [muc, datMuc] = useState<Muc>('soan');
  const [k, datK] = useState<SoanZalo | null>(null);
  const [loi, datLoi] = useState('');

  const tai = useCallback(async () => {
    datLoi('');
    try { datK(await laySoanZalo(phien)); } catch (e) { const t = thongBaoLoi(e); if (!baoLoi(t)) datLoi(t); }
  }, [phien, baoLoi]);
  useEffect(() => { void tai(); }, [tai]);
  const datTin = useCallback((tin: HanMuc) => datK(c => c && { ...c, tin }), []);
  const datDem = useCallback((d: { hop?: number; gopY?: number; botHop?: boolean }) => datK(c => c && { ...c, dem: c.dem && { hop: d.hop ?? Math.max(0, c.dem.hop - (d.botHop ? 1 : 0)), gopY: d.gopY ?? c.dem.gopY } }), []);
  const moGopY = useCallback(() => datMuc('gopY'), []);

  const MUC: [Muc, string, boolean, number][] = [['soan', 'Soạn tin', true, 0], ['hop', 'Hộp thư', tatCa, k?.dem?.hop || 0], ['gopY', 'Góp ý', tatCa, k?.dem?.gopY || 0], ['daGui', 'Đã gửi', true, 0]];
  return (
    <section className="the">
      <h2>Zalo</h2>
      <div className="locNhap mucCon" role="group" aria-label="Các mục của phần Zalo">
        {MUC.filter(m => m[2]).map(([m, ten, , so]) => <button key={m} type="button" aria-pressed={muc === m} onClick={() => datMuc(m)}>{ten}{so > 0 && <span className="soCho" title={`${so} việc đang chờ`}>{so}</span>}</button>)}
      </div>
      <div hidden={muc !== 'soan'}>
        {k ? <SoanTin phien={phien} k={k} baoLoi={baoLoi} datTin={datTin} />
          : loi ? <p className="loi" role="alert">{loi} <button type="button" className="chuNut" onClick={() => void tai()}>Thử lại</button></p>
          : <p className="mo" role="status">Đang tải danh bạ...</p>}
      </div>
      {muc === 'hop' && <HopThu key="hop" phien={phien} di={false} tatCa={tatCa} soNgay={k?.soNgay} baoLoi={baoLoi} datTin={datTin} datDem={datDem} moGopY={moGopY} />}
      {muc === 'gopY' && <GopY phien={phien} baoLoi={baoLoi} datDem={datDem} />}
      {muc === 'daGui' && <HopThu key="daGui" phien={phien} di tatCa={tatCa} soNgay={k?.soNgay} baoLoi={baoLoi} datTin={datTin} datDem={datDem} moGopY={moGopY} />}
    </section>
  );
}

import { useCallback, useEffect, useState } from 'react';
import { layTinMoi, thongBaoLoi } from '@/lib/api';
import { khongDau, vn } from '@/lib/dinhdang';
import type { TinMoi as TM } from '@/lib/kieu';

/** Tin về thủ tục, chính sách, gom từ các trang của Chính phủ và Thành phố. */
export default function TinMoi({ phien, baoLoi }: { phien: string; baoLoi: (t: string) => boolean }) {
  const [k, datK] = useState<{ ds: TM[]; luc: string } | null>(null);
  const [tim, datTim] = useState('');
  const [loi, datLoi] = useState('');
  const tai = useCallback(async () => { datLoi(''); try { datK(await layTinMoi(phien)); } catch (e) { const t = thongBaoLoi(e); if (!baoLoi(t)) datLoi(t); } }, [phien, baoLoi]);
  useEffect(() => { void tai(); }, [tai]);
  const tu = khongDau(tim).split(/\s+/).filter(Boolean), ds = (k?.ds || []).filter(x => { const c = khongDau(x.td); return tu.every(y => c.includes(y)); });
  return (
    <div>
      <p className="mo">Gom từ Báo Chính phủ, trang Chính sách của Chính phủ và Cổng thông tin TP.HCM, chỉ lấy tin về thủ tục, giấy tờ, chính sách cho người dân.{k?.luc && ` Cập nhật lúc ${k.luc}.`} Bài báo chỉ tóm tắt, xem văn bản gốc trước khi áp dụng.</p>
      {loi && <p className="loi" role="alert">{loi} <button type="button" className="chuNut" onClick={() => void tai()}>Thử lại</button></p>}
      {!k && !loi && <p className="mo" role="status">Đang tải tin...</p>}
      {k && k.ds.length > 6 && <div className="timNhap"><input type="search" value={tim} onChange={e => datTim(e.target.value)} placeholder="Tìm trong các tin này, ví dụ: khai sinh" aria-label="Tìm tin" /></div>}
      {k && !ds.length && <p className="mo">{k.ds.length ? 'Không có tin nào khớp.' : 'Chưa có tin nào.'}</p>}
      <ul className="dsTin tinMoi">{ds.map(x => <li key={x.link}><a href={x.link} target="_blank" rel="noopener noreferrer">{x.td}</a><span className="mo">{x.nguon}, {vn(x.ngay)}</span></li>)}</ul>
    </div>
  );
}

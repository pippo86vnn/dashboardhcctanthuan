import { useState } from 'react';
import AnhPdf from '@/components/AnhPdf';
import MauVanBan from '@/components/MauVanBan';
import TinMoi from '@/components/TinMoi';

type Muc = 'pdf' | 'vanBan' | 'tin';

/** Tab Tiện ích cho mọi tài khoản. coTinMoi: máy chủ có phần gom tin. */
export default function TienIch({ phien, coTinMoi, hien, baoLoi }: { phien: string; coTinMoi: boolean; hien: boolean; baoLoi: (t: string) => boolean }) {
  const [muc, datMuc] = useState<Muc>('pdf');
  const [daMo, datDaMo] = useState<Partial<Record<Muc, boolean>>>({ pdf: true });
  const MUC: [Muc, string, boolean][] = [['pdf', 'Ảnh sang PDF', true], ['vanBan', 'Mẫu văn bản', true], ['tin', 'Tin mới', coTinMoi]];
  return (
    <section className="the">
      <h2>Tiện ích</h2>
      <div className="locNhap mucCon" role="group" aria-label="Các tiện ích">{MUC.filter(m => m[2]).map(([m, ten]) => <button key={m} type="button" aria-pressed={muc === m} onClick={() => { datMuc(m); datDaMo(c => ({ ...c, [m]: true })); }}>{ten}</button>)}</div>
      <div hidden={muc !== 'pdf'}><AnhPdf hien={hien && muc === 'pdf'} /></div>
      {daMo.vanBan && <div hidden={muc !== 'vanBan'}><MauVanBan /></div>}
      {daMo.tin && <div hidden={muc !== 'tin'}><TinMoi phien={phien} baoLoi={baoLoi} /></div>}
    </section>
  );
}

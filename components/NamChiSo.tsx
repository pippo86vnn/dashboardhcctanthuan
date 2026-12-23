import { useEffect, useState, type CSSProperties } from 'react';
import { phanTram, so } from '@/lib/dinhdang';
import type { ChiSo } from '@/lib/kieu';

export default function NamChiSo({ ds }: { ds: ChiSo[] }) {
  const [hien, datHien] = useState(false); // vẽ từ 0 lên để vòng tròn chạy
  useEffect(() => { const h = requestAnimationFrame(() => datHien(true)); return () => cancelAnimationFrame(h); }, []);
  return (
    <section className="the">
      <h2>Năm chỉ số cải cách hành chính</h2>
      <div id="chiSo">
        {ds.map(x => {
          const chua = x.mucTieu != null && x.tyLe != null && x.tyLe < x.mucTieu;
          return (
            <div key={x.ten} className="cs">
              <div className={'vong' + (chua ? ' chua' : '')} style={{ '--p': hien ? x.tyLe ?? 0 : 0 } as CSSProperties}>
                <b>{phanTram(x.tyLe)}</b>
                {x.mucTieu != null && <u style={{ transform: `rotate(${x.mucTieu * 3.6}deg)` }} />}
              </div>
              <h3>{x.ten}</h3>
              {x.mucTieu == null ? <span className="tt khac">Chưa có mục tiêu</span>
                : x.tyLe == null ? <span className="tt khac">Chưa phát sinh</span>
                : <span className={'tt' + (chua ? ' chua' : '')}>{chua ? '✗ Chưa đạt ' : '✓ Đạt '}{String(x.mucTieu).replace('.', ',')}%</span>}
              <p className="mo">{so(x.tu)}/{so(x.mau)} {x.donVi}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}

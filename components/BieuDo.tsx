import { useEffect, useRef, useState } from 'react';
import { so, vn } from '@/lib/dinhdang';
import type { XuHuong } from '@/lib/kieu';

export default function BieuDo({ x }: { x: XuHuong }) {
  const khung = useRef<HTMLDivElement>(null);
  const [rong, datRong] = useState(0);
  const [chon, datChon] = useState<number | null>(null);
  const d = x.diem, tieuDe = 'Hồ sơ tiếp nhận và giải quyết theo ' + (x.theoThang ? 'tháng' : 'ngày');

  useEffect(() => {
    const k = khung.current; if (!k) return;
    const do_ = () => datRong(k.clientWidth);
    do_(); const q = new ResizeObserver(do_); q.observe(k);
    return () => q.disconnect();
  }, []);
  useEffect(() => { datChon(null); }, [x]);
  useEffect(() => { const k = khung.current; if (k) k.scrollLeft = k.scrollWidth; }, [x, rong]); // cuộn sẵn tới ngày mới nhất

  const hep = rong < 560, L = hep ? 30 : 40, R = hep ? 10 : 0, B = 28, T = 10, H = hep ? 200 : 230;
  const W = Math.max(rong, d.length * (hep ? 13 : 26) + L + R);
  const lonNhat = Math.max(1, ...d.map(p => Math.max(p.nhan, p.xong)));
  const bac = Math.pow(10, Math.floor(Math.log10(lonNhat)));
  const buoc = [1, 2, 5, 10].map(k => (k * bac) / 2).filter(k => k >= 1 && lonNhat / k <= 5)[0] || Math.ceil(lonNhat / 4);
  const dinh = Math.ceil(lonNhat / buoc) * buoc;
  const Y = (n: number) => T + (H - T - B) * (1 - n / dinh);
  const o = (W - L - R) / (d.length || 1), w = Math.min(16, (o - (hep ? 4 : 6)) / 2);
  const cach = Math.ceil(d.length / Math.max(1, Math.floor((W - L - R) / (x.theoThang ? 56 : 48))));
  const p = chon != null ? d[chon] : undefined;

  return (
    <section className="the">
      <h2>{tieuDe}</h2>
      <div className="cg"><span><i style={{ background: 'var(--blue)' }} />Tiếp nhận</span><span><i style={{ background: 'var(--vang)' }} />Đã giải quyết</span></div>
      <div id="bd" className="cuon" ref={khung}>
        {rong > 0 && d.length > 0 && (
          <svg width={W} height={H} role="img" aria-label={tieuDe} style={{ display: 'block' }}>
            {Array.from({ length: Math.round(dinh / buoc) + 1 }, (_, i) => i * buoc).map(n => (
              <g key={n}>
                <line x1={L} x2={W} y1={Y(n)} y2={Y(n)} stroke={n ? '#e4e9ee' : '#8a98a5'} />
                <text x={L - 6} y={Y(n) + 4} textAnchor="end" fontSize={12} fill="#56646f">{so(n)}</text>
              </g>
            ))}
            {d.map((q, i) => {
              const x0 = L + o * i + o / 2;
              return (
                <g key={q.moc}>
                  {chon === i && <rect x={L + o * i} y={T} width={o} height={H - T - B} fill="#eaf0f9" />}
                  <rect x={x0 - w - 1} y={Y(q.nhan)} width={w} height={Y(0) - Y(q.nhan)} rx={2} fill="#14509E" />
                  <rect x={x0 + 1} y={Y(q.xong)} width={w} height={Y(0) - Y(q.xong)} rx={2} fill="#B7860B" />
                  {i % cach === 0 && <text x={x0} y={H - 9} textAnchor="middle" fontSize={12} fill="#56646f">{vn(q.moc).slice(0, x.theoThang ? 7 : 5)}</text>}
                  <rect x={L + o * i} y={T} width={o} height={H - T - B} fill="transparent" onPointerEnter={() => datChon(i)} onClick={() => datChon(i)} />
                </g>
              );
            })}
          </svg>
        )}
      </div>
      <p id="docBD" className="mo" aria-live="polite">
        {!d.length ? 'Chưa có số liệu trong kỳ này.' : p ? `${vn(p.moc)}: tiếp nhận ${so(p.nhan)}, đã giải quyết ${so(p.xong)}.` : 'Chạm hoặc rê vào cột để xem số.'}
      </p>
    </section>
  );
}

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { CA_ANH, gocHopLe, timMep, type Bon } from '@/lib/anh';

const TEN = ['trên trái', 'trên phải', 'dưới phải', 'dưới trái'];
const chan = (n: number) => Math.min(1, Math.max(0, n));

/** Kéo bốn góc cho khớp mép giấy. anh: ảnh thu nhỏ của trang đang chỉnh. */
export default function ChinhGoc({ anh, bon, xong, dong }: { anh: HTMLCanvasElement; bon: Bon; xong: (b: Bon) => void; dong: () => void }) {
  const [b, datB] = useState<Bon>(bon);
  const [keo, datKeo] = useState(-1);
  const [tb, datTb] = useState('');
  const hop = useRef<HTMLDialogElement>(null), khung = useRef<HTMLDivElement>(null), kinh = useRef<HTMLCanvasElement>(null), lech = useRef({ x: 0, y: 0 });
  useEffect(() => { const h = hop.current; h?.showModal(); khung.current?.prepend(anh); return () => { anh.remove(); h?.close(); }; }, [anh]);

  // kính lúp: phóng to chỗ đang kéo, vì ngón tay che mất góc giấy
  useEffect(() => {
    const k = kinh.current?.getContext('2d'); if (!k || keo < 0) return;
    const r = Math.max(anh.width, anh.height) / 14, x = b[keo].x * anh.width, y = b[keo].y * anh.height;
    k.fillStyle = '#1b2733'; k.fillRect(0, 0, 120, 120); k.drawImage(anh, x - r, y - r, r * 2, r * 2, 0, 0, 120, 120);
    k.strokeStyle = '#C8102E'; k.lineWidth = 1.5; k.beginPath(); k.moveTo(60, 42); k.lineTo(60, 78); k.moveTo(42, 60); k.lineTo(78, 60); k.stroke();
  }, [b, keo, anh]);

  const dat = (i: number, x: number, y: number) => datB(c => c.map((p, j) => (j === i ? { x: chan(x), y: chan(y) } : p)) as Bon);
  const vt = (e: PointerEvent) => { const r = khung.current!.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height }; };
  const batDau = (i: number) => (e: PointerEvent<HTMLButtonElement>) => { e.currentTarget.setPointerCapture(e.pointerId); const p = vt(e); lech.current = { x: chan(b[i].x) - p.x, y: chan(b[i].y) - p.y }; datKeo(i); };
  const dangKeo = (i: number) => (e: PointerEvent) => { if (keo !== i) return; const p = vt(e); dat(i, p.x + lech.current.x, p.y + lech.current.y); };
  const phim = (i: number) => (e: KeyboardEvent) => { const d = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, number[]>)[e.key]; if (!d) return; e.preventDefault(); const n = e.shiftKey ? 0.02 : 0.004; dat(i, b[i].x + d[0] * n, b[i].y + d[1] * n); };
  const hopLe = gocHopLe(b);

  return (
    <dialog ref={hop} className="chinhGoc" onCancel={e => { e.preventDefault(); dong(); }} aria-label="Chỉnh bốn góc giấy">
      <p className="mo">Kéo bốn chấm vàng vào bốn góc tờ giấy.</p>
      <div className="khungGoc"><div ref={khung}>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path fillRule="evenodd" d={`M0 0H100V100H0Z M${b.map(p => `${p.x * 100} ${p.y * 100}`).join('L')}Z`} /><polygon className={hopLe ? '' : 'sai'} points={b.map(p => `${p.x * 100},${p.y * 100}`).join(' ')} /></svg>
        {b.map((p, i) => <button key={i} type="button" className="cham" style={{ left: `${chan(p.x) * 100}%`, top: `${chan(p.y) * 100}%` }} aria-label={`Góc ${TEN[i]}. Dùng phím mũi tên để dời.`} onPointerDown={batDau(i)} onPointerMove={dangKeo(i)} onPointerUp={() => datKeo(-1)} onPointerCancel={() => datKeo(-1)} onKeyDown={phim(i)} />)}
        <canvas ref={kinh} width={120} height={120} className="kinhLup" hidden={keo < 0} style={keo >= 0 && b[keo].x < 0.5 ? { right: 8 } : { left: 8 }} aria-hidden="true" />
      </div></div>
      {(tb || !hopLe) && <p className="loi" role="status">{hopLe ? tb : 'Bốn góc đang bắt chéo nhau. Kéo lại cho đúng thứ tự.'}</p>}
      <div className="nut">
        <button type="button" className="chinh" disabled={!hopLe} onClick={() => xong(b)}>Xong</button>
        <button type="button" onClick={() => { const m = timMep(anh); datTb(m ? '' : 'Chưa tìm được mép giấy. Kéo bốn góc bằng tay.'); if (m) datB(m); }}>Tự tìm lại</button>
        <button type="button" onClick={() => { datB(CA_ANH); datTb(''); }}>Lấy cả ảnh</button>
        <button type="button" onClick={dong}>Hủy</button>
      </div>
    </dialog>
  );
}

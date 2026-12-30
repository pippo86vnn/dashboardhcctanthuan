import { memo, useCallback, useEffect, useRef, useState, type DragEvent } from 'react';
import ChinhGoc from '@/components/ChinhGoc';
import { CA_ANH, docAnh, goiBit, sangJpeg, tiLe, timMep, xoayBon, xuLyAnh, type Bon, type LocAnh } from '@/lib/anh';
import { nen, nenDuoc, taoPdf, type AnhPdf as Hinh, type TrangPdf } from '@/lib/pdf';
import { dungLuong, taiVe, tenTep } from '@/lib/tep';

interface Trang { id: number; tep: Blob; ten: string; /** ảnh thu nhỏ, đủ để xem và tìm mép */ nho: HTMLCanvasElement; bon: Bon; thay: boolean; xoay: number }
type Kho = 'a4' | 'hai' | 'anh';
const TOI_DA = 40, CM = 72 / 2.54, NGHI = () => new Promise(ok => setTimeout(ok, 0));
const LOC: [LocAnh, string][] = [['ro', 'Làm rõ chữ'], ['den', 'Trắng đen'], ['mau', 'Giữ màu gốc']];
/** Số điểm ảnh trên một inch và chất lượng nén. */
const NET = { nhe: [130, 0.6], vua: [180, 0.72], net: [260, 0.82] } as const;
const GOI_Y: Record<LocAnh, string> = { ro: 'Nền trắng, chữ đậm, giữ màu con dấu và chữ ký.', den: 'Nhẹ nhất, hợp với văn bản chỉ có chữ.', mau: 'Chỉ cắt và nắn thẳng, hợp với ảnh, thẻ.' };
/** Tỉ lệ rộng : cao của trang sau khi xoay. Dùng cả ảnh thì lấy đúng tỉ lệ ảnh. */
const tiLeTrang = (t: Trang) => { const r = t.nho.width / t.nho.height; return t.bon === CA_ANH ? (t.xoay % 2 ? 1 / r : r) : tiLe(xoayBon(t.bon, t.xoay), t.nho.width, t.nho.height); };
let soTrang = 0;

/** Ảnh xem trước của một trang, đã nắn và lọc. */
const XemTrang = memo(function XemTrang({ t, loc }: { t: Trang; loc: LocAnh }) {
  const o = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = o.current; if (!c) return;
    const r = tiLeTrang(t), H = r < 1 ? 460 : Math.round(460 / r), W = Math.round(H * r);
    c.width = W; c.height = H; c.getContext('2d')?.putImageData(xuLyAnh(t.nho, t.bon, t.xoay, loc, W, H), 0, 0);
  }, [t, loc]);
  return <canvas ref={o} />;
});

/** Chuyển ảnh chụp giấy tờ thành một file PDF, làm hết trên máy người dùng. */
export default function AnhPdf({ hien }: { hien: boolean }) {
  const [ds, datDs] = useState<Trang[]>([]);
  const [loc, datLoc] = useState<LocAnh>('ro');
  const [kho, datKho] = useState<Kho>('a4');
  const [net, datNet] = useState<keyof typeof NET>('vua');
  const [ten, datTen] = useState('');
  const [chinh, datChinh] = useState(0);
  const [dang, datDang] = useState('');
  const [loi, datLoi] = useState('');
  const [ra, datRa] = useState<File | null>(null);
  const [tha, datTha] = useState(false);
  const soAnh = useRef(0); soAnh.current = ds.length;
  useEffect(() => { datRa(null); }, [ds, loc, kho, net, ten]); // đổi gì thì file vừa tạo không còn đúng

  const them = useCallback(async (tep: File[]) => {
    const anh = tep.filter(t => /^image\//.test(t.type) || /\.(jpe?g|png|webp|heic|heif|bmp)$/i.test(t.name)), hong: string[] = [];
    if (!anh.length) return datLoi('Chọn file ảnh JPG hoặc PNG.');
    datLoi('');
    for (let i = 0, n = soAnh.current; i < anh.length; i++) {
      if (n >= TOI_DA) { hong.push(`Mỗi file PDF tối đa ${TOI_DA} ảnh, các ảnh sau đã bỏ qua.`); break; }
      datDang(`Đang mở ảnh ${i + 1}/${anh.length}...`); await NGHI();
      try {
        const nho = await docAnh(anh[i], 1100), m = timMep(nho);
        datDs(c => [...c, { id: ++soTrang, tep: anh[i], ten: anh[i].name, nho, bon: m || CA_ANH, thay: !!m, xoay: 0 }]); n++;
      } catch { hong.push(/hei[cf]$/i.test(anh[i].name) ? `${anh[i].name}: trình duyệt này không mở được ảnh HEIC của iPhone. Mở trang web này trên chính iPhone đó rồi chọn ảnh, hoặc lưu ảnh thành JPG.` : `${anh[i].name}: không mở được, dùng ảnh JPG hoặc PNG.`); }
    }
    datDang(''); datLoi(hong.join(' '));
  }, []);
  useEffect(() => {
    if (!hien) return;
    const dan = (e: ClipboardEvent) => { const t = Array.from(e.clipboardData?.files || []).filter(x => /^image\//.test(x.type)); if (t.length) { e.preventDefault(); void them(t); } };
    window.addEventListener('paste', dan); return () => window.removeEventListener('paste', dan);
  }, [hien, them]);

  const sua = (id: number, x: Partial<Trang>) => datDs(c => c.map(t => (t.id === id ? { ...t, ...x } : t)));
  const doi = (i: number, j: number) => datDs(c => { const m = [...c]; [m[i], m[j]] = [m[j], m[i]]; return m; });

  /** Một ảnh ở cỡ in thật: rong, cao tính bằng pt. */
  async function veHinh(t: Trang, rong: number, cao: number): Promise<Omit<Hinh, 'x' | 'y'>> {
    const [dpi, chat] = NET[net], b = t.bon, W0 = t.nho.width, H0 = t.nho.height, L = Math.max(W0, H0);
    const d = (i: number, j: number) => Math.hypot((b[i].x - b[j].x) * W0, (b[i].y - b[j].y) * H0) / L, canhGiay = Math.max(d(0, 1), d(3, 2), d(0, 3), d(1, 2)); // cạnh dài tờ giấy chiếm bao nhiêu phần ảnh
    const can = (Math.max(rong, cao) / 72) * dpi, c = await docAnh(t.tep, Math.min(4000, Math.max(900, (can * 1.15) / canhGiay)));
    const dai = Math.min(can, Math.max(800, Math.max(c.width, c.height) * canhGiay)), W = Math.round(rong >= cao ? dai : (dai * rong) / cao), H = Math.round(rong >= cao ? (dai * cao) / rong : dai);
    const a = xuLyAnh(c, b, t.xoay, loc, W, H), bit = loc === 'den' && nenDuoc(); c.width = c.height = 0;
    return { du: bit ? await nen(goiBit(a)) : await sangJpeg(a, chat), rong: W, cao: H, bit, w: rong, h: cao };
  }
  async function tao() {
    datLoi(''); datRa(null);
    try {
      const trang: TrangPdf[] = [], vua = (r: number, w: number, h: number) => (r > w / h ? [w, w / r] : [h * r, h]), A = [21 * CM, 29.7 * CM];
      for (let i = 0; i < ds.length; i++) {
        datDang(`Đang làm trang ${i + 1}/${ds.length}...`); await NGHI();
        const r = tiLeTrang(ds[i]);
        if (kho === 'hai') {
          if (i % 2 === 0) trang.push({ w: A[0], h: A[1], anh: [] });
          const [w, h] = vua(r, (r > 1.2 ? 13 : 17) * CM, 12.2 * CM), giua = A[1] * (i % 2 ? 0.27 : 0.73);
          trang[trang.length - 1].anh.push({ ...(await veHinh(ds[i], w, h)), x: (A[0] - w) / 2, y: giua - h / 2 });
        } else if (kho === 'a4') {
          const [W, H] = r > 1 ? [A[1], A[0]] : A, khop = Math.abs(r / (W / H) - 1) < 0.025, [w, h] = khop ? [W, H] : vua(r, W - 2 * CM, H - 2 * CM);
          trang.push({ w: W, h: H, anh: [{ ...(await veHinh(ds[i], w, h)), x: (W - w) / 2, y: (H - h) / 2 }] });
        } else {
          const [w, h] = vua(r, r > 1 ? A[1] : A[0], r > 1 ? A[0] : A[1]);
          trang.push({ w, h, anh: [{ ...(await veHinh(ds[i], w, h)), x: 0, y: 0 }] });
        }
      }
      const t = tenTep(ten).replace(/\.pdf$/i, '') || `Ảnh chụp ${new Date().toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' }).replace(/\//g, '-')}`, f = new File([taoPdf(trang, t)], t + '.pdf', { type: 'application/pdf' });
      datRa(f); taiVe(f, f.name);
    } catch (e) { datLoi(e instanceof Error && e.message ? e.message : 'Không tạo được PDF. Bớt ảnh hoặc chọn độ nét thấp hơn.'); }
    datDang('');
  }
  const chiaDuoc = !!ra && typeof navigator.canShare === 'function' && navigator.canShare({ files: [ra] });
  const thaVao = { onDragOver: (e: DragEvent) => { if (e.dataTransfer.types.includes('Files')) { e.preventDefault(); datTha(true); } }, onDragLeave: (e: DragEvent) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) datTha(false); }, onDrop: (e: DragEvent) => { e.preventDefault(); datTha(false); void them(Array.from(e.dataTransfer.files)); } };
  const dangChinh = ds.find(t => t.id === chinh);

  return (
    <div className={'anhPdf' + (tha ? ' tha' : '')} {...thaVao}>
      <p className="mo">Tự cắt viền, nắn thẳng, làm rõ chữ rồi gộp thành một file. Ảnh được xử lý ngay trên máy này, không gửi lên mạng.</p>
      <div className="nut">
        <label className={'chonTep' + (ds.length ? ' phu' : '')}>{ds.length ? 'Thêm ảnh' : 'Chọn ảnh hoặc chụp'}<input type="file" accept="image/*" multiple disabled={!!dang} onChange={e => { void them(Array.from(e.target.files || [])); e.target.value = ''; }} /></label>
        {ds.length > 0 && <button type="button" disabled={!!dang} onClick={() => { if (window.confirm('Bỏ hết ảnh đã chọn?')) { datDs([]); datLoi(''); } }}>Bỏ hết</button>}
      </div>
      {!ds.length && <p className="mo chiMay">Trên máy tính, kéo ảnh thả vào đây hoặc dán bằng Ctrl+V cũng được.</p>}
      {ds.length > 0 && <>
        <ol className="dsTrang">
          {ds.map((t, i) => (
            <li key={t.id}>
              <button type="button" className="xemTrang" onClick={() => datChinh(t.id)} aria-label={`Trang ${i + 1}, bấm để chỉnh góc`}><XemTrang t={t} loc={loc} /></button>
              <div className="tenTrang"><b>{i + 1}</b><span className={t.thay ? 'mo' : 'canGoc'}>{t.thay ? 'Đã cắt viền' : 'Dùng cả ảnh'}</span></div>
              <div className="nut">
                <button type="button" onClick={() => datChinh(t.id)}>Chỉnh góc</button>
                <button type="button" title="Xoay phải" aria-label={`Xoay trang ${i + 1}`} onClick={() => sua(t.id, { xoay: (t.xoay + 1) % 4 })}>⟳</button>
                <button type="button" title="Đưa lên trước" aria-label={`Đưa trang ${i + 1} lên trước`} disabled={!i} onClick={() => doi(i, i - 1)}>◀</button>
                <button type="button" title="Đưa ra sau" aria-label={`Đưa trang ${i + 1} ra sau`} disabled={i === ds.length - 1} onClick={() => doi(i, i + 1)}>▶</button>
                <button type="button" title="Bỏ ảnh này" aria-label={`Bỏ trang ${i + 1}`} onClick={() => datDs(c => c.filter(x => x.id !== t.id))}>✕</button>
              </div>
            </li>
          ))}
        </ol>
        <div className="locNhap ba" role="group" aria-label="Kiểu ảnh">{LOC.map(([k, t]) => <button key={k} type="button" aria-pressed={loc === k} onClick={() => datLoc(k)}>{t}</button>)}</div>
        <p className="mo goiYLoc">{GOI_Y[loc]}</p>
        <div className="oNhap">
          <div className="truong"><label><span>Khổ giấy</span><select value={kho} onChange={e => { const k = e.target.value as Kho; datKho(k); if (k === 'hai' && loc === 'ro') datLoc('mau'); }}><option value="a4">A4</option><option value="hai">A4, hai ảnh một trang (hai mặt thẻ)</option><option value="anh">Vừa khít ảnh</option></select></label></div>
          <div className="truong"><label><span>Độ nét</span><select value={net} onChange={e => datNet(e.target.value as keyof typeof NET)}><option value="nhe">Nhẹ, dễ gửi</option><option value="vua">Vừa</option><option value="net">Nét, để in</option></select></label></div>
          <div className="truong caHang"><label><span>Tên file</span><input value={ten} maxLength={100} autoComplete="off" placeholder="Ví dụ: Quyết định 125" onChange={e => datTen(e.target.value)} /></label></div>
        </div>
        <div className="nut"><button type="button" className="chinh" disabled={!!dang} onClick={() => void tao()}>{dang || `Tạo PDF, ${kho === 'hai' ? Math.ceil(ds.length / 2) : ds.length} trang`}</button></div>
      </>}
      {!ds.length && dang && <p className="mo" role="status">{dang}</p>}
      {loi && <p className="loi" role="alert">{loi}</p>}
      {ra && <div className="tomZalo" role="status"><span>✓ Đã tải về: <b>{ra.name}</b>, {dungLuong(ra.size)}</span><span className="nut"><button type="button" onClick={() => taiVe(ra, ra.name)}>Tải lại</button>{chiaDuoc && <button type="button" onClick={() => { navigator.share({ files: [ra] }).catch(() => {}); }}>Gửi qua Zalo, email</button>}</span></div>}
      {dangChinh && <ChinhGoc key={chinh} anh={dangChinh.nho} bon={dangChinh.bon} xong={b => { sua(chinh, { bon: b, thay: b !== CA_ANH }); datChinh(0); }} dong={() => datChinh(0)} />}
    </div>
  );
}

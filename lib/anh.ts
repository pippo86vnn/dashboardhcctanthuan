/** Xử lý ảnh chụp giấy tờ ngay trên trình duyệt: tìm mép giấy, nắn thẳng, làm rõ chữ. Ảnh không gửi đi đâu. */
export interface Diem { x: number; y: number }
/** Bốn góc tờ giấy theo thứ tự trên trái, trên phải, dưới phải, dưới trái; tọa độ từ 0 đến 1 so với ảnh, góc bị chụp thiếu thì nằm ngoài khoảng này một chút. */
export type Bon = [Diem, Diem, Diem, Diem];
export type LocAnh = 'mau' | 'ro' | 'den';
export const CA_ANH: Bon = [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: 1 }, { x: 0, y: 1 }];

function tam(rong: number, cao: number) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(rong)); c.height = Math.max(1, Math.round(cao)); return c; }
function but(c: HTMLCanvasElement) { const b = c.getContext('2d', { willReadFrequently: true }); if (!b) throw new Error('Máy không đủ bộ nhớ. Bớt ảnh rồi thử lại.'); return b; }

/** Mở ảnh, xoay đúng chiều máy đã chụp, thu nhỏ cho cạnh dài không quá canh. */
export async function docAnh(t: Blob, canh: number): Promise<HTMLCanvasElement> {
  const url = URL.createObjectURL(t), a = new Image();
  try {
    await new Promise((ok, hong) => { a.onload = ok; a.onerror = hong; a.src = url; });
    const w = a.naturalWidth, h = a.naturalHeight, tl = Math.min(1, canh / Math.max(w, h)), c = tam(w * tl, h * tl), b = but(c);
    if (!w || !h) throw new Error();
    b.imageSmoothingQuality = 'high'; b.fillStyle = '#fff'; b.fillRect(0, 0, c.width, c.height); b.drawImage(a, 0, 0, c.width, c.height);
    return c;
  } catch { throw new Error('Không mở được ảnh này. Dùng ảnh JPG hoặc PNG.'); } finally { URL.revokeObjectURL(url); }
}

const dienTich = (p: Diem[]) => Math.abs(p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a.x * b.y - b.x * a.y; }, 0)) / 2;
const re = (o: Diem, a: Diem, b: Diem) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
const dai = (a: Diem, b: Diem) => Math.hypot(a.x - b.x, a.y - b.y);
/** Bốn góc phải tạo thành hình lồi, không bắt chéo. */
export const gocHopLe = (b: Bon) => b.every((p, i) => re(p, b[(i + 1) % 4], b[(i + 2) % 4]) > 1e-4);

/** Giá trị lớn nhất (hoặc nhỏ nhất) quanh mỗi điểm, làm theo hàng rồi theo cột. */
function noi(v: Uint8Array, w: number, h: number, r: number, f: (a: number, b: number) => number) {
  const t = new Uint8Array(v.length), o = new Uint8Array(v.length);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let m = v[y * w + x]; for (let k = Math.max(0, x - r); k <= Math.min(w - 1, x + r); k++) m = f(m, v[y * w + k]); t[y * w + x] = m; }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let m = t[y * w + x]; for (let k = Math.max(0, y - r); k <= Math.min(h - 1, y + r); k++) m = f(m, t[k * w + x]); o[y * w + x] = m; }
  return o;
}
/** Ngưỡng tách hai nhóm sáng, tối (Otsu), chỉ tính các mức từ tu trở lên. */
function nguong(v: Uint8Array, tu: number) {
  const d = new Float64Array(256); let n = 0, tong = 0;
  for (const x of v) if (x >= tu) { d[x]++; n++; tong += x; }
  let a = 0, sa = 0, nhat = -1, ra = tu;
  for (let i = tu; i < 255; i++) { a += d[i]; sa += i * d[i]; const b = n - a; if (!a || !b) continue; const l = sa / a - (tong - sa) / b, k = a * b * l * l; if (k > nhat) { nhat = k; ra = i; } }
  return ra + 1;
}
/** Vùng sáng liền nhau lớn nhất: đường bao lồi và số điểm. */
function vungLon(v: Uint8Array, w: number, h: number, ng: number) {
  const da = new Uint8Array(w * h), hang = new Int32Array(w * h); let nhat: { n: number; bao: Diem[] } | null = null;
  for (let s = 0; s < v.length; s++) {
    if (da[s] || v[s] < ng) continue;
    const trai = new Int32Array(h).fill(w), phai = new Int32Array(h).fill(-1); let a = 0, b = 0;
    hang[b++] = s; da[s] = 1;
    while (a < b) {
      const i = hang[a++], x = i % w, y = (i - x) / w;
      if (x < trai[y]) trai[y] = x; if (x > phai[y]) phai[y] = x;
      if (x > 0 && !da[i - 1] && v[i - 1] >= ng) { da[i - 1] = 1; hang[b++] = i - 1; }
      if (x < w - 1 && !da[i + 1] && v[i + 1] >= ng) { da[i + 1] = 1; hang[b++] = i + 1; }
      if (y > 0 && !da[i - w] && v[i - w] >= ng) { da[i - w] = 1; hang[b++] = i - w; }
      if (y < h - 1 && !da[i + w] && v[i + w] >= ng) { da[i + w] = 1; hang[b++] = i + w; }
    }
    if (nhat && b <= nhat.n) continue;
    const p: Diem[] = [];
    for (let y = 0; y < h; y++) if (phai[y] >= 0) p.push({ x: trai[y], y }, { x: trai[y], y: y + 1 }, { x: phai[y] + 1, y }, { x: phai[y] + 1, y: y + 1 });
    p.sort((m, n) => m.x - n.x || m.y - n.y);
    const nua = (q: Diem[]) => { const k: Diem[] = []; for (const z of q) { while (k.length > 1 && re(k[k.length - 2], k[k.length - 1], z) <= 0) k.pop(); k.push(z); } k.pop(); return k; };
    nhat = { n: b, bao: [...nua(p), ...nua(p.reverse())] };
  }
  return nhat;
}
/** Tứ giác lớn nhất nằm trong đường bao: với mỗi đường chéo, lấy điểm xa nhất ở hai bên. */
function tuGiac(p: Diem[]): Diem[] | null {
  let nhat = 0, ra: Diem[] | null = null;
  for (let i = 0; i < p.length; i++) for (let j = i + 1; j < p.length; j++) {
    let a = 0, b = 0, ka = -1, kb = -1;
    for (let k = 0; k < p.length; k++) { const s = re(p[i], p[j], p[k]); if (s > a) { a = s; ka = k; } else if (-s > b) { b = -s; kb = k; } }
    if (ka >= 0 && kb >= 0 && a + b > nhat) { nhat = a + b; ra = [p[i], p[kb], p[j], p[ka]]; }
  }
  return ra;
}
/** Đường thẳng a.x + b.y = c, với (a, b) dài 1. */
interface Duong { a: number; b: number; c: number }
const giao = (p: Duong, q: Duong): Diem => { const m = p.a * q.b - q.a * p.b; return { x: (p.c * q.b - q.c * p.b) / m, y: (p.a * q.c - q.a * p.c) / m }; };
const quaHai = (p: Diem, q: Diem): Duong => { const l = dai(p, q) || 1, a = (q.y - p.y) / l, b = (p.x - q.x) / l; return { a, b, c: a * p.x + b * p.y }; };

/** Các đường thẳng dài trong ảnh (phép biến đổi Hough), tính trên ảnh đã xóa nét chữ. doan: đoạn dài nhất trên một đường mà hai bên khác màu theo cùng một chiều, để bỏ các đường kẻ ô, vân gỗ. */
function timDuong(mau: Uint8Array[], w: number, h: number, doan: (p: Duong) => number): Duong[] {
  const D = Math.ceil(Math.hypot(w, h)), R = 2 * D + 1, phieu = new Float32Array(360 * R), g = new Float32Array(w * h), gx = new Float32Array(w * h), gy = new Float32Array(w * h);
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const i = y * w + x;
    for (const v of mau) {
      const a = v[i - w - 1], b = v[i - w], c = v[i - w + 1], d = v[i - 1], e = v[i + 1], f = v[i + w - 1], p = v[i + w], q = v[i + w + 1], sx = (c + 2 * e + q - a - 2 * d - f) / 4, sy = (f + 2 * p + q - a - 2 * b - c) / 4, m = Math.hypot(sx, sy);
      if (m > g[i]) { g[i] = m; gx[i] = sx; gy[i] = sy; }
    }
  }
  const cos = Array.from({ length: 360 }, (_, k) => Math.cos((k * Math.PI) / 180)), sin = Array.from({ length: 360 }, (_, k) => Math.sin((k * Math.PI) / 180));
  for (let y = 2; y < h - 2; y++) for (let x = 2; x < w - 2; x++) {
    const i = y * w + x, m = g[i]; if (m < 8) continue;
    const dx = Math.round(gx[i] / m), dy = Math.round(gy[i] / m); if (g[i + dx + dy * w] > m || g[i - dx - dy * w] > m) continue; // chỉ lấy điểm dốc nhất
    const k0 = Math.round((Math.atan2(gy[i], gx[i]) * 180) / Math.PI) + 360;
    for (let k = -3; k <= 3; k++) { const t = (k0 + k) % 360, r = Math.round(x * cos[t] + y * sin[t]) + D; phieu[t * R + r] += Math.min(m, 40) * (1 - Math.abs(k) * 0.2); }
  }
  // lấy các đỉnh theo số phiếu giảm dần, bỏ đỉnh nằm sát một đỉnh đã lấy
  const nguongPhieu = Math.min(w, h) * 1.1, dinh: number[] = [], lay: { t: number; r: number; p: Duong; dai: number }[] = [];
  for (let i = R; i < phieu.length - R; i++) if (phieu[i] > nguongPhieu && phieu[i] >= phieu[i - 1] && phieu[i] >= phieu[i + 1] && phieu[i] >= phieu[i - R] && phieu[i] >= phieu[i + R]) dinh.push(i);
  dinh.sort((x, y) => phieu[y] - phieu[x]);
  for (const i of dinh) {
    if (lay.length >= 200) break;
    const t = Math.floor(i / R), r = i % R; if (lay.some(z => { const k = Math.abs(z.t - t); return Math.min(k, 360 - k) <= 5 && Math.abs(z.r - r) <= 4; })) continue;
    const p = { a: cos[t], b: sin[t], c: r - D }; lay.push({ t, r, p, dai: doan(p) });
  }
  const dem = [0, 0], toiThieu = 0.18 * Math.min(w, h);
  return lay.filter(z => z.dai >= toiThieu).sort((x, y) => y.dai - x.dai).filter(z => dem[Math.abs(z.p.a) > Math.abs(z.p.b) ? 0 : 1]++ < 12).map(z => z.p);
}
/** Tìm bốn góc tờ giấy. Chỉ nhận khi màu hai bên mép khác nhau thật sự; không chắc thì trả null để dùng cả ảnh. */
export function timMep(c: HTMLCanvasElement): Bon | null {
  const tl = Math.min(1, 320 / Math.max(c.width, c.height)), n = tam(c.width * tl, c.height * tl), w = n.width, h = n.height, b = but(n);
  b.imageSmoothingQuality = 'high'; b.drawImage(c, 0, 0, w, h);
  const d = b.getImageData(0, 0, w, h).data, mau = [0, 1, 2].map(k => { const v = new Uint8Array(w * h); for (let i = 0; i < v.length; i++) v[i] = d[i * 4 + k]; return noi(noi(v, w, h, 3, Math.max), w, h, 3, Math.min); }); // giãn rồi co để xóa nét chữ

  /** So màu hai bên một điểm theo hướng (nx, ny): 1 là phía trước sáng hơn hẳn, -1 là tối hơn hẳn, 0 là như nhau, 9 là ra ngoài ảnh. */
  const lay = (v: Uint8Array, x: number, y: number) => v[Math.round(y) * w + Math.round(x)], N = 40;
  function haiBen(x: number, y: number, nx: number, ny: number): number {
    const ax = x - nx * 4, ay = y - ny * 4, bx = x + nx * 4, by = y + ny * 4; if (Math.min(ax, bx) < 0 || Math.min(ay, by) < 0 || Math.max(ax, bx) > w - 1 || Math.max(ay, by) > h - 1) return 9;
    let lon = 0, tong = 0; for (const v of mau) { const e = (lay(v, bx, by) + lay(v, x + nx * 2.5, y + ny * 2.5) - lay(v, ax, ay) - lay(v, x - nx * 2.5, y - ny * 2.5)) / 2; tong += e; if (Math.abs(e) > lon) lon = Math.abs(e); }
    return lon < 11 ? 0 : tong > 0 ? 1 : -1;
  }
  /** Độ dài đoạn liền dài nhất trên đường p mà hai bên khác màu theo cùng một chiều. */
  function doan(p: Duong): number {
    let dau = 0, chay = 0, ho = 0, nhat = 0; const D = Math.hypot(w, h);
    for (let t = -D; t <= D; t += 3) {
      const k = haiBen(p.a * p.c - p.b * t, p.b * p.c + p.a * t, p.a, p.b); if (k === 9) continue;
      if (!k) { if (++ho > 4) { chay = 0; dau = 0; } } else if (k === dau) { chay += 1 + ho; ho = 0; } else { dau = k; chay = 1; ho = 0; }
      if (chay > nhat) nhat = chay;
    }
    return nhat * 3;
  }
  /** Điểm một cạnh từ 0 đến 1: phần cạnh có hai bên khác màu, trừ điểm khi lúc sáng lúc tối như khăn kẻ ô. Trả -1 nếu cạnh nằm trên mép ảnh. */
  function diemCanh(p: Diem, q: Diem): number {
    const l = dai(p, q) || 1, nx = -(q.y - p.y) / l, ny = (q.x - p.x) / l; let so = 0, khac = 0, doi = 0, dau = 0;
    for (let i = 0; i < N; i++) { const t = 0.03 + (0.94 * i) / (N - 1), k = haiBen(p.x + (q.x - p.x) * t, p.y + (q.y - p.y) * t, nx, ny); if (k === 9) continue; so++; if (k) { khac++; if (dau && k !== dau) doi++; dau = k; } }
    return so < N * 0.4 ? -1 : (khac / so) * Math.max(0, 1 - 0.15 * Math.max(0, doi - 2));
  }
  const MEP_ANH = 0.45;
  function cham(q: Diem[], m: number[]): number {
    const canh = q.map((p, i) => dai(p, q[(i + 1) % 4])), dt = dienTich(q) / (w * h); if (dt < 0.08 || Math.min(...canh) < 0.12 * Math.max(w, h)) return 0;
    for (let i = 0; i < 4; i++) { const p = q[(i + 3) % 4], o = q[i], k = q[(i + 1) % 4], cg = ((p.x - o.x) * (k.x - o.x) + (p.y - o.y) * (k.y - o.y)) / (canh[(i + 3) % 4] * canh[i]); if (Math.abs(cg) > 0.5 || re(p, o, k) <= 0) return 0; }
    let s = 0, bien = 0; for (let i = 0; i < 4; i++) { if (m[i] < 0) { bien++; s += MEP_ANH * canh[i]; } else if (m[i] < 0.45) return 0; else s += m[i] * canh[i]; }
    return bien > 2 ? 0 : (s / canh.reduce((x, y) => x + y, 0)) * Math.min(1, dt) ** 0.3;
  }
  let nhat = 0.47, ra: Diem[] | null = null;
  const thu = (q: Diem[], m: number[]) => { const s = cham(q, m); if (s > nhat) { nhat = s; ra = q; } };
  // cách 1: ghép hai đường đứng với hai đường ngang, tính cả bốn mép ảnh vì có khi tờ giấy ra ngoài khung
  const ds = timDuong(mau, w, h, doan), sap = (v: Duong[], o: (p: Duong) => number) => v.map(p => ({ p, o: o(p) })).sort((x, y) => x.o - y.o);
  const V = sap([...ds.filter(p => Math.abs(p.a) > Math.abs(p.b)), { a: 1, b: 0, c: 0 }, { a: 1, b: 0, c: w }], p => (p.c - p.b * h / 2) / p.a), H = sap([...ds.filter(p => Math.abs(p.a) <= Math.abs(p.b)), { a: 0, b: 1, c: 0 }, { a: 0, b: 1, c: h }], p => (p.c - p.a * w / 2) / p.b);
  const X = 0.12 * w, Y = 0.12 * h, g = V.map(i => H.map(k => { const p = giao(i.p, k.p); return p.x > -X && p.x < w + X && p.y > -Y && p.y < h + Y ? p : null; }));
  const nho = new Map<number, number>(), lam = (k: number, p: Diem, q: Diem) => { let m = nho.get(k); if (m === undefined) nho.set(k, (m = diemCanh(p, q))); return m; };
  for (let i = 0; i < V.length; i++) for (let j = i + 1; j < V.length; j++) {
    if (V[j].o - V[i].o < 0.15 * w) continue;
    for (let k = 0; k < H.length; k++) {
      const a = g[i][k], e = g[j][k]; if (!a || !e) continue;
      for (let l = k + 1; l < H.length; l++) {
        const f = g[j][l], z = g[i][l]; if (!f || !z || H[l].o - H[k].o < 0.15 * h) continue;
        thu([a, e, f, z], [lam(1e6 + k * 1e4 + i * 100 + j, a, e), lam(j * 1e4 + k * 100 + l, f, e), lam(1e6 + l * 1e4 + i * 100 + j, z, f), lam(i * 1e4 + k * 100 + l, z, a)]);
      }
    }
  }
  // cách 2: vùng sáng liền nhau, dùng khi giấy cong hoặc đặt chéo nhiều
  const v = new Uint8Array(w * h); for (let i = 0; i < v.length; i++) v[i] = Math.min(mau[0][i], mau[1][i], mau[2][i]);
  const n1 = nguong(v, 0);
  for (const ng of [n1, nguong(v, n1)]) {
    const vung = vungLon(v, w, h, ng), q = vung && vung.bao.length > 3 && vung.bao.length < 400 ? tuGiac(vung.bao) : null; if (!vung || !q) continue;
    const bao = dienTich(vung.bao); if (dienTich(q) / bao > 0.88 && vung.n / bao > 0.75) { const x = xepGoc(q); thu(x, x.map((p, i) => diemCanh(p, x[(i + 1) % 4]))); }
  }
  if (!ra) return null;
  const goc = chinhMep(c, (ra as Diem[]).map(p => ({ x: p.x / w, y: p.y / h })) as Bon);
  return gocHopLe(goc) && dienTich(goc) < 0.985 ? goc : null;
}
/** Xếp bốn điểm theo chiều kim đồng hồ, bắt đầu từ góc trên trái. */
function xepGoc(p: Diem[]): Diem[] {
  const t = { x: p.reduce((s, q) => s + q.x, 0) / 4, y: p.reduce((s, q) => s + q.y, 0) / 4 }, q = [...p].sort((m, k) => Math.atan2(m.y - t.y, m.x - t.x) - Math.atan2(k.y - t.y, k.x - t.x)), dau = q.reduce((m, z, i) => (z.x + z.y < q[m].x + q[m].y ? i : m), 0);
  return [0, 1, 2, 3].map(i => q[(dau + i) % 4]);
}
/** Dò lại từng cạnh trên ảnh lớn hơn cho khớp sát mép giấy, rồi thụt vào một chút cho khỏi dính mặt bàn. */
function chinhMep(c: HTMLCanvasElement, b: Bon): Bon {
  const w = c.width, h = c.height, d = but(c).getImageData(0, 0, w, h).data, p = b.map(q => ({ x: q.x * w, y: q.y * h })), R = Math.max(5, Math.round(Math.max(w, h) / 85));
  const doc = (x: number, y: number, k: number) => d[(Math.min(h - 1, Math.max(0, Math.round(y))) * w + Math.min(w - 1, Math.max(0, Math.round(x)))) * 4 + k];
  const canh = p.map((m, i) => {
    const q = p[(i + 1) % 4], l = dai(m, q), nx = -(q.y - m.y) / l, ny = (q.x - m.x) / l, goc = quaHai(m, q), sat = (z: Diem) => z.x < 3 || z.y < 3 || z.x > w - 3 || z.y > h - 3;
    if (sat(m) && sat(q) && (Math.abs(m.x - q.x) < 4 || Math.abs(m.y - q.y) < 4)) return goc; // cạnh nằm trên mép ảnh thì giữ
    const diem: [number, number, number][] = [];
    for (let j = 0; j < 60; j++) {
      const t = 0.04 + (0.92 * j) / 59, x = m.x + (q.x - m.x) * t, y = m.y + (q.y - m.y) * t; let nhat = 9, vt = NaN;
      for (let s = -R; s <= R; s++) { let e = 0; for (let k = 0; k < 3; k++) e = Math.max(e, Math.abs(doc(x + nx * (s + 1.5), y + ny * (s + 1.5), k) + doc(x + nx * (s + 3), y + ny * (s + 3), k) - doc(x + nx * (s - 1.5), y + ny * (s - 1.5), k) - doc(x + nx * (s - 3), y + ny * (s - 3), k)) / 2); if (e > nhat) { nhat = e; vt = s; } }
      if (!Number.isNaN(vt)) diem.push([t, vt, nhat]);
    }
    if (diem.length < 20) return goc;
    // khớp đường thẳng qua các điểm vừa dò, bỏ dần điểm lạc
    let A = 0, B = [...diem].sort((x, y) => x[1] - y[1])[diem.length >> 1][1], sai = R * 0.5;
    for (let lan = 0; lan < 4; lan++) {
      const g = diem.filter(z => Math.abs(z[1] - A * z[0] - B) <= sai); if (g.length < 12) return goc;
      const st = g.reduce((s, z) => s + z[0], 0) / g.length, ss = g.reduce((s, z) => s + z[1], 0) / g.length, m2 = g.reduce((s, z) => s + (z[0] - st) ** 2, 0); if (m2 < 0.2) return goc;
      A = g.reduce((s, z) => s + (z[0] - st) * (z[1] - ss), 0) / m2; B = ss - A * st; sai = Math.max(1.6, sai * 0.6);
    }
    const o = (t: number) => ({ x: m.x + (q.x - m.x) * t + nx * (A * t + B), y: m.y + (q.y - m.y) * t + ny * (A * t + B) });
    return quaHai(o(0), o(1));
  });
  const moi = p.map((m, i) => { const g = giao(canh[(i + 3) % 4], canh[i]); return Number.isFinite(g.x) && dai(g, m) < R * 2.5 ? g : m; }), t = { x: moi.reduce((s, z) => s + z.x, 0) / 4, y: moi.reduce((s, z) => s + z.y, 0) / 4 };
  const chan = (v: number) => Math.min(1.12, Math.max(-0.12, v)); // góc giấy có thể nằm ngoài khung hình một chút
  return moi.map(z => ({ x: chan((z.x + (t.x - z.x) * 0.007) / w), y: chan((z.y + (t.y - z.y) * 0.007) / h) })) as Bon;
}

export const xoayBon = (b: Bon, lan: number) => [0, 1, 2, 3].map(i => b[(i - lan + 8) % 4]) as Bon;
/** Tỉ lệ rộng : cao thật của tờ giấy, tính ngược phép chụp từ bốn góc (Zhang và He). */
export function tiLe(b: Bon, w: number, h: number): number {
  const [m1, m2, m4, m3] = b.map(p => ({ x: (p.x - 0.5) * w, y: (p.y - 0.5) * h }));
  const nhan = (p: Diem, q: Diem, r: Diem) => (p.y - q.y) * r.x + (q.x - p.x) * r.y + (p.x * q.y - p.y * q.x);
  const k2 = nhan(m1, m4, m3) / nhan(m2, m4, m3), k3 = nhan(m1, m4, m2) / nhan(m3, m4, m2);
  const a = [k2 * m2.x - m1.x, k2 * m2.y - m1.y, k2 - 1], c = [k3 * m3.x - m1.x, k3 * m3.y - m1.y, k3 - 1], L = Math.max(w, h);
  let f = -(a[0] * c[0] + a[1] * c[1]) / (a[2] * c[2]); if (!(f > (0.62 * L) ** 2 && f < (1.8 * L) ** 2)) f = (0.76 * L) ** 2; // tiêu cự máy ảnh, không tính ra thì lấy mức thường gặp của điện thoại
  let r = Math.sqrt((a[0] ** 2 + a[1] ** 2 + a[2] ** 2 * f) / (c[0] ** 2 + c[1] ** 2 + c[2] ** 2 * f));
  const tb = (dai(m1, m2) + dai(m3, m4)) / (dai(m1, m3) + dai(m2, m4)); if (!(r > tb / 1.6 && r < tb * 1.6)) r = tb;
  const gan = [Math.SQRT2, Math.SQRT1_2, 85.6 / 53.98, 53.98 / 85.6].map(k => ({ k, d: Math.abs(Math.log(r / k)) })).sort((x, y) => x.d - y.d)[0]; // gần khổ A4 hoặc thẻ căn cước thì lấy đúng khổ đó
  return gan.d < 0.08 ? gan.k : r;
}

/** Nắn vùng trong bốn góc thành hình chữ nhật W x H. */
function nan(c: HTMLCanvasElement, b: Bon, W: number, H: number): ImageData {
  const sw = c.width, sh = c.height;
  if (b.every((p, i) => p.x === CA_ANH[i].x && p.y === CA_ANH[i].y)) { const t = tam(W, H), k = but(t); k.imageSmoothingQuality = 'high'; k.drawImage(c, 0, 0, W, H); return k.getImageData(0, 0, W, H); }
  const s = but(c).getImageData(0, 0, sw, sh).data, ra = new ImageData(W, H), o = ra.data, [p0, p1, p2, p3] = b.map(p => ({ x: p.x * sw, y: p.y * sh }));
  const x1 = p1.x - p2.x, x2 = p3.x - p2.x, sx = p0.x - p1.x + p2.x - p3.x, y1 = p1.y - p2.y, y2 = p3.y - p2.y, sy = p0.y - p1.y + p2.y - p3.y, m = x1 * y2 - x2 * y1;
  const g = (sx * y2 - x2 * sy) / m, k = (x1 * sy - sx * y1) / m, A = p1.x - p0.x + g * p1.x, B = p3.x - p0.x + k * p3.x, D = p1.y - p0.y + g * p1.y, E = p3.y - p0.y + k * p3.y;
  for (let y = 0, i = 0; y < H; y++) {
    const v = (y + 0.5) / H;
    for (let x = 0; x < W; x++, i += 4) {
      const u = (x + 0.5) / W, z = g * u + k * v + 1;
      let px = (A * u + B * v + p0.x) / z - 0.5, py = (D * u + E * v + p0.y) / z - 0.5;
      px = px < 0 ? 0 : px > sw - 1.001 ? sw - 1.001 : px; py = py < 0 ? 0 : py > sh - 1.001 ? sh - 1.001 : py;
      const ix = px | 0, iy = py | 0, fx = px - ix, fy = py - iy, j = (iy * sw + ix) * 4, l = j + sw * 4, a = (1 - fx) * (1 - fy), e = fx * (1 - fy), q = (1 - fx) * fy, r = fx * fy;
      o[i] = s[j] * a + s[j + 4] * e + s[l] * q + s[l + 4] * r; o[i + 1] = s[j + 1] * a + s[j + 5] * e + s[l + 1] * q + s[l + 5] * r; o[i + 2] = s[j + 2] * a + s[j + 6] * e + s[l + 2] * q + s[l + 6] * r; o[i + 3] = 255;
    }
  }
  return ra;
}

const sang = (d: Uint8ClampedArray, i: number) => (d[i] * 77 + d[i + 1] * 150 + d[i + 2] * 29) >> 8;
/** Màu nền giấy theo từng ô lưới, để trừ bóng tay, bóng máy và ánh đèn vàng. Ô tối hẳn (ảnh chân dung, hình in) thì lấy theo ô bên cạnh. */
function nenGiay(d: Uint8ClampedArray, W: number, H: number) {
  const g = Math.max(8, Math.round(Math.max(W, H) / 48)), gw = Math.ceil(W / g), gh = Math.ceil(H / g), n = new Float32Array(gw * gh * 3), co = new Uint8Array(gw * gh), muc: number[] = [], buoc = g > 20 ? 2 : 1;
  for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) {
    const dem = new Uint32Array(64); let t = 0;
    const lap = (f: (i: number) => void) => { for (let b = y * g; b < Math.min(H, (y + 1) * g); b += buoc) for (let a = x * g; a < Math.min(W, (x + 1) * g); a += buoc) f((b * W + a) * 4); };
    lap(i => { dem[sang(d, i) >> 2]++; t++; });
    let m = 63, s = 0; while (m > 0 && (s += dem[m]) < t * 0.3) m--;
    let r = 0, l = 0, z = 0, k = 0; lap(i => { if (sang(d, i) >> 2 >= m) { r += d[i]; l += d[i + 1]; z += d[i + 2]; k++; } });
    const j = y * gw + x; n[j * 3] = r / k; n[j * 3 + 1] = l / k; n[j * 3 + 2] = z / k; muc[j] = (r * 77 + l * 150 + z * 29) / k / 256;
  }
  const giay = [...muc].sort((a, b) => a - b)[Math.floor(muc.length * 0.9)]; let thieu = 0;
  muc.forEach((v, j) => { co[j] = v >= giay * 0.42 ? 1 : 0; thieu += 1 - co[j]; });
  for (let lan = 0; thieu && lan < gw + gh; lan++) { // lan dần từ ô có giấy sang ô tối
    const moi: number[] = [];
    for (let j = 0; j < co.length; j++) if (!co[j]) {
      const x = j % gw, y = (j - x) / gw, ke = [x > 0 ? j - 1 : -1, x < gw - 1 ? j + 1 : -1, y > 0 ? j - gw : -1, y < gh - 1 ? j + gw : -1].filter(q => q >= 0 && co[q]);
      if (ke.length) { for (let c = 0; c < 3; c++) n[j * 3 + c] = ke.reduce((s, q) => s + n[q * 3 + c], 0) / ke.length; moi.push(j); }
    }
    if (!moi.length) break; moi.forEach(j => { co[j] = 1; }); thieu -= moi.length;
  }
  for (let lan = 0; lan < 2; lan++) { // làm mượt cho khỏi thấy vệt ô vuông
    const c = n.slice();
    for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) for (let k = 0; k < 3; k++) {
      let s = 0, t = 0; for (let b = Math.max(0, y - 1); b <= Math.min(gh - 1, y + 1); b++) for (let a = Math.max(0, x - 1); a <= Math.min(gw - 1, x + 1); a++) { s += c[(b * gw + a) * 3 + k]; t++; }
      n[(y * gw + x) * 3 + k] = s / t;
    }
  }
  return { g, gw, gh, n };
}
/** Làm trắng nền, đậm chữ, giữ màu con dấu và chữ ký. den: chỉ còn trắng và đen. */
function lamRo(a: ImageData, den: boolean) {
  const { width: W, height: H, data: d } = a, { g, gw, gh, n } = nenGiay(d, W, H), hang = new Float32Array(gw * 3), bang = new Uint8Array(1301);
  for (let i = 0; i < bang.length; i++) { const t = Math.min(1, Math.max(0, (i / 1000 - 0.22) / 0.7)); bang[i] = Math.round(255 * t ** 1.45); }
  const xam = den ? new Uint8Array(W * H) : null;
  for (let y = 0, i = 0; y < H; y++) {
    const vy = Math.min(gh - 1, Math.max(0, (y + 0.5) / g - 0.5)), y0 = vy | 0, y1 = Math.min(gh - 1, y0 + 1), fy = vy - y0;
    for (let k = 0; k < gw * 3; k++) hang[k] = n[y0 * gw * 3 + k] * (1 - fy) + n[y1 * gw * 3 + k] * fy;
    for (let x = 0; x < W; x++, i += 4) {
      const vx = Math.min(gw - 1, Math.max(0, (x + 0.5) / g - 0.5)), x0 = vx | 0, p = x0 * 3, q = Math.min(gw - 1, x0 + 1) * 3, fx = vx - x0;
      const r = d[i] / (hang[p] * (1 - fx) + hang[q] * fx + 1), l = d[i + 1] / (hang[p + 1] * (1 - fx) + hang[q + 1] * fx + 1), z = d[i + 2] / (hang[p + 2] * (1 - fx) + hang[q + 2] * fx + 1);
      if (xam) xam[y * W + x] = Math.min(255, (r * 0.3 + l * 0.59 + z * 0.11) * 255);
      else { d[i] = bang[Math.min(1300, (r * 1000) | 0)]; d[i + 1] = bang[Math.min(1300, (l * 1000) | 0)]; d[i + 2] = bang[Math.min(1300, (z * 1000) | 0)]; }
    }
  }
  if (!xam) return;
  // trắng đen: so với độ sáng trung bình quanh điểm đó (bảng cộng dồn), nên chữ mờ vẫn giữ được
  const S = new Uint32Array((W + 1) * (H + 1)), b = Math.max(6, Math.round(Math.max(W, H) / 70));
  for (let y = 0; y < H; y++) for (let x = 0, s = 0; x < W; x++) { s += xam[y * W + x]; S[(y + 1) * (W + 1) + x + 1] = S[y * (W + 1) + x + 1] + s; }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const x0 = Math.max(0, x - b), x1 = Math.min(W, x + b + 1), y0 = Math.max(0, y - b), y1 = Math.min(H, y + b + 1), v = xam[y * W + x];
    const tb = (S[y1 * (W + 1) + x1] - S[y0 * (W + 1) + x1] - S[y1 * (W + 1) + x0] + S[y0 * (W + 1) + x0]) / ((x1 - x0) * (y1 - y0)), o = v < 105 || (v < 212 && v < tb * 0.9) ? 0 : 255, i = (y * W + x) * 4;
    d[i] = d[i + 1] = d[i + 2] = o;
  }
}
/** Một trang hoàn chỉnh: nắn thẳng, xoay, lọc. */
export function xuLyAnh(c: HTMLCanvasElement, bon: Bon, xoay: number, loc: LocAnh, W: number, H: number): ImageData {
  const a = nan(c, xoayBon(bon, xoay), W, H);
  if (loc !== 'mau') lamRo(a, loc === 'den');
  return a;
}
/** Ảnh trắng đen gói 8 điểm vào một byte, 1 là trắng. */
export function goiBit(a: ImageData): Uint8Array<ArrayBuffer> {
  const w = (a.width + 7) >> 3, o = new Uint8Array(w * a.height);
  for (let y = 0; y < a.height; y++) for (let x = 0; x < a.width; x++) if (a.data[(y * a.width + x) * 4] > 127) o[y * w + (x >> 3)] |= 128 >> (x & 7);
  return o;
}
export async function sangJpeg(a: ImageData, chat: number): Promise<Uint8Array<ArrayBuffer>> {
  const c = tam(a.width, a.height); but(c).putImageData(a, 0, 0);
  const b = await new Promise<Blob | null>(ok => c.toBlob(ok, 'image/jpeg', chat)); c.width = c.height = 0;
  if (!b) throw new Error('Máy không đủ bộ nhớ. Chọn độ nét thấp hơn rồi thử lại.');
  return new Uint8Array(await b.arrayBuffer());
}

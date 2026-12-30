import { khongDau } from './dinhdang';
import type { DanhMuc, DongTep, O } from './kieu';

/** Đọc file .xlsx ngay trên trình duyệt (không gửi file đi đâu): giải nén, tìm dòng tiêu đề, đổi từng dòng thành hồ sơ. */
const TOI_DA_MB = 15, TOI_DA_GIAI_NEN = 150e6;
const boDau = (s: string) => khongDau(s.replace(/\(.*?\)/g, ' ')).replace(/[^a-z0-9]+/g, ' ').trim();

/** Tên cột nhận được, theo file mẫu trên web, bảng HoSo và biểu Excel của Trung tâm. */
const TEN_COT: Record<string, O | 'traKQ'> = {
  'quay': 'quay', 'quay tiep nhan': 'quay', 'can bo thuc hien': 'canBo', 'can bo': 'canBo', 'ma ho so': 'ma', 'chu ho so': 'chu', 'ho ten chu ho so': 'chu', 'so dien thoai': 'sdt',
  'loai thu tuc': 'thuTuc', 'so luong': 'sl', 'hinh thuc tiep nhan': 'hinhThuc', 'ngay nhan': 'nhan', 'ngay hen tra': 'hen', 'ngay co ket qua': 'coKQ', 'ngay tra cho dan': 'tra', 'ngay tra ket qua': 'traKQ',
  'so hoa thanh phan ho so': 'shTP', 'so hoa ket qua': 'shKQ', 'co file ket qua dinh kem': 'file', 'phi le phi': 'phi', 'hinh thuc thanh toan': 'thanhToan', 'xu ly dac biet': 'xuLy', 'ghi chu': 'ghiChu',
};
const COT_NGAY = new Set(['nhan', 'hen', 'coKQ', 'tra', 'traKQ']);
const BAT_BUOC = ['thuTuc', 'nhan', 'ma'] as const;

async function giaiNen(tep: ArrayBuffer): Promise<(ten: string) => Promise<string>> {
  const v = new DataView(tep), b = new Uint8Array(tep);
  let e = tep.byteLength - 22;
  while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--;
  if (e < 0) throw new Error('File không phải Excel .xlsx.');
  const muc = new Map<string, { cach: number; dai: number; goc: number; vt: number }>();
  let p = v.getUint32(e + 16, true);
  for (let i = v.getUint16(e + 10, true); i > 0; i--) {
    if (v.getUint32(p, true) !== 0x02014b50) throw new Error('File Excel bị hỏng.');
    const n = v.getUint16(p + 28, true);
    muc.set(new TextDecoder().decode(b.subarray(p + 46, p + 46 + n)), { cach: v.getUint16(p + 10, true), dai: v.getUint32(p + 20, true), goc: v.getUint32(p + 24, true), vt: v.getUint32(p + 42, true) });
    p += 46 + n + v.getUint16(p + 30, true) + v.getUint16(p + 32, true);
  }
  return async ten => {
    const m = muc.get(ten);
    if (!m) return '';
    if (m.goc > TOI_DA_GIAI_NEN) throw new Error('File Excel quá lớn. Chỉ giữ lại trang nhập liệu rồi thử lại.');
    const d = m.vt + 30 + v.getUint16(m.vt + 26, true) + v.getUint16(m.vt + 28, true), o = b.subarray(d, d + m.dai);
    if (m.cach === 0) return new TextDecoder().decode(o);
    if (typeof DecompressionStream === 'undefined') throw new Error('Trình duyệt này quá cũ để đọc file Excel. Dùng Chrome hoặc Edge bản mới.');
    return new Response(new Blob([o]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
  };
}

const doc = (s: string) => new DOMParser().parseFromString(s, 'application/xml');
const the = (g: Document | Element, ten: string) => Array.from(g.getElementsByTagNameNS('*', ten));
const chuTrong = (g: Element) => the(g, 't').filter(t => t.parentElement?.localName !== 'rPh').map(t => t.textContent || '').join('');
const cotSo = (r: string) => { let n = 0; for (const c of r.replace(/\d+/g, '')) n = n * 26 + c.charCodeAt(0) - 64; return n - 1; };

/** Số ngày của Excel hoặc chữ dd/mm/yyyy → yyyy-mm-dd. Không hiểu thì giữ nguyên để máy chủ báo lỗi đúng dòng. */
function ngay(s: string, tu1904: boolean): string {
  if (/^\d+(\.\d+)?$/.test(s)) {
    const n = Math.floor(Number(s)) + (tu1904 ? 1462 : 0);
    return n > 366 && n < 80000 ? new Date(Date.UTC(1899, 11, 30) + n * 864e5).toISOString().slice(0, 10) : s;
  }
  const m = s.match(/^(\d{1,2})[/.\-](\d{1,2})[/.\-](\d{4})(?:\s.*)?$/);
  if (m) return `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
  const k = s.match(/^(\d{4}-\d{2}-\d{2})(?:[T\s].*)?$/);
  return k ? k[1] : s;
}

export async function docExcel(tep: File): Promise<DongTep[]> {
  if (!/\.xlsx$/i.test(tep.name)) throw new Error(/\.xls$/i.test(tep.name) ? 'File .xls đời cũ: mở bằng Excel, chọn Lưu thành .xlsx rồi tải lên.' : 'Chọn file Excel có đuôi .xlsx.');
  if (tep.size > TOI_DA_MB * 1e6) throw new Error(`File lớn hơn ${TOI_DA_MB} MB. Chỉ giữ lại trang nhập liệu rồi thử lại.`);
  const lay = await giaiNen(await tep.arrayBuffer());
  const so = doc(await lay('xl/workbook.xml')), noi = new Map(the(doc(await lay('xl/_rels/workbook.xml.rels')), 'Relationship').map(r => [r.getAttribute('Id'), r.getAttribute('Target') || '']));
  const tu1904 = the(so, 'workbookPr').some(x => /^(1|true)$/.test(x.getAttribute('date1904') || ''));
  const chung = the(doc((await lay('xl/sharedStrings.xml')) || '<sst/>'), 'si').map(chuTrong);
  const giaTri = (c: Element) => {
    const t = c.getAttribute('t');
    if (t === 'inlineStr') return chuTrong(c);
    const v = Array.from(c.children).find(x => x.localName === 'v')?.textContent ?? '';
    if (t === 's') return chung[Number(v)] ?? '';
    return t === 'e' ? '' : t === 'str' || t === 'b' || v === '' ? v : String(Number(v)); // số viết dạng 1E+5 → 100000
  };
  for (const s of the(so, 'sheet')) {
    const dich = noi.get(s.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id')) || '';
    const xml = await lay(dich.startsWith('/') ? dich.slice(1) : 'xl/' + dich);
    if (!xml) continue;
    const hang = the(doc(xml), 'row'); let cot: Map<number, O | 'traKQ'> | null = null; const ra: DongTep[] = [];
    for (const [i, r] of hang.entries()) {
      const o: [number, string][] = Array.from(r.children).filter(x => x.localName === 'c').map((c, j) => [c.getAttribute('r') ? cotSo(c.getAttribute('r')!) : j, giaTri(c).trim()]);
      if (!cot) {
        if (i > 30) break;
        const m = new Map<number, O | 'traKQ'>();
        o.forEach(([k, v]) => { const ten = TEN_COT[boDau(v)]; if (ten && ![...m.values()].includes(ten)) m.set(k, ten); });
        if (BAT_BUOC.every(k => [...m.values()].includes(k))) cot = m;
        continue;
      }
      const gt: DongTep['gt'] = {};
      for (const [k, v] of o) { const ten = cot.get(k); if (ten && v) gt[ten] = COT_NGAY.has(ten) ? ngay(v, tu1904) : v; }
      if (gt.ma || gt.thuTuc || gt.chu || gt.nhan) ra.push({ so: Number(r.getAttribute('r')) || i + 1, gt });
    }
    if (cot) { if (!ra.length) throw new Error('File đúng mẫu nhưng chưa có dòng hồ sơ nào.'); return ra; }
  }
  throw new Error('Không tìm thấy dòng tiêu đề có các cột Mã hồ sơ, Loại thủ tục, Ngày nhận. Dùng file mẫu trên trang này hoặc biểu Excel của Trung tâm.');
}

/** Trang DANH_MUC trong mau_nhap_ho_so.xlsx: nằm cuối tệp nén nên thay được mà không phải ghi lại các trang khác. */
const TRANG_DANH_MUC = 'xl/worksheets/sheet9.xml', KHONG_GIAN = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';

export function crc32(b: Uint8Array): number {
  let c = ~0;
  for (const x of b) { c ^= x; for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1)); }
  return ~c >>> 0;
}

/** Điền quầy, cán bộ và thủ tục đang dùng vào biểu Excel của Trung tâm. Tên cán bộ chỉ có trong file tải về, không nằm trên trang công khai. */
export async function taoMau(tep: ArrayBuffer, dm: DanhMuc): Promise<Blob> {
  const xml = doc(await (await giaiNen(tep))(TRANG_DANH_MUC)), o = new Map(the(xml, 'c').map(c => [c.getAttribute('r'), c]));
  const chu = (k: string) => { const c = o.get(k); return c ? chuTrong(c) : ''; };
  const dat = (k: string, v = '') => {
    const c = o.get(k); if (!c) return;
    c.replaceChildren(); c.removeAttribute('t'); if (!v) return;
    const is = xml.createElementNS(KHONG_GIAN, 'is'), t = xml.createElementNS(KHONG_GIAN, 't');
    t.textContent = v; is.append(t); c.append(is); c.setAttribute('t', 'inlineStr');
  };
  for (let i = 0; i < 10; i++) dat(`G${4 + i}`, dm.quay[i]);
  for (let i = 0; i < 15; i++) dat(`I${4 + i}`, dm.canBo[i]);
  const co = new Set<string>(); let d = 4;
  for (; d <= 153 && chu(`A${d}`); d++) co.add(chu(`A${d}`));
  dm.thuTuc.filter(t => !co.has(t)).slice(0, 154 - d).forEach(t => { dat(`A${d}`, t); dat(`B${d++}`, dm.linhVuc[t]); }); // thủ tục mới thêm trong DM_ThuTuc

  const moi = new TextEncoder().encode(new XMLSerializer().serializeToString(xml)), b = new Uint8Array(tep), v = new DataView(tep);
  let e = tep.byteLength - 22; while (v.getUint32(e, true) !== 0x06054b50) e--;
  const dauMuc = v.getUint32(e + 16, true); let p = dauMuc;
  for (let i = v.getUint16(e + 10, true); i > 1; i--) p += 46 + v.getUint16(p + 28, true) + v.getUint16(p + 30, true) + v.getUint16(p + 32, true); // mục cuối
  const vt = v.getUint32(p + 42, true), n = v.getUint16(p + 28, true), dau = b.slice(vt, vt + 30 + n), duoi = b.slice(dauMuc);
  if (new TextDecoder().decode(b.subarray(p + 46, p + 46 + n)) !== TRANG_DANH_MUC) throw new Error('File mẫu trên trang bị sai. Báo người quản trị.');
  const ma = crc32(moi), ghi = (m: Uint8Array, k: number) => { const w = new DataView(m.buffer); w.setUint16(k, 0, true); w.setUint32(k + 6, ma, true); w.setUint32(k + 10, moi.length, true); w.setUint32(k + 14, moi.length, true); };
  ghi(dau, 8); new DataView(dau.buffer).setUint16(28, 0, true);
  ghi(duoi, p - dauMuc + 10); new DataView(duoi.buffer).setUint32(e - dauMuc + 16, vt + dau.length + moi.length, true);
  return new Blob([b.subarray(0, vt), dau, moi, duoi], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}

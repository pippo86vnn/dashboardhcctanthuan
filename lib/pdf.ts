/** Ghi file PDF từ ảnh, không cần thư viện. Đơn vị là pt (1/72 inch), gốc tọa độ ở góc dưới trái trang. */
type Byte = Uint8Array<ArrayBuffer>;
export interface AnhPdf { du: Byte; rong: number; cao: number; /** du là ảnh trắng đen 1 bit đã nén, không phải JPEG */ bit: boolean; x: number; y: number; w: number; h: number }
export interface TrangPdf { w: number; h: number; anh: AnhPdf[] }

export const nenDuoc = () => typeof CompressionStream !== 'undefined';
export const nen = async (b: Byte): Promise<Byte> => new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer());

export function taoPdf(ds: TrangPdf[], tieuDe: string): Blob {
  const phan: Byte[] = [], vt: number[] = [], ma = new TextEncoder(), s = (n: number) => String(Math.round(n * 100) / 100);
  let dai = 0, so = 3;
  const ghi = (x: string | Byte) => { const b = typeof x === 'string' ? (ma.encode(x) as Byte) : x; phan.push(b); dai += b.length; };
  const vat = (n: number, chu: string, du?: Byte) => { vt[n] = dai; ghi(`${n} 0 obj\n${chu}`); if (du) { ghi('\nstream\n'); ghi(du); ghi('\nendstream'); } ghi('\nendobj\n'); };
  const hex = (t: string) => '<FEFF' + Array.from({ length: t.length }, (_, i) => t.charCodeAt(i).toString(16).padStart(4, '0')).join('').toUpperCase() + '>';
  ghi('%PDF-1.4\n'); ghi(new Uint8Array([37, 226, 227, 207, 211, 10]));
  const trang: number[] = [];
  for (const t of ds) {
    const p = ++so, nd = ++so, ve: string[] = [], ten: string[] = [];
    trang.push(p);
    t.anh.forEach((a, i) => {
      const n = ++so;
      ten.push(`/A${i} ${n} 0 R`); ve.push(`q ${s(a.w)} 0 0 ${s(a.h)} ${s(a.x)} ${s(a.y)} cm /A${i} Do Q`);
      vat(n, `<< /Type /XObject /Subtype /Image /Width ${a.rong} /Height ${a.cao} /ColorSpace ${a.bit ? '/DeviceGray /BitsPerComponent 1 /Filter /FlateDecode' : '/DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode'} /Length ${a.du.length} >>`, a.du);
    });
    const lenh = ma.encode(ve.join('\n')) as Byte;
    vat(nd, `<< /Length ${lenh.length} >>`, lenh);
    vat(p, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${s(t.w)} ${s(t.h)}] /Resources << /XObject << ${ten.join(' ')} >> >> /Contents ${nd} 0 R >>`);
  }
  vat(1, '<< /Type /Catalog /Pages 2 0 R >>');
  vat(2, `<< /Type /Pages /Count ${trang.length} /Kids [${trang.map(p => `${p} 0 R`).join(' ')}] >>`);
  vat(3, `<< /Title ${hex(tieuDe)} >>`);
  const bang = dai;
  ghi(`xref\n0 ${so + 1}\n0000000000 65535 f \n` + Array.from({ length: so }, (_, i) => `${String(vt[i + 1]).padStart(10, '0')} 00000 n \n`).join(''));
  ghi(`trailer\n<< /Size ${so + 1} /Root 1 0 R /Info 3 0 R >>\nstartxref\n${bang}\n%%EOF\n`);
  return new Blob(phan, { type: 'application/pdf' });
}

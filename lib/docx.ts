import { crc32 } from './excel';
import { WORD } from './tep';
import type { Bang, Doan, Khoi } from './vanban';

/** Ghi file Word (.docx) ngay trên trình duyệt: khổ A4, lề và phông chữ theo Nghị định 30, số trang giữa lề trên từ trang thứ hai. */
const W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"', XML = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
const cm = (n: number) => Math.round((n / 2.54) * 1440), chuan = (s: string) => s.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function doan(d: Doan, rong: number): string {
  const p = [d.lien ? '<w:keepNext/>' : ''];
  if (d.ke) { const l = Math.max(0, cm((rong - d.ke) / 2)); return `<w:p><w:pPr>${p[0]}<w:pBdr><w:top w:val="single" w:sz="6" w:space="1" w:color="000000"/></w:pBdr><w:spacing w:before="40" w:after="0" w:line="120" w:lineRule="exact"/><w:ind w:left="${l}" w:right="${l}"/><w:rPr><w:sz w:val="4"/></w:rPr></w:pPr></w:p>`; }
  p.push(`<w:spacing w:before="${Math.round((d.truoc || 0) * 20)}" w:after="${Math.round((d.sau || 0) * 20)}" w:line="${Math.round((d.gian || 1) * 240)}" w:lineRule="auto"/>`);
  if (d.trai || d.dau) p.push(`<w:ind w:left="${cm(d.trai || 0)}" ${(d.dau || 0) < 0 ? `w:hanging="${cm(-d.dau!)}"` : `w:firstLine="${cm(d.dau || 0)}"`}/>`);
  p.push(`<w:jc w:val="${d.canh}"/>`);
  const kieu = (x: { dam?: boolean; nghieng?: boolean; trong?: boolean }) => `<w:rPr>${x.dam ? '<w:b/><w:bCs/>' : ''}${x.nghieng ? '<w:i/><w:iCs/>' : ''}<w:sz w:val="${d.co * 2}"/><w:szCs w:val="${d.co * 2}"/>${x.trong ? '<w:highlight w:val="yellow"/>' : ''}</w:rPr>`;
  return `<w:p><w:pPr>${p.join('')}${kieu(d.m[0] || {})}</w:pPr>${d.m.filter(x => x.c).map(x => `<w:r>${kieu(x)}<w:t xml:space="preserve">${chuan(x.c)}</w:t></w:r>`).join('')}</w:p>`;
}
const bang = (b: Bang) => `<w:tbl><w:tblPr><w:tblW w:w="${b.cot.reduce((s, c) => s + cm(c), 0)}" w:type="dxa"/><w:tblInd w:w="${cm(b.lui)}" w:type="dxa"/><w:tblLayout w:type="fixed"/><w:tblCellMar><w:left w:w="0" w:type="dxa"/><w:right w:w="0" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${b.cot.map(c => `<w:gridCol w:w="${cm(c)}"/>`).join('')}</w:tblGrid>${b.hang.map(h => `<w:tr><w:trPr><w:cantSplit/></w:trPr>${h.map((o, i) => `<w:tc><w:tcPr><w:tcW w:w="${cm(b.cot[i])}" w:type="dxa"/></w:tcPr>${o.map(d => doan(d, b.cot[i])).join('')}</w:tc>`).join('')}</w:tr>`).join('')}</w:tbl>`;

/** Gói các file thành ZIP không nén. */
function goi(tep: [string, string][]): Blob {
  const ma = new TextEncoder(), phan: Uint8Array<ArrayBuffer>[] = [], muc: Uint8Array<ArrayBuffer>[] = []; let vt = 0, daiMuc = 0;
  for (const [ten, nd] of tep) {
    const t = ma.encode(ten), b = ma.encode(nd), c = crc32(b);
    const dau = (kieu: number, dai: number) => { const o = new Uint8Array(dai + t.length), v = new DataView(o.buffer), g = kieu === 0x02014b50 ? 2 : 0; v.setUint32(0, kieu, true); if (g) v.setUint16(4, 20, true); v.setUint16(4 + g, 20, true); v.setUint16(6 + g, 0x0800, true); v.setUint16(12 + g, 0x21, true); v.setUint32(14 + g, c, true); v.setUint32(18 + g, b.length, true); v.setUint32(22 + g, b.length, true); v.setUint16(26 + g, t.length, true); if (g) v.setUint32(42, vt, true); o.set(t, dai); return o; };
    const a = dau(0x04034b50, 30), m = dau(0x02014b50, 46);
    phan.push(a, b as Uint8Array<ArrayBuffer>); muc.push(m); vt += a.length + b.length; daiMuc += m.length;
  }
  const cuoi = new Uint8Array(22), v = new DataView(cuoi.buffer); v.setUint32(0, 0x06054b50, true); v.setUint16(8, tep.length, true); v.setUint16(10, tep.length, true); v.setUint32(12, daiMuc, true); v.setUint32(16, vt, true);
  return new Blob([...phan, ...muc, cuoi], { type: WORD });
}

export function taoDocx(khoi: Khoi[]): Blob {
  const than = khoi.map(k => ('cot' in k ? bang(k) : doan(k, 16))).join(''), FONT = '<w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:eastAsia="Times New Roman" w:cs="Times New Roman"/>';
  const cuoi = 'cot' in khoi[khoi.length - 1] ? '<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="20" w:lineRule="exact"/><w:rPr><w:sz w:val="2"/></w:rPr></w:pPr></w:p>' : ''; // sau bảng phải có một đoạn, để thật nhỏ cho khỏi đẩy sang trang mới
  const LH = 'http://schemas.openxmlformats.org/package/2006/relationships', KIEU = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/', VL = 'application/vnd.openxmlformats-officedocument.wordprocessingml.';
  return goi([
    ['[Content_Types].xml', `${XML}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="${VL}document.main+xml"/><Override PartName="/word/styles.xml" ContentType="${VL}styles+xml"/><Override PartName="/word/settings.xml" ContentType="${VL}settings+xml"/><Override PartName="/word/header1.xml" ContentType="${VL}header+xml"/></Types>`],
    ['_rels/.rels', `${XML}<Relationships xmlns="${LH}"><Relationship Id="rId1" Type="${KIEU}officeDocument" Target="word/document.xml"/></Relationships>`],
    ['word/_rels/document.xml.rels', `${XML}<Relationships xmlns="${LH}"><Relationship Id="rId1" Type="${KIEU}styles" Target="styles.xml"/><Relationship Id="rId2" Type="${KIEU}settings" Target="settings.xml"/><Relationship Id="rId3" Type="${KIEU}header" Target="header1.xml"/></Relationships>`],
    ['word/styles.xml', `${XML}<w:styles ${W}><w:docDefaults><w:rPrDefault><w:rPr>${FONT}<w:color w:val="000000"/><w:sz w:val="28"/><w:szCs w:val="28"/><w:lang w:val="vi-VN" w:eastAsia="en-US" w:bidi="ar-SA"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="0" w:line="240" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style><w:style w:type="table" w:default="1" w:styleId="TableNormal"><w:name w:val="Normal Table"/><w:uiPriority w:val="99"/><w:semiHidden/><w:unhideWhenUsed/><w:tblPr><w:tblInd w:w="0" w:type="dxa"/><w:tblCellMar><w:top w:w="0" w:type="dxa"/><w:left w:w="108" w:type="dxa"/><w:bottom w:w="0" w:type="dxa"/><w:right w:w="108" w:type="dxa"/></w:tblCellMar></w:tblPr></w:style></w:styles>`],
    ['word/settings.xml', `${XML}<w:settings ${W}><w:defaultTabStop w:val="720"/><w:characterSpacingControl w:val="doNotCompress"/><w:compat><w:compatSetting w:name="compatibilityMode" w:uri="http://schemas.microsoft.com/office/word" w:val="15"/></w:compat></w:settings>`],
    ['word/header1.xml', `${XML}<w:hdr ${W}><w:p><w:pPr><w:jc w:val="center"/></w:pPr><w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText xml:space="preserve"> PAGE </w:instrText></w:r><w:r><w:fldChar w:fldCharType="separate"/></w:r><w:r><w:t>2</w:t></w:r><w:r><w:fldChar w:fldCharType="end"/></w:r></w:p></w:hdr>`],
    ['word/document.xml', `${XML}<w:document ${W}><w:body>${than}${cuoi}<w:sectPr><w:headerReference w:type="default" r:id="rId3"/><w:pgSz w:w="11907" w:h="16840" w:code="9"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1701" w:header="567" w:footer="567" w:gutter="0"/><w:cols w:space="720"/><w:titlePg/></w:sectPr></w:body></w:document>`],
  ]);
}

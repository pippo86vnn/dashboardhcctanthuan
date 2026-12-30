import { tenTep } from './tep';

/** Văn bản hành chính theo Nghị định 30/2020/NĐ-CP: từ các ô người dùng nhập, dựng ra từng đoạn đúng cỡ chữ, vị trí. Trang xem thử và file Word cùng dùng một kết quả này. */
export interface Chu { c: string; dam?: boolean; nghieng?: boolean; trong?: boolean /* chỗ trong ngoặc vuông chưa điền */ }
/** co: cỡ chữ (pt). dau: lùi dòng đầu (cm, âm là treo). trai: lề trái (cm). truoc, sau: khoảng cách đoạn (pt). ke: đoạn chỉ là nét kẻ ngang dài ke cm, canh giữa. lien: không để rời đoạn sau sang trang khác. */
export interface Doan { m: Chu[]; co: number; canh: 'left' | 'center' | 'both'; dau?: number; trai?: number; truoc?: number; sau?: number; gian?: number; ke?: number; lien?: boolean }
export interface Bang { cot: number[]; lui: number; hang: Doan[][][] }
export type Khoi = Doan | Bang;

export type LoaiVB = 'CV' | 'TB' | 'BC' | 'TTr' | 'KH' | 'GM' | 'BB';
export const LOAI_VB: [LoaiVB, string][] = [['CV', 'Công văn'], ['TB', 'Thông báo'], ['BC', 'Báo cáo'], ['TTr', 'Tờ trình'], ['KH', 'Kế hoạch'], ['GM', 'Giấy mời'], ['BB', 'Biên bản']];
export interface VanBan {
  so: string; ngay: string; trichYeu: string; kinhGui: string; canCu: string; noiDung: string;
  kinhMoi: string; toiDu: string; chuTri: string; thoiGian: string; diaDiem: string; thanhPhan: string; thuKy: string; ketThuc: string;
  ky: 'GD' | 'PGD'; nguoiKy: string; noiNhan: string;
}
export type OVB = keyof VanBan;

const CHU_QUAN = 'UBND PHƯỜNG TÂN THUẬN', CO_QUAN = ['TRUNG TÂM PHỤC VỤ', 'HÀNH CHÍNH CÔNG'], KY_HIEU = 'TTPVHCC', DIA_DANH = 'Tân Thuận';
const TT = 'Trung tâm Phục vụ hành chính công phường Tân Thuận';
const TRONG: VanBan = { so: '', ngay: '', trichYeu: '', kinhGui: '', canCu: '', noiDung: '', kinhMoi: '', toiDu: '', chuTri: '', thoiGian: '', diaDiem: '', thanhPhan: '', thuKy: '', ketThuc: '', ky: 'GD', nguoiKy: '', noiNhan: '' };

/** Khung sẵn của từng loại. Chỗ cần điền nằm trong ngoặc vuông. */
const KHUNG: Record<LoaiVB, Partial<VanBan>> = {
  CV: {
    trichYeu: '[việc cần trao đổi]', kinhGui: '[Cơ quan nhận]',
    noiDung: `Thực hiện [tên, số, ngày của văn bản liên quan], ${TT} đề nghị [cơ quan nhận] phối hợp các nội dung sau:\n1. [Nội dung thứ nhất].\n2. [Nội dung thứ hai].\nĐề nghị [cơ quan nhận] quan tâm phối hợp, gửi kết quả về Trung tâm trước ngày [ngày, tháng, năm].`,
  },
  TB: {
    trichYeu: 'Về việc [nội dung thông báo]', noiNhan: '[Nơi nhận]',
    noiDung: `${TT} thông báo [nội dung thông báo] như sau:\n1. Thời gian: [từ ngày nào đến ngày nào].\n2. Địa điểm: [nơi thực hiện].\n3. Nội dung: [việc cần làm].\nTrung tâm thông báo để [người nhận] biết và thực hiện.`,
  },
  BC: {
    trichYeu: 'Kết quả [nội dung công việc] [tháng, quý, năm]', kinhGui: '[Cơ quan nhận]',
    noiDung: `Thực hiện [tên, số, ngày của văn bản giao việc], ${TT} báo cáo kết quả như sau:\nI. Kết quả thực hiện\n1. [Nội dung thứ nhất]\n[Số liệu, kết quả đạt được].\n2. [Nội dung thứ hai]\n[Số liệu, kết quả đạt được].\nII. Khó khăn, vướng mắc\n[Khó khăn và nguyên nhân].\nIII. Nhiệm vụ thời gian tới\n[Việc sẽ làm, người phụ trách, thời hạn].\nIV. Kiến nghị\n[Nội dung kiến nghị].`,
  },
  TTr: {
    trichYeu: 'Về việc [nội dung trình]', kinhGui: '[Cơ quan có thẩm quyền]', canCu: 'Căn cứ [tên, số, ngày của văn bản]',
    noiDung: `${TT} kính trình [cơ quan có thẩm quyền] xem xét, quyết định việc [nội dung trình], cụ thể như sau:\n1. Sự cần thiết\n[Lý do phải thực hiện].\n2. Nội dung đề nghị\n[Nội dung, quy mô, thời gian thực hiện].\n3. Kinh phí\n[Dự kiến kinh phí và nguồn].\nKính trình [cơ quan có thẩm quyền] xem xét, quyết định.`,
  },
  KH: {
    trichYeu: '[Nội dung kế hoạch] năm [năm]', canCu: 'Căn cứ [tên, số, ngày của văn bản]', noiNhan: '[Nơi nhận]',
    noiDung: `${TT} xây dựng kế hoạch [nội dung kế hoạch] như sau:\nI. Mục đích, yêu cầu\n1. Mục đích\n[Mục đích cần đạt].\n2. Yêu cầu\n[Yêu cầu khi thực hiện].\nII. Nội dung, thời gian thực hiện\n1. [Việc thứ nhất]: [thời hạn, người phụ trách].\n2. [Việc thứ hai]: [thời hạn, người phụ trách].\nIII. Tổ chức thực hiện\n1. [Bộ phận, cá nhân]: [nhiệm vụ].\n2. [Bộ phận, cá nhân]: [nhiệm vụ].\nTrong quá trình thực hiện, nếu có vướng mắc, các bộ phận báo cáo Giám đốc Trung tâm để xem xét, giải quyết.`,
  },
  GM: {
    trichYeu: '[Tên cuộc họp]', kinhMoi: '[Người hoặc cơ quan được mời]', toiDu: '[tên cuộc họp]', chuTri: '[Họ tên, chức vụ]', thoiGian: '[giờ, ngày, tháng, năm]', diaDiem: '[Phòng họp, địa chỉ]', noiNhan: 'Như thành phần kính mời',
    noiDung: 'Đề nghị đại biểu chuẩn bị [nội dung cần chuẩn bị] và đến dự đúng giờ.',
  },
  BB: {
    trichYeu: 'Họp [nội dung cuộc họp]', thoiGian: '[giờ, ngày, tháng, năm]', diaDiem: '[Phòng họp, địa chỉ]', thanhPhan: '[Họ tên, chức vụ]\n[Họ tên, chức vụ]', chuTri: '[Họ tên, chức vụ]', thuKy: '[Họ tên, chức vụ]', ketThuc: '[giờ, ngày, tháng, năm]', noiNhan: 'Thành viên dự họp',
    noiDung: '1. [Người phát biểu] trình bày: [nội dung].\n2. Ý kiến thảo luận: [nội dung].\n3. Kết luận của chủ trì: [việc, người làm, thời hạn].',
  },
};
export const vanBanMoi = (l: LoaiVB): VanBan => ({ ...TRONG, ...KHUNG[l] });

export const CHO_TRONG = /\[[^\[\]\n]{1,80}\]/g;
const sach = (s: string) => s.replace(/\u00a0/g, ' ').replace(/[ \t]+/g, ' ').replace(/ +([,;:!?](?:\s|$)|\.(?:\s|$))/g, '$1').trim();
const dongCua = (s: string) => s.split(/\r?\n/).map(sach).filter(Boolean);
const boCham = (s: string) => sach(s).replace(/[\s.;,/]+$/, '');
const boGach = (s: string) => s.replace(/^[-–•+]\s*/, '');
const hoaDau = (s: string) => s.charAt(0).toLocaleUpperCase('vi') + s.slice(1);
/** Tách chỗ chưa điền ra riêng để tô vàng. */
function chu(s: string, kieu: Partial<Chu> = {}): Chu[] {
  const ra: Chu[] = []; let i = 0;
  for (const x of s.matchAll(CHO_TRONG)) { const v = x.index ?? 0; if (v > i) ra.push({ ...kieu, c: s.slice(i, v) }); ra.push({ ...kieu, c: x[0], trong: true }); i = v + x[0].length; }
  if (i < s.length || !ra.length) ra.push({ ...kieu, c: s.slice(i) });
  return ra;
}
const giua = (s: string, co: number, kieu: Partial<Chu> = {}, them: Partial<Doan> = {}): Doan => ({ m: chu(s, kieu), co, canh: 'center', ...them });
const than = (s: string, kieu: Partial<Chu> = {}, them: Partial<Doan> = {}): Doan => ({ m: chu(s, kieu), co: 14, canh: 'both', dau: 1.27, sau: 6, gian: 1.15, ...them });
const ke = (dai: number): Doan => ({ m: [], co: 2, canh: 'center', ke: dai });
/** Nét kẻ dài khoảng 0,4 lần dòng chữ đậm cỡ 14 (quy định: từ 1/3 đến 1/2). */
const keTheo = (s: string) => ke(Math.min(16, Math.max(3, s.length * 0.255)) * 0.4);

/** Một dòng nội dung: "I. ..." in hoa đậm; "1. ..." ngắn và không có dấu cuối câu là tiêu đề thì đậm; còn lại chữ thường. */
function dongNoiDung(d: string): Doan {
  if (/^[IVX]+\.\s*\S/.test(d)) return than(d.toLocaleUpperCase('vi'), { dam: true }, { truoc: 6, lien: true });
  if (/^\d+(\.\d+)*\.?\s+\S/.test(d) && d.length <= 110 && !/[.;:,!?]$/.test(d)) return than(d, { dam: true }, { lien: true });
  return than(d.replace(/^[–•]\s*/, '- '));
}
function noiDung(s: string): Doan[] { return dongCua(s).map(dongNoiDung); }
/** Hết nội dung thì ghi "./.". */
function ketThuc(ds: Doan[]) {
  const d = ds[ds.length - 1]; if (!d) return ds;
  const c = d.m[d.m.length - 1]; if (c.trong) d.m.push({ c: './.' }); else c.c = c.c.replace(/[\s.;,/]+$/, '') + './.';
  d.lien = true; return ds;
}
function liet(ds: string[], cuoi: string, co: number, them: Partial<Doan> = {}): Doan[] { return ds.map((x, i) => ({ m: chu(`- ${boCham(boGach(x))}${i < ds.length - 1 ? ';' : cuoi}`), co, canh: 'left' as const, trai: 0.3, dau: -0.3, ...them })); }
function noiNhan(v: VanBan, nhuTren: boolean, luu: string): Doan[] {
  const ds = dongCua(v.noiNhan).filter(x => !/^[-–\s]*(như trên|lưu\s*:)/i.test(x));
  return [{ m: [{ c: 'Nơi nhận:', dam: true, nghieng: true }], co: 12, canh: 'left' }, ...liet([...(nhuTren ? ['Như trên'] : []), ...ds, `Lưu: ${luu}`], '.', 11)];
}
/** Chỉ lấy họ tên trong ô "Ông Nguyễn Văn A, Giám đốc". */
const hoTen = (s: string) => (/^\s*\[/.test(s) ? '' : sach(s).replace(/^(ông|bà|đồng chí|đ\/c)\s+/i, '').split(/[,(–]| - /)[0].trim());
const oKy = (chucVu: string[], ten: string): Doan[] => [...chucVu.map(c => giua(c, 14, { dam: true })), giua(ten, 14, { dam: true }, { truoc: 66 })];

export function dungVanBan(l: LoaiVB, v: VanBan): Khoi[] {
  const goSo = sach(v.so), so = goSo.replace(/\D/g, ''), ty = boCham(v.trichYeu);
  const soHieu = goSo.includes('/') ? goSo.replace(/^\s*(\d)\s*\//, '0$1/') : (so ? so.padStart(2, '0') : '      ') + '/' + (l === 'CV' ? KY_HIEU : `${l}-${KY_HIEU}`); // gõ cả ký hiệu thì giữ như đã gõ
  const [n, t, ng] = /^\d{4}-\d{2}-\d{2}$/.test(v.ngay) ? v.ngay.split('-') : [String(new Date().getFullYear()), '', ''];
  const ngay = `${DIA_DANH}, ngày ${ng || '     '} tháng ${t ? (Number(t) < 3 ? t : String(Number(t))) : '     '} năm ${n}`;
  const dau: Bang = { cot: [6.75, 9.75], lui: -0.5, hang: [
    [[giua(CHU_QUAN, 13), ...CO_QUAN.map(c => giua(c, 13, { dam: true })), ke(2.5)], [giua('CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM', 13, { dam: true }), giua('Độc lập - Tự do - Hạnh phúc', 14, { dam: true }), ke(6.05)]],
    [[giua(`Số: ${soHieu}`, 13), ...(l === 'CV' && ty ? [giua(`V/v ${ty.replace(/^(v\/v|về việc|về)\s+/i, '')}`, 12, {}, { truoc: 6 })] : [])], [giua(l === 'BB' ? '' : ngay, 14, { nghieng: true })]],
  ] };
  const ra: Khoi[] = [dau];
  if (l !== 'CV') ra.push(giua(LOAI_VB.find(x => x[0] === l)![1].toLocaleUpperCase('vi'), 14, { dam: true }, { truoc: 16, lien: true }), ...(ty ? [giua(hoaDau(ty), 14, { dam: true }, { lien: true }), keTheo(ty)] : []));
  const gui = l === 'CV' || l === 'TTr' || l === 'BC' ? dongCua(v.kinhGui).map(x => boCham(boGach(x))) : [];
  if (gui.length === 1) ra.push(giua(`Kính gửi: ${gui[0]}`, 14, {}, { truoc: 14, sau: 10 }));
  if (gui.length > 1) ra.push({ m: [{ c: 'Kính gửi:' }], co: 14, canh: 'left', trai: 2.4, truoc: 14, lien: true }, ...liet(gui, '.', 14, { trai: 4.6 }).map((d, i, a) => (i === a.length - 1 ? { ...d, sau: 10 } : d)));
  if (!gui.length) ra.push({ m: [], co: 6, canh: 'left' });
  const cc = l === 'TB' || l === 'TTr' || l === 'KH' ? dongCua(v.canCu) : [];
  cc.forEach((x, i) => ra.push(than(hoaDau(boCham(boGach(x))) + (i < cc.length - 1 ? ';' : '.'), { nghieng: true })));

  if (l === 'BB') {
    const tp = dongCua(v.thanhPhan).map(x => boCham(boGach(x)));
    ra.push(than(`Thời gian bắt đầu: ${boCham(v.thoiGian)}.`), than(`Địa điểm: ${boCham(v.diaDiem)}.`), ...(tp.length > 1 ? [than('Thành phần tham dự:'), ...tp.map((x, i) => than(`- ${x}${i < tp.length - 1 ? ';' : '.'}`))] : [than(`Thành phần tham dự: ${tp[0] || ''}.`)]),
      than(`Chủ trì: ${boCham(v.chuTri)}.`), than(`Thư ký: ${boCham(v.thuKy)}.`), than('Nội dung:'), ...noiDung(v.noiDung), ...ketThuc([than(`Cuộc họp kết thúc vào ${boCham(v.ketThuc)}`)]));
    ra.push({ cot: [8, 8], lui: 0, hang: [[oKy(['THƯ KÝ'], hoTen(v.thuKy)), oKy(['CHỦ TỌA'], hoTen(v.chuTri))]] }, { m: [], co: 8, canh: 'left' }, ...noiNhan(v, false, 'VT, Hồ sơ'));
    return ra;
  }
  const moi = l !== 'GM' ? [] : [than(`${TT} trân trọng kính mời: ${dongCua(v.kinhMoi).map(x => boCham(boGach(x))).join('; ')}`), than(`Tới dự: ${boCham(v.toiDu)}.`), than(`Chủ trì: ${boCham(v.chuTri)}.`), than(`Thời gian: ${boCham(v.thoiGian)}.`), than(`Địa điểm: ${boCham(v.diaDiem)}.`)];
  ra.push(...ketThuc([...moi, ...noiDung(v.noiDung)]));
  ra.push({ cot: [8, 8], lui: 0, hang: [[noiNhan(v, gui.length > 0, 'VT'), oKy(v.ky === 'PGD' ? ['KT. GIÁM ĐỐC', 'PHÓ GIÁM ĐỐC'] : ['GIÁM ĐỐC'], sach(v.nguoiKy).replace(/^(ông|bà)\s+/i, ''))]] });
  return ra;
}
export const tenVanBan = (l: LoaiVB, v: VanBan) => tenTep(`${LOAI_VB.find(x => x[0] === l)![1]} ${boCham(v.trichYeu.replace(CHO_TRONG, '')).replace(/^(v\/v|về việc|về)\s+/i, '')}`).slice(0, 90).trim() + '.docx';

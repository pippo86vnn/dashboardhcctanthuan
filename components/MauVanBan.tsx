import { useMemo, useState } from 'react';
import { Truong } from '@/components/FormHoSo';
import { vnThu } from '@/lib/dinhdang';
import { taoDocx } from '@/lib/docx';
import { taiVe } from '@/lib/tep';
import { dungVanBan, LOAI_VB, tenVanBan, vanBanMoi, type Doan, type Khoi, type LoaiVB, type OVB, type VanBan } from '@/lib/vanban';

const cm = (n: number) => `calc(var(--cm) * ${n})`, pt = (n: number) => `calc(var(--pt) * ${n})`;

function Dong({ d }: { d: Doan }) {
  if (d.ke) return <hr style={{ width: cm(d.ke) }} />;
  return (
    <p style={{ fontSize: pt(d.co), textAlign: d.canh === 'both' ? 'justify' : d.canh, textIndent: cm(d.dau || 0), paddingLeft: cm(d.trai || 0), marginTop: pt(d.truoc || 0), marginBottom: pt(d.sau || 0), lineHeight: (d.gian || 1) * 1.15 }}>
      {d.m.some(x => x.c) ? d.m.map((x, i) => { const k = { fontWeight: x.dam ? 700 : 400, fontStyle: x.nghieng ? 'italic' : 'normal' }; return x.trong ? <mark key={i} style={k}>{x.c}</mark> : <span key={i} style={k}>{x.c}</span>; }) : '\u00a0'}
    </p>
  );
}
/** Trang giấy A4 xem thử, dựng từ cùng dữ liệu với file Word. */
function Giay({ ds }: { ds: Khoi[] }) {
  const [to, datTo] = useState(false); // chỉ có tác dụng trên màn hẹp
  return (
    <div className="khungGiay"><p className="mo chiDt">Chạm vào trang giấy để phóng to hoặc thu nhỏ.</p><div className={'cuonGiay' + (to ? ' to' : '')} onClick={() => datTo(x => !x)}><div className="giay" aria-label="Bản xem thử">
      {ds.map((k, i) => ('cot' in k ? (
        <div key={i} className="bangGiay" style={{ gridTemplateColumns: k.cot.map(cm).join(' '), marginLeft: cm(k.lui) }}>{k.hang.flatMap((h, a) => h.map((o, b) => <div key={`${a}.${b}`}>{o.map((d, c) => <Dong key={c} d={d} />)}</div>))}</div>
      ) : <Dong key={i} d={k} />))}
    </div></div></div>
  );
}

const O: Record<OVB, { ten: string; dong?: number; ghi?: string; lop?: string }> = {
  so: { ten: 'Số', ghi: 'Để trống nếu văn thư cấp số sau, hoặc gõ cả ký hiệu' }, ngay: { ten: 'Ngày ký' },
  trichYeu: { ten: 'Trích yếu', lop: 'caHang' }, kinhGui: { ten: 'Kính gửi', dong: 2, ghi: 'Mỗi nơi nhận một dòng', lop: 'caHang' }, canCu: { ten: 'Căn cứ', dong: 2, ghi: 'Mỗi căn cứ một dòng, không có thì để trống', lop: 'caHang' },
  kinhMoi: { ten: 'Kính mời', dong: 2, lop: 'caHang' }, toiDu: { ten: 'Tới dự', lop: 'caHang' }, thoiGian: { ten: 'Thời gian' }, diaDiem: { ten: 'Địa điểm' }, chuTri: { ten: 'Chủ trì', ghi: 'Họ tên, chức vụ' }, thuKy: { ten: 'Thư ký', ghi: 'Họ tên, chức vụ' },
  thanhPhan: { ten: 'Thành phần tham dự', dong: 3, ghi: 'Mỗi người một dòng', lop: 'caHang' },
  noiDung: { ten: 'Nội dung', dong: 12, ghi: 'Mỗi dòng là một đoạn. Dòng "I. ..." thành đề mục lớn, dòng "1. ..." ngắn thành đề mục nhỏ. Hết bài tự ghi "./."', lop: 'caHang' },
  ketThuc: { ten: 'Kết thúc lúc' }, noiNhan: { ten: 'Nơi nhận', dong: 2, ghi: 'Mỗi nơi một dòng. "Như trên" và "Lưu" tự ghi', lop: 'caHang' }, ky: { ten: 'Người ký' }, nguoiKy: { ten: 'Họ tên người ký' },
};
const KY: OVB[] = ['noiNhan', 'ky', 'nguoiKy'];
const DS_O: Record<LoaiVB, OVB[]> = {
  CV: ['so', 'ngay', 'trichYeu', 'kinhGui', 'noiDung', ...KY], TB: ['so', 'ngay', 'trichYeu', 'canCu', 'noiDung', ...KY], BC: ['so', 'ngay', 'trichYeu', 'kinhGui', 'noiDung', ...KY],
  TTr: ['so', 'ngay', 'trichYeu', 'kinhGui', 'canCu', 'noiDung', ...KY], KH: ['so', 'ngay', 'trichYeu', 'canCu', 'noiDung', ...KY],
  GM: ['so', 'ngay', 'trichYeu', 'kinhMoi', 'toiDu', 'chuTri', 'thoiGian', 'diaDiem', 'noiDung', ...KY], BB: ['so', 'trichYeu', 'thoiGian', 'diaDiem', 'thanhPhan', 'chuTri', 'thuKy', 'noiDung', 'ketThuc', 'noiNhan'],
};

/** Soạn văn bản theo mẫu Nghị định 30: điền ô bên trái, trang giấy bên phải đổi theo từng chữ, tải file Word. */
export default function MauVanBan() {
  const [l, datL] = useState<LoaiVB>('CV');
  const [ban, datBan] = useState<Partial<Record<LoaiVB, VanBan>>>({}); // mỗi loại giữ riêng, đổi qua lại không mất chữ
  const [tb, datTb] = useState({ loi: false, chu: '' });
  const v = useMemo(() => ban[l] ?? vanBanMoi(l), [ban, l]), khoi = useMemo(() => dungVanBan(l, v), [l, v]);
  const dat = (k: OVB, x: string) => { datTb({ loi: false, chu: '' }); datBan(c => ({ ...c, [l]: { ...(c[l] ?? vanBanMoi(l)), [k]: x } })); };
  const trong = khoi.reduce((n, k) => n + ('cot' in k ? k.hang.flat(2) : [k]).reduce((m, d) => m + d.m.filter(x => x.trong).length, 0), 0);

  function tai() {
    try { const ten = tenVanBan(l, v); taiVe(taoDocx(khoi), ten); datTb({ loi: false, chu: `✓ Đã tải ${ten}.${trong ? ' Chỗ chưa điền được tô vàng trong file.' : ''} Đọc lại trước khi trình ký.` }); }
    catch { datTb({ loi: true, chu: 'Không tạo được file Word. Tải lại trang rồi thử lại.' }); }
  }
  const o = (k: OVB) => {
    const x = O[k];
    return (
      <Truong key={k} ten={l === 'CV' && k === 'trichYeu' ? 'Về việc' : l === 'GM' && k === 'noiDung' ? 'Lưu ý cho người dự' : l === 'BB' && k === 'trichYeu' ? 'Tên cuộc họp' : x.ten} ghi={k === 'ngay' ? vnThu(v.ngay) || 'Để trống nếu chưa biết' : l === 'GM' && k === 'noiDung' ? undefined : x.ghi} lop={x.lop}>
        {k === 'ky' ? <select value={v.ky} onChange={e => dat(k, e.target.value)}><option value="GD">Giám đốc</option><option value="PGD">Phó Giám đốc ký thay</option></select>
          : x.dong ? <textarea rows={l === 'GM' && k === 'noiDung' ? 3 : x.dong} value={v[k]} onChange={e => dat(k, e.target.value)} />
          : <input type={k === 'ngay' ? 'date' : 'text'} maxLength={k === 'so' ? 40 : 300} autoComplete="off" value={v[k]} onChange={e => dat(k, e.target.value)} />}
      </Truong>
    );
  };
  return (
    <div className="mauVb">
      <div>
        <p className="mo">Đúng cỡ chữ, lề, vị trí theo Nghị định 30/2020/NĐ-CP. Điền các chỗ tô vàng, trang giấy đổi theo từng chữ gõ. Nội dung không gửi đi đâu.</p>
        <div className="locNhap loaiVb" role="group" aria-label="Loại văn bản">{LOAI_VB.map(([k, ten]) => <button key={k} type="button" aria-pressed={l === k} onClick={() => { datL(k); datTb({ loi: false, chu: '' }); }}>{ten}</button>)}</div>
        <div className="oNhap">{DS_O[l].map(o)}</div>
        {tb.chu && <p className={tb.loi ? 'loi' : 'xanh'} role="status">{tb.chu}</p>}
        <div className="nut">
          <button type="button" className="chinh" onClick={tai}>Tải file Word</button>
          {ban[l] && <button type="button" onClick={() => { if (window.confirm('Bỏ chữ đã gõ, lấy lại mẫu ban đầu?')) datBan(c => ({ ...c, [l]: undefined })); }}>Lấy lại mẫu</button>}
        </div>
        {trong > 0 && <p className="mo">Còn {trong} chỗ chưa điền.</p>}
      </div>
      <Giay ds={khoi} />
    </div>
  );
}

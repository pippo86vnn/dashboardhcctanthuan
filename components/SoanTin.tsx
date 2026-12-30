import { useEffect, useMemo, useRef, useState } from 'react';
import { maLan } from '@/components/FormHoSo';
import { guiTinZalo, thongBaoLoi } from '@/lib/api';
import { so } from '@/lib/dinhdang';
import type { HanMuc, NguoiNhan, SoanZalo } from '@/lib/kieu';
import { dungLuong, sangBase64 } from '@/lib/tep';

const LOAI_TEP = /\.(pdf|docx?|xlsx?|pptx?|txt|csv|zip|rar|jpe?g|png|webp)$/i;
const CHO_DIEN = /\[[^\]\n]{1,60}\]/g;
/** Dãy số giống số điện thoại hoặc số căn cước, kể cả viết cách. Mã hồ sơ có dấu gạch nên không tính. */
const SO_RIENG = /(?:^|[^\d\-./])(?:0\d{2}[ .]?\d{3}[ .]?\d{4}|0\d{3}[ .]?\d{3}[ .]?\d{3}|0\d{11}|0\d{2}(?: \d{3}){3})(?![\d\-/])/;
const NHOM: [NguoiNhan['nhom'], string][] = [['Lãnh đạo', 'Lãnh đạo'], ['Phòng', 'Lãnh đạo phòng'], ['Chuyên viên', 'Chuyên viên'], ['Quản trị', 'Quản trị']];

interface Props { phien: string; k: SoanZalo; baoLoi: (t: string) => boolean; datTin: (t: HanMuc) => void }

export default function SoanTin({ phien, k, baoLoi, datTin }: Props) {
  const [toi, datToi] = useState<string[]>([]);
  const [mau, datMau] = useState('');
  const [chu, datChu] = useState('');
  const [tep, datTep] = useState<File | null>(null);
  const [xem, datXem] = useState(false);
  const [dang, datDang] = useState('');
  const [loi, datLoi] = useState('');
  const [kq, datKq] = useState<{ xong: number; hong: { ten: string; loi: string }[] } | null>(null);
  const lan = useRef({ chu: '', ma: '' }), o = useRef<HTMLTextAreaElement>(null), khung = useRef<HTMLDivElement>(null);

  const co = useMemo(() => k.nguoi.filter(x => x.co), [k]), chuaCo = k.nguoi.filter(x => !x.co);
  const choMau = useMemo(() => new Set(k.mau.flatMap(m => m.chu.match(CHO_DIEN) || [])), [k]);
  const conTrong = [...new Set((chu.match(CHO_DIEN) || []).filter(x => choMau.has(x)))];
  const nd = chu.trim(), qua = nd.length > k.soChu, conTin = Math.max(0, k.tin.toiDa - k.tin.n);
  const anh = useMemo(() => (tep && /\.(jpe?g|png|webp)$/i.test(tep.name) ? URL.createObjectURL(tep) : ''), [tep]);
  useEffect(() => () => { if (anh) URL.revokeObjectURL(anh); }, [anh]);
  useEffect(() => { if (xem || kq) khung.current?.scrollIntoView({ block: 'nearest' }); }, [xem, kq]);

  const doiNhom = (ds: string[]) => datToi(c => (ds.every(t => c.includes(t)) ? c.filter(t => !ds.includes(t)) : [...new Set([...c, ...ds])]));
  /** Đưa con trỏ tới chỗ trong ngoặc vuông cần điền kế tiếp. */
  function toiCho(s: string, tu = 0) {
    const m = [...s.matchAll(CHO_DIEN)].filter(x => choMau.has(x[0])), x = m.find(y => y.index >= tu) || m[0];
    requestAnimationFrame(() => { o.current?.focus(); if (x) o.current?.setSelectionRange(x.index, x.index + x[0].length); });
  }
  function chonMau(ten: string) {
    const m = k.mau.find(x => x.ten === ten);
    if (m && nd && !k.mau.some(x => x.chu.trim() === nd) && !window.confirm('Thay nội dung đang soạn bằng mẫu này?')) return;
    datMau(ten); if (m) { datChu(m.chu); toiCho(m.chu); }
  }
  function chonTep(t: File | undefined) {
    if (!t) return;
    if (!LOAI_TEP.test(t.name)) return datLoi('Zalo không nhận loại file này. Dùng PDF, Word, Excel, PowerPoint, ảnh hoặc ZIP.');
    if (t.size > k.mb * 1048576) return datLoi(`File ${dungLuong(t.size)}, tối đa ${k.mb} MB. Giảm dung lượng rồi chọn lại.`);
    if (!t.size) return datLoi('File này trống.');
    datLoi(''); datTep(t);
  }
  function xemTruoc() {
    const t = !toi.length ? 'Chưa chọn người nhận.' : !nd && !tep ? 'Chưa ghi nội dung tin.' : qua ? `Tin dài ${so(nd.length)} ký tự, tối đa ${so(k.soChu)}. Rút gọn, hoặc để nội dung trong file gửi kèm.`
      : conTrong.length ? `Còn chỗ chưa điền: ${conTrong.join(', ')}.` : !k.gia && toi.length > conTin ? `Tháng này chỉ còn gửi được ${so(conTin)} tin, mà cần ${toi.length} tin.` : '';
    datLoi(t); if (!t) { datKq(null); datXem(true); } else if (conTrong.length) toiCho(chu);
  }
  async function gui() {
    const dau = JSON.stringify([toi, nd, tep && [tep.name, tep.size, tep.lastModified]]);
    if (lan.current.chu !== dau) lan.current = { chu: dau, ma: maLan() }; // bấm lại cùng nội dung thì dùng lại mã, người đã nhận không bị gửi lần nữa
    datDang('Đang gửi...'); datLoi('');
    const xong = new Set<string>(), hong = new Map<string, string>();
    try {
      const t = tep ? { ten: tep.name, base64: await sangBase64(tep) } : undefined;
      for (let i = 0; i < 30; i++) {
        const r = await guiTinZalo(phien, { toi, chu: nd, tep: t, lan: lan.current.ma });
        r.xong.forEach(x => { xong.add(x); hong.delete(x); }); r.loi.forEach(x => hong.set(x.ten, x.loi)); datTin(r.tin);
        if (!r.con.length) break;
        datDang(`Đã gửi ${toi.length - r.con.length - hong.size}/${toi.length} người, đang gửi tiếp...`);
      }
      datKq({ xong: toi.length - hong.size, hong: [...hong].map(([ten, l]) => ({ ten, loi: l })) });
    } catch (e) { const t = thongBaoLoi(e); if (!baoLoi(t)) datLoi(t); }
    datDang('');
  }
  const lamMoi = () => { datToi([]); datMau(''); datChu(''); datTep(null); datXem(false); datKq(null); datLoi(''); lan.current = { chu: '', ma: '' }; };

  if (xem) return (
    <div ref={khung} className="xemTin">
      {kq ? (
        <div role="status">
          <p className={kq.hong.length ? 'loi' : 'xanh'}><b>{kq.hong.length ? `Đã gửi ${kq.xong}/${toi.length} người. Chưa gửi được:` : k.gia ? '✓ Đã gửi một bản thử cho người quản trị.' : `✓ Đã gửi cho ${kq.xong} người.`}</b></p>
          {kq.hong.length > 0 && <ul className="dsHong">{kq.hong.map(x => <li key={x.ten}><b>{x.ten}</b>: {x.loi}</li>)}</ul>}
          <div className="nut">
            {kq.hong.length > 0 && <button type="button" className="chinh" disabled={!!dang} onClick={() => void gui()}>{dang || `Gửi lại cho ${kq.hong.length} người`}</button>}
            <button type="button" className={kq.hong.length ? '' : 'chinh'} disabled={!!dang} onClick={lamMoi}>Soạn tin mới</button>
          </div>
        </div>
      ) : <>
        <h3>Xem lại trước khi gửi</h3>
        <p className="toi">Gửi cho <b>{toi.length} người</b>: {toi.join(', ')}</p>
        <div className="bongTin">
          {tep && (anh ? <img src={anh} alt={tep.name} /> : <p className="tepKem">📎 <b>{tep.name}</b> <span className="mo">{dungLuong(tep.size)}</span></p>)}
          <p>{nd}{nd && '\n\n'}Người gửi: {k.kyTen}</p>
        </div>
        {SO_RIENG.test(nd) && <p className="gia">Trong tin có dãy số giống số điện thoại hoặc căn cước. Không gửi thông tin của người dân qua Zalo.</p>}
        {k.gia && <p className="gia">Đang dùng dữ liệu giả: tin chỉ gửi một bản cho người quản trị.</p>}
        <div className="nut">
          <button type="button" className="chinh" disabled={!!dang} onClick={() => void gui()}>{dang || (loi ? 'Gửi lại' : `Gửi cho ${toi.length} người`)}</button>
          <button type="button" disabled={!!dang} onClick={() => { datXem(false); datLoi(''); }}>Sửa lại</button>
        </div>
        <p className="mo">Tin đã gửi không thu hồi được từ đây.</p>
      </>}
      {loi && <p className="loi" role="alert">{loi}</p>}
    </div>
  );

  return (
    <div className="soanTin"><div>
      <h3>1. Người nhận {toi.length > 0 && <span className="mo">đã chọn {toi.length}</span>}</h3>
      {co.length ? <>
        <div className="locNhap" role="group" aria-label="Chọn nhanh người nhận">
          <button type="button" aria-pressed={co.every(x => toi.includes(x.ten))} onClick={() => doiNhom(co.map(x => x.ten))}>Tất cả ({co.length})</button>
          {NHOM.slice(0, 3).map(([n, ten]) => { const ds = co.filter(x => x.nhom === n).map(x => x.ten); return ds.length > 0 && <button key={n} type="button" aria-pressed={ds.every(t => toi.includes(t))} onClick={() => doiNhom(ds)}>{ten} ({ds.length})</button>; })}
        </div>
        <div className="dsNhan">
          {co.map(x => (
            <label key={x.ten} className="nguoiNhan"><input type="checkbox" checked={toi.includes(x.ten)} onChange={() => doiNhom([x.ten])} /><span><b>{x.ten}</b>{x.chucVu !== x.ten && <small>{x.chucVu}</small>}</span></label>
          ))}
        </div>
      </> : <p className="mo">Chưa có ai đăng ký nhận tin Zalo.</p>}
      {chuaCo.length > 0 && <p className="mo">Chưa đăng ký nên chưa gửi được: {chuaCo.map(x => x.ten).join(', ')}.</p>}
    </div><div>
      <h3>2. Nội dung</h3>
      <div className="truong"><label><span>Mẫu tin có sẵn</span>
        <select value={mau} onChange={e => chonMau(e.target.value)}><option value="">Tự soạn</option>{k.mau.map(m => <option key={m.ten}>{m.ten}</option>)}</select></label></div>
      <div className="truong"><label><span>Nội dung tin</span>
        <textarea ref={o} rows={9} value={chu} onChange={e => datChu(e.target.value)} placeholder="Ghi ngắn gọn: việc gì, ai làm, hạn lúc nào" /></label>
        <small className="duoiO"><span>Cuối tin tự ghi: Người gửi: {k.kyTen}</span><span className={qua ? 'loi' : ''}>{so(nd.length)}/{so(k.soChu)}</span></small></div>
      {conTrong.length > 0 && <p className="mo">Còn {conTrong.length} chỗ cần điền trong ngoặc vuông. <button type="button" className="chuNut" onClick={() => toiCho(chu, o.current?.selectionEnd)}>Tới chỗ kế tiếp</button></p>}
      <div className="nut chonTepGui">
        <label className="nutTep">{tep ? 'Đổi file' : 'Gửi kèm file hoặc ảnh'}<input type="file" accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv,.zip,.rar,.jpg,.jpeg,.png,.webp" onChange={e => { chonTep(e.target.files?.[0]); e.target.value = ''; }} /></label>
        {tep && <span className="tenTep">{tep.name} <span className="mo">{dungLuong(tep.size)}</span> <button type="button" className="chuNut" onClick={() => datTep(null)}>Bỏ file</button></span>}
      </div>
      {loi && <p className="loi" role="alert">{loi}</p>}
      <div className="nut"><button type="button" className="chinh" onClick={xemTruoc}>Xem trước</button></div>
      <p className="mo">Tháng này đã dùng {so(k.tin.n)}/{so(k.tin.toiDa)} tin Zalo. Mỗi người nhận tính một tin. Nội dung được lưu {k.soNgay} ngày, người quản trị xem được.</p>
    </div></div>
  );
}

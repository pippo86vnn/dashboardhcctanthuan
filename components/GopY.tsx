import { useCallback, useEffect, useRef, useState } from 'react';
import { layGopY, layTepGopY, suaGopY, thongBaoLoi } from '@/lib/api';
import type { MotGopY, TtGopY } from '@/lib/kieu';
import { taiVe, tuBase64 } from '@/lib/tep';

const TT: Record<TtGopY, [string, string]> = { moi: ['Mới', 'n2'], dangLam: ['Đang làm', 'n4'], xong: ['Xong', 'n5'], khong: ['Không làm', 'n5'] };
type Viec = 'dangLam' | 'xong' | 'khong' | 'traLoi';

/** Góp ý, báo lỗi, câu hỏi cán bộ gửi qua Zalo. Đổi trạng thái thì trợ lý tự báo lại người gửi. */
export default function GopY({ phien, baoLoi, datDem }: { phien: string; baoLoi: (t: string) => boolean; datDem: (d: { gopY: number }) => void }) {
  const [loc, datLoc] = useState<'mo' | 'dong'>('mo');
  const [ds, datDs] = useState<MotGopY[] | null>(null);
  const [dem, datDemTt] = useState<Record<TtGopY, number> | null>(null);
  const [chu, datChu] = useState<Record<number, string>>({});
  const [dang, datDang] = useState('');
  const [tb, datTb] = useState({ so: 0, loi: false, chu: '' });
  const [anh, datAnh] = useState<{ url: string; ten: string } | null>(null);
  const hop = useRef<HTMLDialogElement>(null), luot = useRef(0);
  const hong = useCallback((so: number, e: unknown) => { const t = thongBaoLoi(e); if (!baoLoi(t)) datTb({ so, loi: true, chu: t }); }, [baoLoi]);

  const tai = useCallback(async () => {
    const l = ++luot.current;
    try { const r = await layGopY(phien, loc); if (l !== luot.current) return; datDs(r.ds); datDemTt(r.dem); datDem({ gopY: r.dem.moi }); } catch (e) { if (l === luot.current) hong(0, e); }
  }, [phien, loc, datDem, hong]);
  useEffect(() => { datDs(null); datTb({ so: 0, loi: false, chu: '' }); void tai(); }, [tai]);
  useEffect(() => { if (anh) hop.current?.showModal(); return () => { if (anh) URL.revokeObjectURL(anh.url); }; }, [anh]);

  async function lam(x: MotGopY, viec: Viec) {
    const nd = (chu[x.so] || '').trim();
    if (!nd && (viec === 'khong' || viec === 'traLoi')) return datTb({ so: x.so, loi: true, chu: viec === 'khong' ? 'Ghi lý do để người góp ý biết.' : 'Chưa ghi câu trả lời.' });
    datDang(x.so + viec); datTb({ so: 0, loi: false, chu: '' });
    try { const r = await suaGopY(phien, { so: x.so, viec, chu: nd }); datChu(c => ({ ...c, [x.so]: '' })); datTb({ so: 0, loi: !!r.loi, chu: r.loi || `✓ Góp ý số ${x.so}: ${r.bao}` }); await tai(); } catch (e) { hong(x.so, e); }
    datDang('');
  }
  async function xemTep(x: MotGopY, i: number) {
    datDang(`${x.so}tep${i}`); datTb({ so: 0, loi: false, chu: '' });
    try { const t = await layTepGopY(phien, x.so, i), b = tuBase64(t.base64, t.loai); if (/^image\/(jpeg|png|webp|gif)$/.test(t.loai)) datAnh({ url: URL.createObjectURL(b), ten: t.ten }); else taiVe(b, t.ten); } catch (e) { hong(x.so, e); }
    datDang('');
  }
  async function xoaTep(x: MotGopY) {
    if (!window.confirm(`Xóa ${x.tep.length} ảnh, file của góp ý số ${x.so}?`)) return;
    datDang(x.so + 'xoa'); datTb({ so: 0, loi: false, chu: '' });
    try { const r = await suaGopY(phien, { so: x.so, viec: 'xoaTep', chu: '' }); datTb({ so: 0, loi: false, chu: r.bao }); await tai(); } catch (e) { hong(x.so, e); }
    datDang('');
  }

  const nut = (x: MotGopY, viec: Viec, ten: string, chinh = false) => <button type="button" className={chinh ? 'chinh' : ''} disabled={!!dang} onClick={() => void lam(x, viec)}>{dang === x.so + viec ? 'Đang làm...' : ten}</button>;
  return (
    <div>
      <div className="locNhap">
        <button type="button" aria-pressed={loc === 'mo'} onClick={() => datLoc('mo')}>Chưa xong{dem && ` (${dem.moi + dem.dangLam})`}</button>
        <button type="button" aria-pressed={loc === 'dong'} onClick={() => datLoc('dong')}>Đã xong{dem && ` (${dem.xong + dem.khong})`}</button>
        <button type="button" disabled={!!dang || !ds} onClick={() => { datDs(null); void tai(); }}>Tải lại</button>
      </div>
      {tb.chu && !tb.so && <p className={tb.loi ? 'loi' : 'xanh'} role={tb.loi ? 'alert' : 'status'}>{tb.chu}</p>}
      {!ds && !tb.loi && <p className="mo" role="status">Đang tải góp ý...</p>}
      {ds && !ds.length && <p className="mo">{loc === 'mo' ? 'Không còn góp ý nào chờ. Cán bộ gửi góp ý bằng cách nhắn cho trợ lý Zalo: góp ý, rồi ghi nội dung, gửi kèm ảnh được.' : 'Chưa có góp ý nào xong.'}</p>}
      <ul className="dsTin">
        {(ds || []).map(x => (
          <li key={x.so}>
            <div className="dauTin"><b>Số {x.so}. {x.loai}</b><span className="mo">{x.ai}, {x.luc}</span><span className={'nhan ' + TT[x.tt][1]}>{TT[x.tt][0]}</span></div>
            <p className="chuTin">{x.chu}</p>
            {x.tep.length > 0 && <div className="nut tepGopY">
              {x.tep.map((t, i) => <button key={i} type="button" disabled={!!dang} onClick={() => void xemTep(x, i)}>{dang === `${x.so}tep${i}` ? 'Đang tải...' : t.loai === 'anh' ? `Xem ảnh ${x.tep.slice(0, i + 1).filter(y => y.loai === 'anh').length}` : t.loai === 'thoai' ? 'Tải tin thoại' : `Tải ${t.ten}`}</button>)}
              {loc === 'dong' && <button type="button" className="chuNut" disabled={!!dang} onClick={() => void xoaTep(x)}>Xóa ảnh, file</button>}
            </div>}
            {x.traLoi && <p className="daTraLoi">{x.traLoi}</p>}
            {loc === 'mo' && <div className="truong oTraLoi">
              <label><span>Nhắn lại cho {x.ai}</span><textarea rows={2} maxLength={1500} value={chu[x.so] || ''} placeholder={x.loai === 'Câu hỏi' ? 'Ghi câu trả lời' : 'Không bắt buộc, trừ khi không làm'} onChange={e => datChu(c => ({ ...c, [x.so]: e.target.value }))} /></label>
              <div className="nut">{x.loai === 'Câu hỏi' ? nut(x, 'traLoi', 'Trả lời', true) : <>{nut(x, 'xong', 'Xong, báo người gửi', true)}{x.tt === 'moi' ? nut(x, 'dangLam', 'Đang làm') : nut(x, 'traLoi', 'Chỉ nhắn lại')}{nut(x, 'khong', 'Không làm')}</>}</div>
            </div>}
            {tb.so === x.so && tb.chu && <p className="loi" role="alert">{tb.chu}</p>}
          </li>
        ))}
      </ul>
      <dialog ref={hop} className="xemAnh" onClose={() => datAnh(null)} onClick={e => { if (e.target === hop.current) hop.current.close(); }}>
        {anh && <><img src={anh.url} alt={anh.ten} /><div className="nut"><button type="button" autoFocus onClick={() => hop.current?.close()}>Đóng</button><a href={anh.url} download={anh.ten}>Tải ảnh về</a></div></>}
      </dialog>
    </div>
  );
}

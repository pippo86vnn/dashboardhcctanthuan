import { useCallback, useEffect, useRef, useState } from 'react';
import { maLan } from '@/components/FormHoSo';
import { guiTinZalo, layTinZalo, thongBaoLoi } from '@/lib/api';
import type { HanMuc, TinZalo } from '@/lib/kieu';

interface Props { phien: string; di: boolean; tatCa: boolean; soNgay?: number; baoLoi: (t: string) => boolean; datTin: (t: HanMuc) => void; datDem: (d: { hop?: number; botHop?: boolean }) => void; moGopY: () => void }

/** Hộp thư: tin cán bộ nhắn cho trợ lý Zalo (di = false), hoặc tin đã gửi từ web (di = true). */
export default function HopThu({ phien, di, tatCa, soNgay, baoLoi, datTin, datDem, moGopY }: Props) {
  const [ds, datDs] = useState<TinZalo[]>([]);
  const [tiep, datTiep] = useState(0);
  const [chuaHieu, datChuaHieu] = useState(false);
  const [dang, datDang] = useState<'' | 'moi' | 'them' | 'gui'>('moi');
  const [tb, datTb] = useState({ loi: false, chu: '' });
  const [mo, datMo] = useState<TinZalo | null>(null);
  const [chu, datChu] = useState('');
  const lan = useRef({ chu: '', ma: '' }), luot = useRef(0);

  const tai = useCallback(async (t: number) => {
    const l = ++luot.current;
    datDang(t ? 'them' : 'moi'); datTb({ loi: false, chu: '' });
    try {
      const r = await layTinZalo(phien, { phan: di ? 'daGui' : 'hop', loc: chuaHieu ? 'chuaHieu' : undefined, tiep: t || undefined });
      if (l !== luot.current) return;
      datDs(c => (t ? c.concat(r.ds) : r.ds)); datTiep(r.tiep);
      if (chuaHieu && !t && !r.tiep) datDem({ hop: r.ds.length });
    } catch (e) { if (l !== luot.current) return; const x = thongBaoLoi(e); if (baoLoi(x)) return; datTb({ loi: true, chu: x }); }
    datDang('');
  }, [phien, di, chuaHieu, baoLoi, datDem]);
  useEffect(() => { datDs([]); datMo(null); void tai(0); }, [tai]);

  async function traLoi(x: TinZalo) {
    const nd = chu.trim(), dau = JSON.stringify([x.dong, x.moc, nd]);
    if (!nd) return datTb({ loi: true, chu: 'Chưa ghi câu trả lời.' });
    if (lan.current.chu !== dau) lan.current = { chu: dau, ma: maLan() };
    datDang('gui'); datTb({ loi: false, chu: '' });
    try {
      const r = await guiTinZalo(phien, { chu: nd, lan: lan.current.ma, traLoi: { dong: x.dong, moc: x.moc } });
      datTin(r.tin);
      if (r.loi.length) datTb({ loi: true, chu: `Chưa gửi được cho ${x.ai}: ${r.loi[0].loi}.` });
      else { if (x.kq === 'Chưa hiểu') datDem({ botHop: true }); datDs(c => c.map(y => (y.dong === x.dong ? { ...y, kq: 'Đã trả lời' } : y))); datMo(null); datChu(''); datTb({ loi: false, chu: `✓ Đã trả lời ${x.ai} qua Zalo.` }); }
    } catch (e) { const t = thongBaoLoi(e); if (!baoLoi(t)) datTb({ loi: true, chu: t }); }
    datDang('');
  }

  return (
    <div>
      <div className="locNhap">
        {!di && <><button type="button" aria-pressed={!chuaHieu} onClick={() => datChuaHieu(false)}>Tất cả tin</button><button type="button" aria-pressed={chuaHieu} onClick={() => datChuaHieu(true)}>Trợ lý chưa hiểu</button></>}
        <button type="button" disabled={!!dang} onClick={() => void tai(0)}>{dang === 'moi' ? 'Đang tải...' : 'Tải lại'}</button>
      </div>
      <p className="mo">{di ? (tatCa ? 'Tin gửi từ web cho cán bộ.' : 'Tin anh/chị đã gửi từ web.') : 'Tin cán bộ nhắn cho trợ lý Zalo. Tin của lãnh đạo không lưu ở đây.'}{soNgay ? ` Giữ ${soNgay} ngày rồi tự xóa.` : ''}{di ? '' : ' Số điện thoại, số căn cước đã được che.'}</p>
      {tb.chu && <p className={tb.loi ? 'loi' : 'xanh'} role={tb.loi ? 'alert' : 'status'}>{tb.chu}</p>}
      <ul className="dsTin">
        {ds.map(x => (
          <li key={x.dong}>
            <div className="dauTin"><b>{x.ai}</b><span className="mo">{x.luc}</span><span className={'nhan ' + (/^Chưa hiểu|Chưa gửi được/.test(x.kq) ? 'n3' : 'n5')}>{x.kq}</span></div>
            {di && <p className="mo">Gửi tới: {x.toi}</p>}
            <p className="chuTin">{!di && x.loai !== 'Chữ' && <span className="mo">[{x.loai}] </span>}{x.chu}</p>
            {!di && (/ số \d+/.test(x.kq) ? <button type="button" className="chuNut" onClick={moGopY}>Mở mục Góp ý</button> : mo?.dong === x.dong ? (
              <div className="nhanhKq truong">
                <label><span>Trả lời {x.ai}</span><textarea rows={3} value={chu} autoFocus maxLength={1500} onChange={e => datChu(e.target.value)} /></label>
                <div className="nut"><button type="button" className="chinh" disabled={!!dang} onClick={() => void traLoi(x)}>{dang === 'gui' ? 'Đang gửi...' : 'Gửi qua Zalo'}</button><button type="button" disabled={dang === 'gui'} onClick={() => datMo(null)}>Hủy</button></div>
              </div>
            ) : <button type="button" className="chuNut" onClick={() => { datMo(x); datChu(''); }}>Trả lời</button>)}
          </li>
        ))}
      </ul>
      {!dang && !tb.loi && !ds.length && <p className="mo">{tiep ? 'Chưa thấy trong phần vừa đọc.' : di ? 'Chưa gửi tin nào.' : chuaHieu ? 'Không có câu nào trợ lý chưa hiểu.' : 'Chưa có tin nào.'}</p>}
      {tiep > 0 && dang !== 'moi' && <button type="button" className="themNk" disabled={!!dang} onClick={() => void tai(tiep)}>{dang === 'them' ? 'Đang tải thêm...' : 'Xem thêm'}</button>}
    </div>
  );
}

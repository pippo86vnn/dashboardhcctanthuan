import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { layNhap, thongBaoLoi } from '@/lib/api';
import { so, vn } from '@/lib/dinhdang';
import type { DanhMuc, DanhSachNhap, DongNhap, GiaTri, Loc, Nguoi } from '@/lib/kieu';
import CapNhatNhanh from './CapNhatNhanh';
import FormHoSo from './FormHoSo';
import TaiMau from './TaiMau';
import TaiTep from './TaiTep';

const LOC: [Loc, string][] = [['mo', 'Chưa xong'], ['cho', 'Chờ trả dân'], ['loi', 'Cần sửa'], ['tatCa', 'Tất cả']];
const lopTT = (t: string) => (/Tồn quá hạn/.test(t) ? 'n1' : /hôm nay/.test(t) ? 'n2' : /chờ trả|Chờ bổ sung/.test(t) ? 'n3' : 'n5');
type Mo = { kieu: 'them'; dau?: GiaTri; so: number } | { kieu: 'sua'; h: DongNhap } | { kieu: 'tep' } | null;

export default function NhapHoSo({ phien, nguoi, daDoi, baoLoi }: { phien: string; nguoi: Nguoi; daDoi: () => void; baoLoi: (t: string) => boolean }) {
  const [K, datK] = useState<DanhSachNhap | null>(null);
  const [dm, datDm] = useState<DanhMuc | null>(null);
  const [toiDa, datToiDa] = useState(3000);
  const [tim, datTim] = useState('');
  const [mo, datMo] = useState<Mo>(null);
  const [nhanh, datNhanh] = useState<{ dong: number; viec: 'coKQ' | 'tra' } | null>(null);
  const [dang, datDang] = useState(true);
  const [tb, datTb] = useState({ loi: false, chu: '' });
  const lan = useRef(0), yc = useRef<{ loc: Loc; tim: string }>({ loc: 'mo', tim: '' }), dau = useRef<HTMLDivElement>(null);
  const nho = useRef<GiaTri>({}); // quầy của hồ sơ gần nhất, điền sẵn cho hồ sơ sau
  const tatCa = nguoi.quyen.nhap === 'tatCa', tap = !!K?.tap;

  const tai = useCallback(async (moi: Partial<{ loc: Loc; tim: string }>, danhMuc = false) => {
    const l = ++lan.current;
    yc.current = { ...yc.current, ...moi };
    datDang(true);
    try {
      const k = await layNhap(phien, { ...yc.current, danhMuc });
      if (l !== lan.current) return;
      datK(k); datNhanh(null);
      if (k.danhMuc) { datDm(k.danhMuc); datToiDa(k.toiDa || 3000); if (k.quay && !nho.current.quay) nho.current = { quay: k.quay }; }
    } catch (e) { if (l !== lan.current) return; const t = thongBaoLoi(e); if (!baoLoi(t)) datTb({ loi: true, chu: t }); }
    datDang(false);
  }, [phien, baoLoi]);
  useEffect(() => { void tai({}, true); }, [tai]);

  const xongViec = (chu: string, m: Mo = null) => { datTb({ loi: false, chu }); datMo(m); dau.current?.scrollIntoView({ block: 'start' }); daDoi(); void tai({}); };
  const daLuu = (d: DongNhap, tiep: GiaTri | null = null) => {
    if (!tatCa) nho.current = { quay: d.gt.quay };
    xongViec(`✓ Đã lưu ${tap ? 'bản tập ' : ''}${d.gt.ma || d.gt.thuTuc}: ${d.trangThai}.`, tiep ? { kieu: 'them', dau: tiep, so: Date.now() } : null);
  };
  const moRa = (m: Mo) => {
    datTb({ loi: false, chu: '' }); datMo(m); dau.current?.scrollIntoView({ block: 'start' });
    if (m && m.kieu !== 'sua') void tai({}); // trang mở qua đêm: biết ngay phiên còn hạn không và lấy lại ngày hôm nay, trước khi gõ
  };

  if (!K || !dm) return <section className="the"><h2>Nhập hồ sơ</h2><p className={tb.loi ? 'loi' : 'mo'} role="status">{tb.chu || 'Đang tải hồ sơ...'}</p>{tb.loi && <button type="button" onClick={() => { datTb({ loi: false, chu: '' }); void tai({}, true); }}>Tải lại</button>}</section>;
  return (
    <>
      <div ref={dau} />
      {K.giaLap && <div className="gia">Đang chạy bằng dữ liệu giả, giả định hôm nay là {vn(K.homNay)}. Hồ sơ nhập lúc này chỉ để tập, ngày nhận không được sau ngày đó.</div>}
      {K.tap ? <div className="gia"><b>Chế độ tập, tới hết ngày {vn(K.tap)}.</b> Hồ sơ nhập lúc này để làm quen: không tính vào số liệu và sẽ được xóa. Từ ngày {vn(K.batDau)} nhập hồ sơ thật.</div>
        : K.batDau && <div className="gia">Hệ thống nhận hồ sơ từ ngày {vn(K.batDau)}. Trước ngày đó chưa lưu được hồ sơ, có thể tải sẵn biểu mẫu Excel.</div>}
      <section className="the" id="dauNhap">
        <h2>Nhập hồ sơ</h2>
        <div className="nut">
          {K.batDau && !tap ? <TaiMau dm={dm} /> : <>
            <button type="button" className="chinh" onClick={() => moRa({ kieu: 'them', dau: nho.current, so: Date.now() })}>+ Thêm hồ sơ</button>
            <button type="button" onClick={() => moRa({ kieu: 'tep' })}>Nhập từ file Excel</button>
          </>}
        </div>
        {tb.chu && <p className={tb.loi ? 'loi' : 'xanh'} role="status">{tb.chu}</p>}
      </section>
      {mo?.kieu === 'them' && <FormHoSo key={`${mo.so} ${K.homNay}`} phien={phien} tap={tap} nguoi={nguoi} dm={dm} homNay={K.homNay} dauTien={mo.dau} daLuu={daLuu} dong={() => datMo(null)} baoLoi={baoLoi} />}
      {mo?.kieu === 'sua' && <FormHoSo key={mo.h.dau} phien={phien} tap={tap} nguoi={nguoi} dm={dm} homNay={K.homNay} goc={mo.h} daLuu={daLuu} daXoa={ten => xongViec(`✓ Đã xóa ${tap ? 'bản tập ' : ''}${ten}.`)} dong={() => datMo(null)} baoLoi={baoLoi} />}
      {mo?.kieu === 'tep' && <TaiTep key={String(tap)} phien={phien} tap={tap} dm={dm} toiDa={toiDa} caMinh={!tatCa} daGhi={() => { daDoi(); void tai({}); }} dong={() => datMo(null)} baoLoi={baoLoi} />}
      <section className="the" id="dsNhap">
        <h2>Hồ sơ {tap && 'tập '}của {tatCa ? 'Trung tâm' : 'tôi'}</h2>
        <div className="locNhap" role="group" aria-label="Lọc hồ sơ">
          {LOC.map(([k, ten]) => <button key={k} type="button" aria-pressed={K.loc === k} onClick={() => void tai({ loc: k })}>{ten} ({so(K.dem[k])})</button>)}
        </div>
        <form className="timNhap" onSubmit={(e: FormEvent) => { e.preventDefault(); void tai({ tim }); }}>
          <input type="search" value={tim} onChange={e => { datTim(e.target.value); if (!e.target.value && yc.current.tim) void tai({ tim: '' }); }} placeholder="Tìm mã, tên, số điện thoại, thủ tục" aria-label="Tìm hồ sơ" maxLength={80} />
          <button disabled={dang}>Tìm</button>
          <button type="button" disabled={dang} onClick={() => void tai({})}>Tải lại</button>
        </form>
        <p className="mo" role="status">{dang ? 'Đang tải...' : K.tong > K.ds.length ? `Hiện ${K.ds.length} trong ${so(K.tong)} hồ sơ. Gõ vào ô tìm để thu hẹp.` : `${so(K.tong)} hồ sơ.`}</p>
        <ul className="dsHs">
          {K.ds.map(h => (
            <li key={h.dong + h.dau}>
              <div className="tt1"><span className={'nhan ' + lopTT(h.trangThai)}>{h.trangThai}</span><span className="hen">{h.gt.hen ? `Hẹn ${h.gt.hen.length === 10 ? vn(h.gt.hen) : h.gt.hen}` : ''}</span></div>
              <div className="tt2"><b>{h.gt.thuTuc || 'Chưa có thủ tục'}</b><span className="mo">{[h.gt.ma || 'Không mã', h.gt.chu, h.gt.sl && `số lượng ${h.gt.sl}`, tatCa && h.gt.canBo].filter(Boolean).join(' · ')}</span>{h.loi && <span className="loi">{h.loi}</span>}</div>
              <div className="nut">
                {!h.xong && h.gt.xuLy !== 'Không tiếp nhận' && <button type="button" className="nhac" onClick={() => datNhanh({ dong: h.dong, viec: 'coKQ' })}>Đã có kết quả</button>}
                {h.xong && !h.gt.tra && <button type="button" className="nhac" onClick={() => datNhanh({ dong: h.dong, viec: 'tra' })}>Đã trả dân</button>}
                <button type="button" onClick={() => moRa({ kieu: 'sua', h })}>Sửa</button>
              </div>
              {nhanh?.dong === h.dong && <CapNhatNhanh key={nhanh.viec + h.dau} viec={nhanh.viec} h={h} dm={dm} homNay={K.homNay} phien={phien} tap={tap} daLuu={d => daLuu(d)} dong={() => datNhanh(null)} baoLoi={baoLoi} />}
            </li>
          ))}
          {!K.ds.length && !dang && <li className="rong">{K.dem.tatCa ? 'Không có hồ sơ nào trong mục này.' : K.batDau && !tap ? 'Chưa có hồ sơ nào.' : 'Chưa có hồ sơ nào. Bấm Thêm hồ sơ hoặc Nhập từ file Excel để bắt đầu.'}</li>}
        </ul>
      </section>
    </>
  );
}

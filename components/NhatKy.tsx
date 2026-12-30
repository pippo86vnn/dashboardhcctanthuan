import { Fragment, useCallback, useEffect, useRef, useState } from 'react';
import { layNhatKy, thongBaoLoi } from '@/lib/api';
import { vn, vnThu } from '@/lib/dinhdang';
import type { DongNK, NhatKy as NK, NhomNK } from '@/lib/kieu';

const NHOM: [NhomNK, string][] = [['', 'Tất cả'], ['hoSo', 'Hồ sơ'], ['dangNhap', 'Đăng nhập'], ['baoCao', 'Báo cáo'], ['zalo', 'Zalo'], ['heThong', 'Hệ thống'], ['loi', 'Chỉ lỗi']];
const LOP = { xong: 'n5', luuY: 'n3', loi: 'n1' } as const;
interface Loc { nhom: NhomNK; tim: string; ngay: string }
const TRONG: Loc = { nhom: '', tim: '', ngay: '' };

/** Nhật ký cho người quản trị: chỉ xem, không sửa, không xóa. */
export default function NhatKy({ phien, baoLoi }: { phien: string; baoLoi: (t: string) => boolean }) {
  const [loc, datLoc] = useState<Loc>(TRONG);
  const [tim, datTim] = useState('');
  const [ngay, datNgay] = useState(''); // đang gõ dở năm thì chưa lọc
  const [ds, datDs] = useState<DongNK[]>([]);
  const [k, datK] = useState<Omit<NK, 'ds'> | null>(null);
  const [dang, datDang] = useState<'' | 'moi' | 'them'>('moi');
  const [loi, datLoi] = useState({ chu: '', duoi: false }); // duoi: lỗi khi bấm Xem thêm, hiện ngay cạnh nút
  const lan = useRef(0);

  const tai = useCallback(async (l: Loc, tiep: NK['tiep']) => {
    const n = ++lan.current;
    datDang(tiep ? 'them' : 'moi'); datLoi({ chu: '', duoi: false });
    try {
      const r = await layNhatKy(phien, { ...l, tiep });
      if (n !== lan.current) return;
      datDs(cu => (tiep ? cu.concat(r.ds) : r.ds));
      datK(cu => ({ tiep: r.tiep, tuNgay: r.tuNgay, homNay: r.homNay, tinhTrang: r.tinhTrang ?? cu?.tinhTrang ?? null }));
    } catch (e) {
      if (n !== lan.current) return;
      const t = thongBaoLoi(e);
      if (baoLoi(t)) return;
      datLoi({ chu: t, duoi: !!tiep });
    }
    datDang('');
  }, [phien, baoLoi]);

  useEffect(() => { void tai(loc, null); }, [tai, loc]);

  const doi = (x: Partial<Loc>) => datLoc(c => ({ ...c, tim: tim.trim(), ...x }));
  const chonNgay = (v: string) => { datNgay(v); if (!v || (k && v >= k.tuNgay && v <= k.homNay)) doi({ ngay: v }); };
  const boLoc = () => { datTim(''); datNgay(''); datLoc(TRONG); };
  const dangLoc = !!(loc.nhom || loc.tim || loc.ngay);

  return (
    <section className="the" aria-busy={!!dang}>
      <h2>Nhật ký</h2>
      <p className="mo ghiChuNk">Chỉ xem, không sửa được. Tên, số điện thoại người dân, số tiền và mật khẩu không được ghi vào đây.</p>
      {k?.tinhTrang && (
        <div className="demTep ttNk">
          {k.tinhTrang.map(x => <div key={x.ten} className={x.xau ? 'xau' : ''}>{x.ten}<b>{x.gt}</b>{x.phu}</div>)}
        </div>
      )}
      <div className="locNhap locNk" role="group" aria-label="Lọc theo loại việc">
        {NHOM.map(([m, ten]) => <button key={m} type="button" aria-pressed={loc.nhom === m} onClick={() => doi({ nhom: m })}>{ten}</button>)}
      </div>
      <form className="timNk" onSubmit={e => { e.preventDefault(); doi({}); }}>
        <input type="search" value={tim} onChange={e => datTim(e.target.value)} maxLength={60} placeholder="Mã lỗi, mã hồ sơ, tên cán bộ" aria-label="Tìm trong nhật ký" />
        <input type="date" value={ngay} min={k?.tuNgay} max={k?.homNay} onChange={e => chonNgay(e.target.value)} aria-label="Xem một ngày" />
        <button className="chinh">Tìm</button>
        {dangLoc ? <button type="button" onClick={boLoc}>Bỏ lọc</button> : <button type="button" disabled={!!dang} onClick={() => void tai(loc, null)}>Tải lại</button>}
      </form>
      {loi.chu && !loi.duoi && <p className="loi" role="alert">{loi.chu}</p>}
      {dang === 'moi' && <p className="mo" role="status">Đang tải nhật ký...</p>}
      {ds.length > 0 && (
        <table id="nk" className={dang === 'moi' ? 'cho' : ''}>
          <thead><tr><th scope="col">Giờ</th><th scope="col">Người làm</th><th scope="col">Việc</th><th scope="col">Kết quả</th></tr></thead>
          <tbody>
            {ds.map((x, i) => (
              <Fragment key={i}>
                {(!i || ds[i - 1].ngay !== x.ngay) && <tr className="ngayNk"><th scope="rowgroup" colSpan={4}>{x.ngay === k?.homNay ? `Hôm nay, ${vn(x.ngay)}` : vnThu(x.ngay)}</th></tr>}
                <tr><td>{x.gio}</td><td>{x.ai}</td><td><b>{x.viec}</b>{x.ct && <span>{x.ct}</span>}</td><td><span className={'nhan ' + LOP[x.loai]}>{x.kq}{x.ma && ` ${x.ma}`}</span></td></tr>
              </Fragment>
            ))}
          </tbody>
        </table>
      )}
      {k && !dang && !loi.chu && (
        <p className="mo cuoiNk">
          {!ds.length ? (k.tiep ? 'Chưa thấy trong phần vừa đọc.' : 'Không có dòng nào.') : k.tiep ? '' : 'Đã hết.'}
          {!k.tiep && ` Trang này xem được từ ngày ${vn(k.tuNgay)}, dòng cũ hơn nằm trong file lưu trữ trên Google Drive.`}
        </p>
      )}
      {loi.chu && loi.duoi && <p className="loi cuoiNk" role="alert">{loi.chu}</p>}
      {k?.tiep && dang !== 'moi' && <button type="button" className="themNk" disabled={!!dang} onClick={() => void tai(loc, k.tiep)}>{dang === 'them' ? 'Đang tải thêm...' : ds.length ? 'Xem thêm' : 'Tìm tiếp'}</button>}
    </section>
  );
}

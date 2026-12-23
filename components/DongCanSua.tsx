import type { DongLoi } from '@/lib/kieu';

export default function DongCanSua({ ds, tong }: { ds: DongLoi[]; tong: number }) {
  if (!tong) return null;
  return (
    <section className="the" id="khLoi">
      <h2>Dòng nhập liệu cần sửa</h2>
      <p className="mo">Có {tong} dòng{tong > ds.length ? `, hiện ${ds.length} dòng đầu` : ''}. Số dòng là số dòng trong trang HoSo của bảng.</p>
      <div className="cuon">
        <table>
          <thead><tr><th className="so">Dòng</th><th>Mã hồ sơ</th><th>Cán bộ</th><th>Cần sửa</th></tr></thead>
          <tbody>{ds.map(x => <tr key={x.dong}><td className="so">{x.dong}</td><td>{x.ma}</td><td>{x.canBo}</td><td>{x.loi}</td></tr>)}</tbody>
        </table>
      </div>
    </section>
  );
}

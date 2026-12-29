import { phanTram, so } from '@/lib/dinhdang';
import type { DongNhom, Nhom } from '@/lib/kieu';

/** [tiêu đề trên máy tính, nhãn gọn trên điện thoại, giá trị, tô đỏ khi] */
const COT: [string, string, (d: DongNhom) => string, ((d: DongNhom) => boolean)?][] = [
  ['Tồn trước', 'Tồn trước', d => so(d.tonDau)],
  ['Tiếp nhận', 'Tiếp nhận', d => so(d.nhan)],
  ['Đã giải quyết', 'Đã xong', d => so(d.xong)],
  ['Quá hạn', 'Quá hạn', d => so(d.quaHan), d => d.quaHan > 0],
  ['Tỷ lệ đúng hạn', 'Đúng hạn', d => (d.xong ? phanTram((100 * d.dungHan) / d.xong) : '-')],
  ['Tồn cuối kỳ', 'Tồn cuối', d => so(d.ton)],
  ['Tồn quá hạn', 'Tồn q.hạn', d => so(d.tonQH), d => d.tonQH > 0],
];
const COT_PHI: (typeof COT)[number] = ['Phí (đồng)', 'Phí (đồng)', d => so(d.phi ?? 0)]; // chỉ có ở tài khoản được xem tiền

export default function BangNhom({ ten, nhom }: { ten: string; nhom: Nhom }) {
  const cot = nhom.tong.phi === null ? COT : [...COT, COT_PHI];
  const dong = (d: DongNhom, tong: boolean) => (
    <tr key={tong ? '__tong' : d.ten} className={tong ? 'tong' : ''}>
      <td>{d.ten}{!!d.nguoi?.length && <small className="mo">{d.nguoi.join(', ')}</small>}</td>
      {cot.map(([dai, gon, gt, xau]) => <td key={dai} className={'so' + (xau?.(d) ? ' xauSo' : '')} data-l={gon}>{gt(d)}</td>)}
    </tr>
  );
  return (
    <section className="the">
      <h2>Theo {ten.toLowerCase()}</h2>
      <div className="cuon">
        <table className="the2">
          <thead><tr><th>{ten}</th>{cot.map(([dai]) => <th key={dai} className="so">{dai}</th>)}</tr></thead>
          <tbody>{nhom.dong.map(d => dong(d, false))}{dong(nhom.tong, true)}</tbody>
        </table>
      </div>
    </section>
  );
}

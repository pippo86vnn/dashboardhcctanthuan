import { so } from '@/lib/dinhdang';
import type { DuLieu } from '@/lib/kieu';

const HINH = [
  'M4 13h4l2 3h4l2-3h4M5 5h14l2 8v6H3v-6l2-8Z',
  'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM8 12l3 3 5-6',
  'M12 3 2 20h20L12 3ZM12 10v4M12 17v.01',
  'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 7v5l3 2',
  'M6 3h9l4 4v14H6V3ZM14 3v5h5M9 13h7M9 17h5',
  'M3 6h18v12H3V6ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
];

export default function TongQuan({ D }: { D: DuLieu }) {
  const c = D.c;
  const o: [string, string, string, string][] = [
    ['Tiếp nhận', so(c.nhan), so(c.nhanCong) + ' qua Cổng DVC', ''],
    ['Đã giải quyết', so(c.xong), so(c.quaHan) + ' quá hạn', ''],
    ['Còn tồn cuối kỳ', so(c.ton), 'trong đó quá hạn ' + so(c.tonQH), c.tonQH > 0 ? ' xau' : ''],
    ['Có kết quả, chờ dân nhận', so(D.choNhan), 'tính đến hôm nay', ' cho'],
    ['Bản sao y, chứng thực', so(D.chungThuc), 'trong kỳ', ''],
  ];
  if (c.phi !== null) o.push(['Phí, lệ phí (đồng)', so(c.phi), 'theo ngày nhận hồ sơ', '']); // máy chủ chỉ gửi số tiền cho lãnh đạo
  return (
    <section className={o.length === 5 ? 'luoi nam' : 'luoi'} id="tongQuan" style={{ marginBottom: 16 }}>
      {o.map(([ten, soLieu, phu, lop], i) => (
        <div key={ten} className={'o' + lop}>
          <div className="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={HINH[i]} /></svg></div>
          <div><h3>{ten}</h3><b>{soLieu}</b><span>{phu}</span></div>
        </div>
      ))}
    </section>
  );
}

import { useState } from 'react';
import { thongBaoLoi } from '@/lib/api';
import { DUONG_DAN } from '@/lib/cauhinh';
import { taoMau } from '@/lib/excel';
import type { DanhMuc } from '@/lib/kieu';

const TEN_TEP = 'Bieu_mau_theo_doi_bao_cao_ho_so_TTHC.xlsx';

/** Tải biểu Excel của Trung tâm, đã điền sẵn quầy, cán bộ và thủ tục đang dùng. */
export default function TaiMau({ dm }: { dm: DanhMuc }) {
  const [dang, datDang] = useState(false);
  const [loi, datLoi] = useState('');
  async function tai() {
    datDang(true); datLoi('');
    try {
      const r = await fetch(`${DUONG_DAN}/mau_nhap_ho_so.xlsx`);
      if (!r.ok) throw new Error('Không tải được file mẫu. Thử lại sau ít phút.');
      const u = URL.createObjectURL(await taoMau(await r.arrayBuffer(), dm)), a = document.createElement('a');
      a.href = u; a.download = TEN_TEP; a.click();
      setTimeout(() => URL.revokeObjectURL(u), 60_000);
    } catch (e) { datLoi(e instanceof TypeError ? 'Không tải được file mẫu. Kiểm tra mạng rồi thử lại.' : thongBaoLoi(e)); }
    datDang(false);
  }
  return <><button type="button" disabled={dang} onClick={() => void tai()}>{dang ? 'Đang tạo file...' : 'Tải biểu mẫu về máy'}</button>{loi && <span className="loi" role="alert">{loi}</span>}</>;
}

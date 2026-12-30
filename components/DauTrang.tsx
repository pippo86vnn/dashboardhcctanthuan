import { DUONG_DAN } from '@/lib/cauhinh';
import { vn } from '@/lib/dinhdang';

export default function DauTrang({ homNay }: { homNay?: string }) {
  return (
    <>
    <header>
      <div className="dau">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="hieu" src={`${DUONG_DAN}/logo.jpg`} width={68} height={68} alt="Logo phường Tân Thuận" />
        <div className="ten">
          <div className="dv">UBND phường Tân Thuận</div>
          <div className="dv2">Trung tâm Phục vụ hành chính công</div>
          <h1>Điều hành hồ sơ thủ tục hành chính</h1>
        </div>
        {homNay && <div className="ngay">Số liệu đến ngày<b>{vn(homNay)}</b></div>}
      </div>
    </header>
    <div className="gia banThu" role="note"><b>BẢN THỬ SUPABASE.</b> Chỉ có dữ liệu giả, không nhập hồ sơ thật. Chưa có: xuất Word, nhắc cán bộ, Zalo, Tin mới, cấp lại mật khẩu.</div>
    </>
  );
}

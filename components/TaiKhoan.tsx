import { useCallback, useEffect, useState } from 'react';
import { dsTaiKhoan, suaTaiKhoan, thongBaoLoi } from '@/lib/api';
import type { TaiKhoan as TK } from '@/lib/kieu';

export default function TaiKhoan({ phien, toi, baoLoi }: { phien: string; toi: string; baoLoi: (t: string) => boolean }) {
  const [ds, datDs] = useState<TK[] | null>(null);
  const [tb, datTb] = useState<{ loi: boolean; chu: string }>({ loi: false, chu: 'Đang tải danh sách...' });
  const [cap, datCap] = useState<{ ten: string; mk: string } | null>(null);
  const [dang, datDang] = useState('');
  const loi = useCallback((e: unknown) => { const t = thongBaoLoi(e); if (!baoLoi(t)) datTb({ loi: true, chu: t }); }, [baoLoi]);

  useEffect(() => { dsTaiKhoan(phien).then(d => { datDs(d); datTb({ loi: false, chu: '' }); }, loi); }, [phien, loi]);

  async function lam(t: TK, viec: 'capLai' | 'khoa' | 'mo') {
    const hoi = { capLai: `Cấp lại mật khẩu cho ${t.hoTen}? Mật khẩu đang dùng sẽ hết hiệu lực ngay.`, khoa: `Khóa tài khoản ${t.hoTen}? Người này sẽ bị đăng xuất ngay.`, mo: `Mở khóa tài khoản ${t.hoTen}?` }[viec];
    if (!window.confirm(hoi)) return;
    datDang(t.ten); datTb({ loi: false, chu: '' }); datCap(null);
    try {
      const k = await suaTaiKhoan(phien, t.ten, viec);
      datDs(k.ds);
      if (k.matKhauTam) datCap({ ten: t.ten, mk: k.matKhauTam }); else datTb({ loi: false, chu: `Đã ${viec === 'khoa' ? 'khóa' : 'mở khóa'} ${t.ten}.` });
    } catch (e) { loi(e); }
    datDang('');
  }

  return (
    <section className="the">
      <h2>Tài khoản</h2>
      <p className="mo">Thêm người, đổi chức vụ hoặc vai trò: sửa trong trang DM_TaiKhoan của Google Sheet rồi chạy buoc11_caiTaiKhoan.</p>
      {cap && <div className="gia" role="status">Mật khẩu tạm của <b>{cap.ten}</b>: <code>{cap.mk}</code>. Gửi riêng cho người dùng. Mật khẩu này chỉ hiện một lần, đăng nhập xong phải đổi.</div>}
      {tb.chu && <p className={tb.loi ? 'loi' : 'mo'} role="status">{tb.chu}</p>}
      {ds && (
        <ul className="dsTk">
          {ds.map(t => (
            <li key={t.ten} className={t.khoa ? 'khoa' : ''}>
              <div><b>{t.hoTen}</b> <span className="mo">{t.ten}</span><br /><span className="mo">{t.vaiTro}{t.chucVu && t.chucVu !== t.vaiTro ? `, ${t.chucVu}` : ''}. {t.matKhau}{t.vao ? `, vào lần cuối ${t.vao}` : ''}</span></div>
              {t.khoa && <span className="nhan n1">Đang khóa</span>}
              {t.ten !== toi && <div className="nut">
                <button type="button" disabled={!!dang} onClick={() => void lam(t, 'capLai')}>{dang === t.ten ? 'Đang làm...' : 'Cấp lại mật khẩu'}</button>
                <button type="button" disabled={!!dang} onClick={() => void lam(t, t.khoa ? 'mo' : 'khoa')}>{t.khoa ? 'Mở khóa' : 'Khóa'}</button>
              </div>}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

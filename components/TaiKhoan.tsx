import { useCallback, useEffect, useRef, useState } from 'react';
import { dsTaiKhoan, suaTaiKhoan, thongBaoLoi } from '@/lib/api';
import type { ChoZalo, TaiKhoan as TK } from '@/lib/kieu';

export default function TaiKhoan({ phien, toi, baoLoi }: { phien: string; toi: string; baoLoi: (t: string) => boolean }) {
  const [ds, datDs] = useState<TK[] | null>(null);
  const [tb, datTb] = useState<{ loi: boolean; chu: string }>({ loi: false, chu: 'Đang tải danh sách...' });
  const [cap, datCap] = useState<{ ten: string; mk: string } | null>(null);
  const [dang, datDang] = useState('');
  const cho = useRef<HTMLDivElement>(null);
  const loi = useCallback((e: unknown) => { const t = thongBaoLoi(e); if (!baoLoi(t)) datTb({ loi: true, chu: t }); }, [baoLoi]);

  useEffect(() => { dsTaiKhoan(phien).then(d => { datDs(d); datTb({ loi: false, chu: '' }); }, loi); }, [phien, loi]);

  useEffect(() => { if (tb.loi || cap) cho.current?.scrollIntoView({ block: 'center' }); }, [tb, cap]); // nút nằm ở cuối danh sách thì vẫn thấy báo lỗi, mật khẩu tạm

  async function taiLai() {
    datDang('taiLai'); datTb({ loi: false, chu: '' });
    try { datDs(await dsTaiKhoan(phien)); } catch (e) { loi(e); }
    datDang('');
  }

  async function xuLyZalo(t: TK, c: ChoZalo, viec: 'duyet' | 'tuChoi') {
    const hoi = viec === 'duyet' ? `Duyệt Zalo "${c.ten}" cho ${t.hoTen}? Tin nhắc hồ sơ sẽ gửi vào Zalo này.${t.zalo?.duoi ? ' Zalo đang dùng sẽ được thay.' : ''}` : `Từ chối Zalo "${c.ten}" đăng ký tên ${t.hoTen}? Hệ thống không nhắn gì cho người đó.`;
    if (!window.confirm(hoi)) return;
    datDang(t.ten); datTb({ loi: false, chu: '' }); datCap(null);
    try { const k = await suaTaiKhoan(phien, t.ten, viec, c.so); datDs(k.ds); datTb({ loi: false, chu: k.bao || '' }); }
    catch (e) { loi(e); dsTaiKhoan(phien).then(datDs, () => {}); } // có thể đã duyệt bằng tin Zalo: lấy lại danh sách
    datDang('');
  }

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

  const cv = (ds || []).filter(t => !t.khoa && t.vaiTro === 'Chuyên viên' && t.zalo), soCho = (ds || []).reduce((n, t) => n + (t.zalo?.cho.length || 0), 0);
  return (
    <section className="the">
      <h2>Tài khoản</h2>
      <p className="mo">Thêm người, đổi chức vụ hoặc vai trò: sửa trong trang DM_TaiKhoan của Google Sheet rồi chạy buoc11_caiTaiKhoan.</p>
      {cv.length > 0 && <div className="tomZalo"><span><b>Zalo:</b> {cv.filter(t => t.zalo?.duoi).length}/{cv.length} chuyên viên đang nhận tin{soCho > 0 && <>, <b>{soCho} đăng ký chờ duyệt</b></>}</span><button type="button" disabled={!!dang} onClick={() => void taiLai()}>{dang === 'taiLai' ? 'Đang tải...' : 'Tải lại'}</button></div>}
      <div ref={cho}>
        {cap && <div className="gia" role="status">Mật khẩu tạm của <b>{cap.ten}</b>: <code>{cap.mk}</code>. Gửi riêng cho người dùng. Mật khẩu này chỉ hiện một lần, đăng nhập xong phải đổi.</div>}
        {tb.chu && <p className={tb.loi ? 'loi' : 'mo'} role="status">{tb.chu}</p>}
      </div>
      {ds && (
        <ul className="dsTk">
          {ds.map(t => (
            <li key={t.ten} className={t.khoa ? 'khoa' : ''}>
              <div><b>{t.hoTen}</b> <span className="mo">{t.ten}</span><br /><span className="mo">{t.vaiTro}{t.chucVu && t.chucVu !== t.vaiTro ? `, ${t.chucVu}` : ''}. {t.matKhau}{t.vao ? `, vào lần cuối ${t.vao}` : ''}</span>{t.zalo && (t.zalo.duoi || !t.khoa) && <><br /><span className="mo">Zalo: {t.zalo.duoi ? `đang nhận tin, ${t.zalo.duoi}` : t.zalo.cho.length ? 'chờ duyệt' : 'chưa đăng ký'}</span></>}</div>
              {t.khoa && <span className="nhan n1">Đang khóa</span>}
              {t.ten !== toi && <div className="nut">
                <button type="button" disabled={!!dang} onClick={() => void lam(t, 'capLai')}>{dang === t.ten ? 'Đang làm...' : 'Cấp lại mật khẩu'}</button>
                <button type="button" disabled={!!dang} onClick={() => void lam(t, t.khoa ? 'mo' : 'khoa')}>{t.khoa ? 'Mở khóa' : 'Khóa'}</button>
              </div>}
              {t.zalo?.cho.map(c => (
                <div className="choZalo" key={c.so}>
                  <p><span className="nhan n2">Chờ duyệt số {c.so}</span> Tên Zalo: <b>{c.ten}</b> <span className="mo">{c.duoi}, đăng ký lúc {c.luc}</span>{!c.duyet && <><br /><span className="mo">{t.chucVu === 'Giám đốc' ? 'Để bật tin: chạy layChatId, chép id vào CHAT_ID_GIAM_DOC trong Script Properties.' : 'Lãnh đạo: chưa bật tin, chờ ý kiến Giám đốc.'}</span></>}</p>
                  <div className="nut">
                    {c.duyet && <button type="button" className="chinh" disabled={!!dang} onClick={() => void xuLyZalo(t, c, 'duyet')}>{dang === t.ten ? 'Đang làm...' : 'Duyệt'}</button>}
                    <button type="button" disabled={!!dang} onClick={() => void xuLyZalo(t, c, 'tuChoi')}>Từ chối</button>
                  </div>
                </div>
              ))}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

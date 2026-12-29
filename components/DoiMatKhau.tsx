import { useState, type FormEvent } from 'react';
import { doiMatKhau, thongBaoLoi } from '@/lib/api';
import type { KetQuaVao } from '@/lib/kieu';

/** batBuoc: lần đầu đăng nhập bằng mật khẩu được cấp. cu: mật khẩu vừa gõ, không bắt gõ lại. */
export default function DoiMatKhau({ phien, ten, cu, batBuoc, xong, huy }: { phien: string; ten: string; cu?: string; batBuoc: boolean; xong: (k: KetQuaVao) => void; huy: () => void }) {
  const [mkCu, datMkCu] = useState('');
  const [moi, datMoi] = useState('');
  const [lai, datLai] = useState('');
  const [hien, datHien] = useState(false);
  const [dang, datDang] = useState(false);
  const [loi, datLoi] = useState('');
  async function gui(e: FormEvent) {
    e.preventDefault();
    if (moi !== lai) { datLoi('Hai lần nhập mật khẩu mới chưa giống nhau.'); return; }
    datDang(true); datLoi('');
    try { xong(await doiMatKhau(phien, cu || mkCu, moi)); } catch (x) { datLoi(thongBaoLoi(x)); datDang(false); }
  }
  const kieu = hien ? 'text' : 'password';
  return (
    <form id="cua" className="the" onSubmit={e => void gui(e)}>
      <h2>Đổi mật khẩu</h2>
      {batBuoc && <p className="mo">Lần đầu đăng nhập, đặt mật khẩu của riêng mình để thay mật khẩu được cấp. Từ lần sau dùng mật khẩu mới.</p>}
      <input type="text" name="username" value={ten} autoComplete="username" readOnly hidden />
      {!cu && <label>Mật khẩu hiện tại<input type={kieu} value={mkCu} onChange={e => datMkCu(e.target.value)} autoComplete="current-password" maxLength={100} required autoFocus /></label>}
      <label>Mật khẩu mới<input type={kieu} value={moi} onChange={e => datMoi(e.target.value)} autoComplete="new-password" minLength={8} maxLength={100} required autoFocus={!!cu} /></label>
      <label>Nhập lại mật khẩu mới<input type={kieu} value={lai} onChange={e => datLai(e.target.value)} autoComplete="new-password" maxLength={100} required /></label>
      <p className="mo">Từ 8 ký tự, có cả chữ và số, không chứa tên đăng nhập.</p>
      <label className="nho"><input type="checkbox" checked={hien} onChange={e => datHien(e.target.checked)} />Hiện mật khẩu</label>
      <button className="chinh" disabled={dang}>{dang ? 'Đang lưu...' : 'Lưu mật khẩu mới'}</button>
      <button type="button" className="phu" onClick={huy}>{batBuoc ? 'Thoát' : 'Để sau'}</button>
      <p className="loi" role="alert">{loi}</p>
    </form>
  );
}

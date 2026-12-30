import { useState } from 'react';

export default function CuaVao({ dangTai, loi, vao }: { dangTai: boolean; loi: string; vao: (ten: string, mk: string) => void }) {
  const [ten, datTen] = useState('');
  const [mk, datMk] = useState('');
  const [hien, datHien] = useState(false);
  return (
    <form id="cua" className="the" onSubmit={e => { e.preventDefault(); if (ten.trim() && mk) vao(ten.trim(), mk); }}>
      <h2>Đăng nhập</h2>
      <label>Tên đăng nhập<input name="username" value={ten} onChange={e => datTen(e.target.value)} autoComplete="username" autoCapitalize="none" autoCorrect="off" spellCheck={false} maxLength={40} required autoFocus /></label>
      <label>Mật khẩu<input name="password" type={hien ? 'text' : 'password'} value={mk} onChange={e => datMk(e.target.value)} autoComplete="current-password" autoCapitalize="none" spellCheck={false} maxLength={100} required /></label>
      <label className="nho"><input type="checkbox" checked={hien} onChange={e => datHien(e.target.checked)} />Hiện mật khẩu</label>
      <button className="chinh" disabled={dangTai}>{dangTai ? 'Đang vào...' : 'Đăng nhập'}</button>
      <p className="loi" role="alert">{loi}</p>
      <p className="mo">Quên mật khẩu: liên hệ người quản trị để cấp lại.</p>
      <p className="mo">Hệ thống có ghi lại việc đăng nhập và thao tác của từng tài khoản để bảo trì.</p>
    </form>
  );
}

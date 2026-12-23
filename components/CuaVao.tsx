import { useState } from 'react';

export default function CuaVao({ dangTai, loi, vao }: { dangTai: boolean; loi: string; vao: (ma: string, nho: boolean) => void }) {
  const [ma, datMa] = useState('');
  const [nho, datNho] = useState(false);
  return (
    <form id="cua" className="the" onSubmit={e => { e.preventDefault(); if (ma.trim()) vao(ma.trim(), nho); }}>
      <h2>Nhập mã truy cập</h2>
      <input value={ma} onChange={e => datMa(e.target.value)} autoComplete="off" autoCapitalize="characters" spellCheck={false} aria-label="Mã truy cập" maxLength={12} autoFocus />
      <label className="nho"><input type="checkbox" checked={nho} onChange={e => datNho(e.target.checked)} />Ghi nhớ mã trên máy này</label>
      <button className="chinh" disabled={dangTai}>{dangTai ? 'Đang mở...' : 'Vào xem'}</button>
      <p className="loi" role="alert">{loi}</p>
    </form>
  );
}

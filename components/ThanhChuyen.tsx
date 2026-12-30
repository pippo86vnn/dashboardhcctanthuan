import type { Nguoi } from '@/lib/kieu';

export type Man = 'soLieu' | 'nhap' | 'zalo' | 'tienIch' | 'taiKhoan' | 'nhatKy';

export default function ThanhChuyen({ nguoi, man, chon, doiMk, thoat }: { nguoi: Nguoi; man: Man; chon: (m: Man) => void; doiMk: () => void; thoat: () => void }) {
  const muc: [Man, string, boolean][] = [['soLieu', 'Số liệu', true], ['nhap', 'Nhập hồ sơ', !!nguoi.quyen.nhap], ['zalo', 'Zalo', !!nguoi.quyen.zalo], ['tienIch', 'Tiện ích', true], ['taiKhoan', 'Tài khoản', nguoi.quyen.taiKhoan], ['nhatKy', 'Nhật ký', !!nguoi.quyen.nhatKy]];
  return (
    <div className="thanh">
      <nav aria-label="Các phần của trang">
        {muc.filter(m => m[2]).map(([k, ten]) => <button key={k} type="button" aria-current={man === k ? 'page' : undefined} onClick={() => chon(k)}>{ten}</button>)}
      </nav>
      <div className="ai">
        <span><b>{nguoi.hoTen}</b>{nguoi.chucVu && nguoi.chucVu !== nguoi.hoTen ? <small>{nguoi.chucVu}</small> : null}</span>
        <button type="button" onClick={doiMk}>Đổi mật khẩu</button>
        <button type="button" onClick={thoat}>Đăng xuất</button>
      </div>
    </div>
  );
}

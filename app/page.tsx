'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import BangNhom from '@/components/BangNhom';
import BieuDo from '@/components/BieuDo';
import BoLoc from '@/components/BoLoc';
import CuaVao from '@/components/CuaVao';
import DauTrang from '@/components/DauTrang';
import DoiMatKhau from '@/components/DoiMatKhau';
import DongCanSua from '@/components/DongCanSua';
import HoSoCanXuLy from '@/components/HoSoCanXuLy';
import NamChiSo from '@/components/NamChiSo';
import NhapHoSo from '@/components/NhapHoSo';
import NhatKy from '@/components/NhatKy';
import TaiKhoan from '@/components/TaiKhoan';
import ThanhChuyen, { type Man } from '@/components/ThanhChuyen';
import TienIch from '@/components/TienIch';
import TongQuan from '@/components/TongQuan';
import Zalo from '@/components/Zalo';
import { dangNhap, dangXuat, guiLoi, hetPhien, layDuLieu, thongBaoLoi } from '@/lib/api';
import { vn } from '@/lib/dinhdang';
import type { DuLieu, KetQuaVao, Nguoi, YeuCau } from '@/lib/kieu';
import { docPhien, luuPhien, xoaPhien } from '@/lib/luuma';

export default function Trang() {
  const [phien, datPhien] = useState('');
  const [nguoi, datNguoi] = useState<Nguoi | null>(null);
  const [doiMk, datDoiMk] = useState<{ batBuoc: boolean; cu: string } | null>(null);
  const [man, datMan] = useState<Man>('soLieu');
  const [daMo, datDaMo] = useState<Partial<Record<Man, boolean>>>({}); // tab đã mở thì giữ lại, chuyển qua lại không mất chữ đang gõ
  const [D, datD] = useState<DuLieu | null>(null);
  const [phong, datPhong] = useState('');
  const [dangTai, datDangTai] = useState(false);
  const [khoiDong, datKhoiDong] = useState(true);
  const [loiCua, datLoiCua] = useState('');
  const [loiTai, datLoiTai] = useState('');
  const [lanTai, datLanTai] = useState(0);
  const [bao, datBao] = useState('');
  const lan = useRef(0), soLieuCu = useRef(false), ycCuoi = useRef<YeuCau>({});

  /** Xóa mọi thứ của người đang dùng khỏi trang, về màn đăng nhập. */
  const veCua = useCallback((loi: string) => {
    lan.current++; xoaPhien(); soLieuCu.current = false; ycCuoi.current = {};
    datPhien(''); datNguoi(null); datDoiMk(null); datMan('soLieu'); datDaMo({}); datD(null); datPhong(''); datDangTai(false); datKhoiDong(false); datLoiTai(''); datBao(''); datLoiCua(loi);
  }, []);
  /** Trả true nếu lỗi là hết phiên và đã đưa về màn đăng nhập. */
  const baoLoi = useCallback((t: string) => { if (!hetPhien(t)) return false; veCua(t); return true; }, [veCua]);

  const tai = useCallback(async (p: string, yc: YeuCau) => {
    const l = ++lan.current;
    datDangTai(true); datLoiTai('');
    try {
      const d = await layDuLieu(p, yc);
      if (l !== lan.current) return;
      luuPhien(p); ycCuoi.current = yc; soLieuCu.current = false;
      datPhien(p); datNguoi(d.nguoi); datD(d); datPhong(yc.phong || ''); datLanTai(l);
    } catch (e) {
      if (l !== lan.current) return;
      const t = thongBaoLoi(e);
      if (baoLoi(t)) return;
      datLoiTai(t);
    }
    datDangTai(false); datKhoiDong(false);
  }, [baoLoi]);

  useEffect(() => { const p = docPhien(); if (p) { datPhien(p); void tai(p, {}); } else datKhoiDong(false); }, [tai]);

  // Trang bị lỗi trên máy người dùng: báo vào nhật ký, mỗi lần mở trang tối đa 5 lỗi, bỏ qua lỗi của tiện ích trình duyệt
  useEffect(() => {
    if (!phien) return;
    let n = 0;
    const bao = (loi: string, nguon: string) => { if (nguon.includes(location.origin) && ++n <= 5) guiLoi(phien, 'trang', loi); };
    const a = (e: ErrorEvent) => bao(`${e.message} (${e.filename.split('/').pop()}:${e.lineno}:${e.colno})`, e.filename);
    const b = (e: PromiseRejectionEvent) => bao(thongBaoLoi(e.reason), String(e.reason?.stack ?? ''));
    window.addEventListener('error', a); window.addEventListener('unhandledrejection', b);
    return () => { window.removeEventListener('error', a); window.removeEventListener('unhandledrejection', b); };
  }, [phien]);

  const vaoXong = (k: KetQuaVao, mk: string) => {
    datPhien(k.phien); datNguoi(k.nguoi); datLoiCua('');
    if (k.phaiDoi) { datDoiMk({ batBuoc: true, cu: mk }); datDangTai(false); return; }
    luuPhien(k.phien); datDoiMk(null); void tai(k.phien, ycCuoi.current);
  };
  async function vao(ten: string, mk: string) {
    datDangTai(true); datLoiCua('');
    try { vaoXong(await dangNhap(ten, mk), mk); } catch (e) { datLoiCua(thongBaoLoi(e)); datDangTai(false); }
  }
  const thoat = () => { if (phien) dangXuat(phien).catch(() => {}); veCua(''); };
  const chon = (m: Man) => {
    datMan(m); datBao('');
    datDaMo(c => ({ ...c, [m]: true }));
    if (m === 'soLieu' && soLieuCu.current && !dangTai) void tai(phien, ycCuoi.current);
  };
  const daDoi = useCallback(() => { soLieuCu.current = true; }, []);

  return (
    <>
      <DauTrang homNay={nguoi && !doiMk ? D?.homNay : undefined} />
      <main>
        {khoiDong ? <p className="dangMo mo" role="status">Đang mở...</p>
          : doiMk && nguoi ? <DoiMatKhau phien={phien} ten={nguoi.ten} cu={doiMk.cu || undefined} batBuoc={doiMk.batBuoc} xong={k => { vaoXong(k, ''); datBao('✓ Đã đổi mật khẩu. Từ lần sau đăng nhập bằng mật khẩu mới.'); }} huy={() => (doiMk.batBuoc ? thoat() : datDoiMk(null))} />
          : !nguoi && !phien ? <CuaVao dangTai={dangTai} loi={loiCua} vao={(t, m) => void vao(t, m)} /> : null}
        {!khoiDong && phien && !doiMk && (
          <div id="app">
            {nguoi && <ThanhChuyen nguoi={nguoi} man={man} chon={chon} doiMk={() => datDoiMk({ batBuoc: false, cu: '' })} thoat={thoat} />}
            {bao && <p className="xanh bao" role="status">{bao}</p>}
            {man === 'soLieu' && !D && (
              <section className="the dangMo"><p className={loiTai ? 'loi' : 'mo'} role="status">{loiTai || 'Đang tính số liệu...'}</p>{loiTai && <button type="button" onClick={() => void tai(phien, {})}>Thử lại</button>}</section>
            )}
            {man === 'soLieu' && D && <>
              {D.giaLap && <div className="gia">Đang chạy bằng dữ liệu giả, giả định hôm nay là {vn(D.homNay)}. Không dùng số này để báo cáo.</div>}
              {D.batDau && <div className="gia">Hệ thống nhận hồ sơ từ ngày {vn(D.batDau)}. {D.tap ? 'Hồ sơ tập không tính vào các số dưới đây.' : 'Trước ngày đó chưa có số liệu.'}</div>}
              <BoLoc D={D} ma={phien} phong={phong} dangTai={dangTai} loiTai={loiTai} tai={yc => void tai(phien, yc)} />
              <TongQuan D={D} />
              <NamChiSo ds={D.chiSo} />
              <HoSoCanXuLy key={lanTai} D={D} ma={phien} />
              <BieuDo x={D.xuHuong} />
              <BangNhom ten="Lĩnh vực" nhom={D.linhVuc} />
              <BangNhom ten="Quầy" nhom={D.quay} />
              <BangNhom ten="Cán bộ" nhom={D.canBo} />
              <DongCanSua ds={D.loi} tong={D.soLoi} />
            </>}
            {daMo.nhap && nguoi && <div hidden={man !== 'nhap'}><NhapHoSo key={nguoi.ten} phien={phien} nguoi={nguoi} daDoi={daDoi} baoLoi={baoLoi} /></div>}
            {daMo.zalo && nguoi?.quyen.zalo && <div hidden={man !== 'zalo'}><Zalo key={nguoi.ten} phien={phien} tatCa={nguoi.quyen.zalo === 'tatCa'} baoLoi={baoLoi} /></div>}
            {daMo.tienIch && nguoi && <div hidden={man !== 'tienIch'}><TienIch key={nguoi.ten} phien={phien} coTinMoi={nguoi.quyen.zalo !== undefined} hien={man === 'tienIch'} baoLoi={baoLoi} /></div>}
            {man === 'taiKhoan' && nguoi?.quyen.taiKhoan && <TaiKhoan phien={phien} toi={nguoi.ten} baoLoi={baoLoi} />}
            {man === 'nhatKy' && nguoi?.quyen.nhatKy && <NhatKy phien={phien} baoLoi={baoLoi} />}
          </div>
        )}
      </main>
    </>
  );
}

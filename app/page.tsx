'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import BangNhom from '@/components/BangNhom';
import BieuDo from '@/components/BieuDo';
import BoLoc from '@/components/BoLoc';
import CuaVao from '@/components/CuaVao';
import DauTrang from '@/components/DauTrang';
import DongCanSua from '@/components/DongCanSua';
import HoSoCanXuLy from '@/components/HoSoCanXuLy';
import NamChiSo from '@/components/NamChiSo';
import TongQuan from '@/components/TongQuan';
import { layDuLieu, thongBaoLoi } from '@/lib/api';
import { vn } from '@/lib/dinhdang';
import type { DuLieu, YeuCau } from '@/lib/kieu';
import { docMa, luuMa, xoaMa } from '@/lib/luuma';

export default function Trang() {
  const [ma, datMa] = useState('');
  const [D, datD] = useState<DuLieu | null>(null);
  const [phong, datPhong] = useState('');
  const [dangTai, datDangTai] = useState(false);
  const [khoiDong, datKhoiDong] = useState(true);
  const [loiCua, datLoiCua] = useState('');
  const [loiTai, datLoiTai] = useState('');
  const [lanTai, datLanTai] = useState(0);
  const lan = useRef(0);

  const tai = useCallback(async (m: string, yc: YeuCau, dangNhap?: { nho: boolean }) => {
    const l = ++lan.current;
    datDangTai(true); datLoiTai(''); datLoiCua('');
    try {
      const d = await layDuLieu(m, yc);
      if (l !== lan.current) return;
      if (dangNhap) { xoaMa(); luuMa(m, dangNhap.nho); }
      datMa(m); datD(d); datPhong(yc.phong || ''); datLanTai(l);
    } catch (e) {
      if (l !== lan.current) return;
      const t = thongBaoLoi(e);
      if (/^Mã truy cập|quá nhiều lần/.test(t)) { xoaMa(); datMa(''); datD(null); }
      datLoiCua(t); datLoiTai(t);
    }
    datDangTai(false); datKhoiDong(false);
  }, []);

  useEffect(() => { const m = docMa(); if (m) void tai(m, {}); else datKhoiDong(false); }, [tai]);

  const doiMa = () => { lan.current++; xoaMa(); datMa(''); datD(null); datPhong(''); datDangTai(false); datLoiCua(''); datLoiTai(''); };

  return (
    <>
      <DauTrang homNay={D?.homNay} />
      <main>
        {!D && (khoiDong ? <p className="dangMo mo" role="status">Đang mở...</p> : <CuaVao dangTai={dangTai} loi={loiCua} vao={(m, nho) => void tai(m, {}, { nho })} />)}
        {D && (
          <div id="app">
            {D.giaLap && <div className="gia">Đang chạy bằng dữ liệu giả, giả định hôm nay là {vn(D.homNay)}. Không dùng số này để báo cáo.</div>}
            <BoLoc D={D} ma={ma} phong={phong} dangTai={dangTai} loiTai={loiTai} tai={yc => void tai(ma, yc)} doiMa={doiMa} />
            <TongQuan D={D} />
            <NamChiSo ds={D.chiSo} />
            <HoSoCanXuLy key={lanTai} D={D} ma={ma} />
            <BieuDo x={D.xuHuong} />
            <BangNhom ten="Lĩnh vực" nhom={D.linhVuc} />
            <BangNhom ten="Cán bộ" nhom={D.canBo} />
            <DongCanSua ds={D.loi} tong={D.soLoi} />
          </div>
        )}
      </main>
    </>
  );
}

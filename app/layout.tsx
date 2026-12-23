import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { DUONG_DAN, TEN_TRANG } from '@/lib/cauhinh';
import './globals.css';

export const metadata: Metadata = {
  title: TEN_TRANG,
  description: 'Trung tâm Phục vụ hành chính công phường Tân Thuận',
  robots: { index: false, follow: false },
  icons: { icon: `${DUONG_DAN}/icon-192.png`, apple: `${DUONG_DAN}/apple-icon.png` },
  appleWebApp: { capable: true, title: 'Hồ sơ TTHC' },
  formatDetection: { telephone: false },
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#0A2F6B' };

export default function KhungTrang({ children }: { children: ReactNode }) {
  return <html lang="vi"><body>{children}</body></html>;
}

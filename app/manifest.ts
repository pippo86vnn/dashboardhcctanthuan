import type { MetadataRoute } from 'next';
import { DUONG_DAN, TEN_TRANG } from '@/lib/cauhinh';

export const dynamic = 'force-static';
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: TEN_TRANG, short_name: 'Hồ sơ TTHC', lang: 'vi', start_url: `${DUONG_DAN}/`, scope: `${DUONG_DAN}/`, display: 'standalone',
    background_color: '#f4f6fa', theme_color: '#0A2F6B',
    icons: [
      { src: `${DUONG_DAN}/icon-192.png`, sizes: '192x192', type: 'image/png' },
      { src: `${DUONG_DAN}/icon-512.png`, sizes: '512x512', type: 'image/png' },
      { src: `${DUONG_DAN}/icon-che-512.png`, sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}

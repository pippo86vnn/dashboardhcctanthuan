import type { NextConfig } from 'next';
import { DUONG_DAN } from './lib/cauhinh';

// Xuất ra trang tĩnh (thư mục out/) để đặt lên GitHub Pages hoặc host bất kỳ
const cauHinh: NextConfig = { output: 'export', basePath: DUONG_DAN, trailingSlash: true, images: { unoptimized: true }, turbopack: { root: __dirname } };
export default cauHinh;

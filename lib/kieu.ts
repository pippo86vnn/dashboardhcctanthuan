export interface YeuCau { tu?: string; den?: string; phong?: string }
export interface ChiSo { ten: string; tyLe: number | null; tu: number; mau: number; donVi: string; mucTieu: number | null }
export interface HoSo { dong: number; ma: string; thuTuc: string; phong: string; canBo: string; hen: string; tre: number; loai: 'Quá hạn' | 'Hôm nay' | 'Sắp đến hạn' }
export interface DongNhom { ten: string; tonDau: number; nhan: number; xong: number; dungHan: number; quaHan: number; ton: number; tonQH: number; phi: number }
export interface Nhom { dong: DongNhom[]; tong: DongNhom }
export interface Diem { moc: string; nhan: number; xong: number }
export interface XuHuong { theoThang: boolean; diem: Diem[] }
export interface DongLoi { dong: number; ma: string; canBo: string; loi: string }
export interface DuLieu {
  tu: string; den: string; homNay: string; luc: string; giaLap: boolean; lanhDao: boolean; phong: string[];
  c: { nhan: number; nhanCong: number; xong: number; quaHan: number; ton: number; tonQH: number; phi: number };
  choNhan: number; chungThuc: number; chiSo: ChiSo[]; canhBao: HoSo[]; soCanhBao: { quaHan: number; homNay: number; sap: number };
  linhVuc: Nhom; canBo: Nhom; xuHuong: XuHuong; loi: DongLoi[]; soLoi: number;
}
export interface KetQuaNhac { luc: string; canBo: string; loiXacNhan: string }
export interface TepWord { ten: string; base64: string }

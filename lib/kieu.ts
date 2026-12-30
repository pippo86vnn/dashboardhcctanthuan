export interface YeuCau { tu?: string; den?: string; phong?: string }
export interface ChiSo { ten: string; tyLe: number | null; tu: number; mau: number; donVi: string; mucTieu: number | null }
export interface HoSo { dong: number; ma: string; thuTuc: string; phong: string; canBo: string; hen: string; tre: number; loai: 'Quá hạn' | 'Hôm nay' | 'Sắp đến hạn' }
/** phi là null khi tài khoản không được xem tổng phí, lệ phí (máy chủ không gửi số). nguoi: tên cán bộ ở quầy đó, chỉ có trong bảng theo quầy. */
export interface DongNhom { ten: string; nguoi?: string[]; tonDau: number; nhan: number; xong: number; dungHan: number; quaHan: number; ton: number; tonQH: number; phi: number | null }
export interface Nhom { dong: DongNhom[]; tong: DongNhom }
export interface Diem { moc: string; nhan: number; xong: number }
export interface XuHuong { theoThang: boolean; diem: Diem[] }
export interface DongLoi { dong: number; ma: string; canBo: string; loi: string }
/** nhatKy: chỉ tài khoản quản trị. Máy chủ bản cũ không gửi quyền này. */
export interface Quyen { tien: boolean; nhac: boolean; word: boolean; nhap: '' | 'minh' | 'tatCa'; taiKhoan: boolean; nhatKy?: boolean; zalo?: '' | 'gui' | 'tatCa'; xoa?: boolean }
export interface Nguoi { ten: string; hoTen: string; chucVu: string; vaiTro: string; quyen: Quyen }
/** batDau: ngày mở nhập hồ sơ khi chưa tới ngày đó, để trống khi đang nhận hồ sơ. tap: ngày cuối được tập nhập, để trống khi không ở chế độ tập (máy chủ bản cũ không gửi ô này). */
export interface DuLieu {
  tu: string; den: string; homNay: string; luc: string; giaLap: boolean; batDau: string; tap?: string; lanhDao: boolean; phong: string[]; nguoi: Nguoi;
  c: { nhan: number; nhanCong: number; xong: number; quaHan: number; ton: number; tonQH: number; phi: number | null };
  choNhan: number; chungThuc: number; chiSo: ChiSo[]; canhBao: HoSo[]; soCanhBao: { quaHan: number; homNay: number; sap: number };
  linhVuc: Nhom; quay: Nhom; canBo: Nhom; xuHuong: XuHuong; loi: DongLoi[]; soLoi: number;
}
export interface KetQuaNhac { luc: string; canBo: string; loiXacNhan: string }
export interface TepWord { ten: string; base64: string }

export interface KetQuaVao { phien: string; nguoi: Nguoi; phaiDoi: boolean }
/** Một đăng ký nhận tin Zalo đang chờ. ten: tên Zalo; duyet: false là chưa được duyệt trên web (lãnh đạo). */
export interface ChoZalo { so: number; ten: string; duoi: string; luc: string; duyet: boolean }
/** zalo.duoi: 4 ký tự cuối của chat id đang nhận tin, để trống khi chưa có. Máy chủ bản cũ không gửi zalo. */
export interface TaiKhoan { ten: string; hoTen: string; chucVu: string; vaiTro: string; khoa: boolean; matKhau: string; vao: string; zalo?: { duoi: string; cho: ChoZalo[] } }

export type NhomNK = '' | 'hoSo' | 'dangNhap' | 'baoCao' | 'zalo' | 'heThong' | 'loi';
/** Một dòng nhật ký. ma: mã lỗi ngắn đã hiện cho cán bộ, để trống nếu không phải lỗi. */
export interface DongNK { ngay: string; gio: string; ai: string; tk: string; viec: string; ct: string; kq: string; loai: 'xong' | 'luuY' | 'loi'; ma: string }
/** tiep: chỗ đọc tiếp cho lần Xem thêm. tinhTrang: chỉ có ở lần tải đầu. */
export interface NhatKy { ds: DongNK[]; tiep: { a: number; b: number } | null; tuNgay: string; homNay: string; tinhTrang: { ten: string; gt: string; phu: string; xau: boolean }[] | null }

/** Tên các ô của một hồ sơ, trùng với COT_KHOA trong Code.js. traKQ: cột "Ngày trả kết quả" của biểu Excel. */
export type O = 'quay' | 'canBo' | 'ma' | 'chu' | 'sdt' | 'thuTuc' | 'linhVuc' | 'sl' | 'hinhThuc' | 'nhan' | 'hen' | 'coKQ' | 'tra' | 'shTP' | 'shKQ' | 'file' | 'phi' | 'thanhToan' | 'xuLy' | 'ghiChu';
export type GiaTri = Partial<Record<O | 'traKQ', string>>;
export interface DongNhap { dong: number; dau: string; gt: Record<O, string>; trangThai: string; xong: boolean; loi: string }
export type Loc = 'mo' | 'cho' | 'loi' | 'tatCa';
export interface DanhMuc { quay: string[]; canBo: string[]; hinhThuc: string[]; shTP: string[]; shKQ: string[]; file: string[]; thanhToan: string[]; xuLy: string[]; thuTuc: string[]; linhVuc: Record<string, string> }
/** quay: quầy ở hồ sơ gần nhất của người đang dùng. */
export interface DanhSachNhap { homNay: string; giaLap: boolean; batDau: string; tap?: string; quay?: string; loc: Loc; dem: Record<Loc, number>; tong: number; ds: DongNhap[]; danhMuc?: DanhMuc; toiDa?: number }

export interface DongTep { so: number; gt: GiaTri }
export interface DemTep { moi: number; capNhat: number; giong: number; loi: number; boSung: number }
export interface XemTep { dem: DemTep; ds: { so: number; ma: string; thuTuc: string; kieu: 'moi' | 'capNhat' | 'giong' | 'loi'; ct: string; bs: string }[] }

/** Danh bạ, mẫu tin để soạn tin Zalo. co: đang nhận tin. gia: còn dữ liệu giả, tin chỉ gửi cho người quản trị. dem: số việc chờ, chỉ quản trị có. */
export interface NguoiNhan { ten: string; chucVu: string; nhom: 'Lãnh đạo' | 'Chuyên viên' | 'Quản trị' | 'Phòng'; co: boolean }
export interface HanMuc { n: number; toiDa: number }
export interface SoanZalo { nguoi: NguoiNhan[]; mau: { ten: string; chu: string }[]; tin: HanMuc; gia: boolean; kyTen: string; soChu: number; mb: number; soNgay: number; dem: { hop: number; gopY: number } | null }
export interface TepGui { ten: string; base64: string }
/** con: người chưa kịp gửi, gọi lại cùng mã lần để gửi tiếp. */
export interface KetQuaGui { xong: string[]; loi: { ten: string; loi: string }[]; con: string[]; tin: HanMuc }
export interface TinZalo { dong: number; moc: number; luc: string; ai: string; toi: string; loai: string; chu: string; kq: string }
export type TtGopY = 'moi' | 'dangLam' | 'xong' | 'khong';
export interface MotGopY { so: number; luc: string; loai: string; ai: string; chu: string; tep: { ten: string; loai: 'anh' | 'tep' | 'thoai' }[]; tt: TtGopY; traLoi: string; xuLy: string }
export interface TinMoi { td: string; nguon: string; ngay: string; link: string }

/** Các việc với file ngay trên trình duyệt. */
export function taiVe(nd: Blob, ten: string) {
  const url = URL.createObjectURL(nd), a = document.createElement('a');
  a.href = url; a.download = ten; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
export const tuBase64 = (s: string, loai: string) => new Blob([Uint8Array.from(atob(s), c => c.charCodeAt(0))], { type: loai });
export const sangBase64 = (t: Blob) => new Promise<string>((ok, hong) => {
  const d = new FileReader();
  d.onload = () => ok(String(d.result).split(',')[1] || '');
  d.onerror = () => hong(new Error('Không đọc được file này. Chọn lại file.'));
  d.readAsDataURL(t);
});
export const dungLuong = (n: number) => (n < 1048576 ? `${Math.max(1, Math.round(n / 1024))} KB` : `${(n / 1048576).toFixed(1).replace('.', ',')} MB`);
export const WORD = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
/** Bỏ ký tự không dùng được trong tên file. */
export const tenTep = (s: string) => s.replace(/[\\/:*?"<>|\u0000-\u001f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 120);

// Gạch chéo: nét dày là đậm, nét mảnh là nhạt. Trang web và ảnh tải về dùng chung.

// Phần ô được tô, từ 0 đến 1. depth = 0 là đỉnh cột: đặc hẳn; càng xuống dưới nét càng mảnh.
export function inkAt(depth: number): number {
  return depth === 0 ? 1 : Math.max(0.25, 0.87 - depth * 0.07)
}

// Biểu đồ 24 cột xếp từ ô vuông. Trang web và ảnh tải về dùng chung.

import { WINDOW_LENGTH } from "./hours"

export const BLOCKS = 10 // cột cao nhất có 10 ô
export const AXIS_HOURS = [0, 3, 6, 9, 12, 15, 18, 21]

// Số ô của một cột: 0 post -> 0 ô, có post thì ít nhất 1 ô, giờ nhiều nhất -> 10 ô.
export function blockCount(count: number, max: number): number {
  return count === 0 ? 0 : Math.max(1, Math.round((count / max) * BLOCKS))
}

// Giờ này có nằm trong khung giờ nên gặp không (tính cả vòng qua nửa đêm).
export function inWindow(hour: number, start: number): boolean {
  return (hour - start + 24) % 24 < WINDOW_LENGTH
}

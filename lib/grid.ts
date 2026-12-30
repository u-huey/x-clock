// Lưới 24 cột x 6 ô: mỗi cột là một giờ, mỗi ô là 10 phút. Trang web và ảnh tải về dùng chung.
// Ô được đánh số từ 0 (00:00) đến 143 (23:50), nên số ô x 10 = số phút tính từ nửa đêm.

import { WINDOW_LENGTH } from "./hours"

export const SLOT_MINUTES = 10
export const SLOTS_PER_HOUR = 60 / SLOT_MINUTES
export const AXIS_HOURS = [0, 3, 6, 9, 12, 15, 18, 21]

// Phần ô được gạch, từ 0 đến 1: càng nhiều post nét càng dày, ô nhiều nhất thì đặc hẳn.
export function inkOf(count: number, max: number): number {
  if (count === 0) return 0
  return count === max ? 1 : 0.15 + (count / max) * 0.7
}

// Giờ này có nằm trong khung giờ nên gặp không (tính cả vòng qua nửa đêm).
export function inWindow(hour: number, start: number): boolean {
  return (hour - start + 24) % 24 < WINDOW_LENGTH
}

// 3 -> ":30"
export function slotLabel(row: number): string {
  return `:${String(row * SLOT_MINUTES).padStart(2, "0")}`
}

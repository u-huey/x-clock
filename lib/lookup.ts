import type { Person, Region } from "./source"

export type Lookup = { person: Person; region: Region | null }

// Trình duyệt hỏi server của mình thay vì hỏi thẳng nguồn, để nhiều người dùng chung một kết quả đã lưu.
export async function lookup(handle: string): Promise<Lookup> {
  const res = await fetch(`/api/lookup/${handle.toLowerCase()}`)
  const data = await res.json().catch(() => null)
  if (!res.ok || !data)
    throw new Error(data?.error ?? "Something went wrong. Try again.")
  return data
}

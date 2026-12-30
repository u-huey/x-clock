// Lấy giờ đăng bài của một người trên X, qua FxTwitter (miễn phí, không chính thức).
// Chỉ thấy post có ảnh hoặc video.

import type { Verified } from "./verified"

const API = "https://api.fxtwitter.com/2/profile"
type Post = {
  id: string
  created_timestamp: number
  author: {
    screen_name: string
    name: string
    description?: string
    avatar_url: string
    verification?: { verified: boolean; type: Verified | null }
  }
}
type Page = { results?: Post[]; cursor?: { bottom?: string | null } }

export type Person = {
  handle: string
  name: string
  bio: string // rỗng nếu họ không viết
  avatar: string
  verified: Verified | null
  timestamps: number[]
}

// Luôn lấy đúng số post này để hai lần tra ra cùng kết quả: số post mỗi trang thay đổi thất thường.
const WANTED_POSTS = 200
const MAX_PAGES = 12
const TRIES = 3

// "https://x.com/levelsio" hoặc "@levelsio" -> "levelsio"; sai thì null.
export function parseHandle(text: string): string | null {
  const handle = text
    .trim()
    .replace(/^https?:\/\/(www\.)?(x|twitter)\.com\//, "")
    .replace(/^@/, "")
    .split(/[/?]/)[0]
  return /^[A-Za-z0-9_]{1,15}$/.test(handle) ? handle : null
}

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms))

// Nguồn này hay lỗi lặt vặt nên phải thử lại vài lần.
async function fetchJson<T>(url: URL, tries = TRIES): Promise<T | null> {
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(10000) })
      if (res.ok) return await res.json()
    } catch {
      /* thử lại */
    }
    await wait(600 * (i + 1))
  }
  return null
}

function fetchPage(handle: string, cursor?: string | null, tries = TRIES) {
  const url = new URL(`${API}/${handle}/media`)
  url.searchParams.set("count", "100")
  if (cursor) url.searchParams.set("cursor", cursor)
  return fetchJson<Page>(url, tries)
}

// Nơi đặt tài khoản theo X, ví dụ "Vietnam" hoặc "South Asia".
// verified = false khi X không xác nhận vị trí (có thể do VPN).
export type Region = { name: string; verified: boolean }

type About = {
  about_account?: { based_in?: string; location_accurate?: boolean }
}

// Không lấy được thì trả null: đây chỉ là gợi ý, không đáng để báo lỗi.
export async function loadRegion(handle: string): Promise<Region | null> {
  const data = await fetchJson<About>(new URL(`${API}/${handle}/about`), 2)
  const about = data?.about_account
  return about?.based_in
    ? { name: about.based_in, verified: about.location_accurate === true }
    : null
}

// false chỉ khi nguồn nói rõ là không có tài khoản này; nguồn lỗi thì coi như có.
async function accountExists(handle: string): Promise<boolean> {
  try {
    const res = await fetch(`${API}/${handle}`, {
      signal: AbortSignal.timeout(10000),
    })
    return res.status !== 404
  } catch {
    return true
  }
}

// timestamps tính bằng giây unix
export async function loadPosts(handle: string): Promise<Person> {
  const posts = new Map<string, Post>()
  let cursor: string | null | undefined

  // Trang đầu hỏng: hỏi xem có tài khoản này không, để gõ sai tên thì khỏi chờ thử lại.
  let first = await fetchPage(handle, null, 1)
  if (!first) {
    if (!(await accountExists(handle)))
      throw new Error(`Couldn't find @${handle}. Check the spelling.`)
    first = await fetchPage(handle)
  }
  if (!first)
    throw new Error("The source is busy right now. Try again in a minute.")

  for (let page = 0; page < MAX_PAGES && posts.size < WANTED_POSTS; page++) {
    const data = page === 0 ? first : await fetchPage(handle, cursor)
    if (!data)
      throw new Error("The source stopped halfway. Try again in a minute.") // thà báo lỗi còn hơn ra giờ sai
    for (const post of data.results ?? []) {
      if (post.author?.screen_name?.toLowerCase() === handle.toLowerCase())
        posts.set(post.id, post)
    }
    cursor = data.cursor?.bottom
    if (!cursor) break
  }

  const list = [...posts.values()]
    .sort((a, b) => b.created_timestamp - a.created_timestamp)
    .slice(0, WANTED_POSTS)
  if (list.length === 0) {
    throw new Error(
      `@${handle} has no public photo or video posts, so there is nothing to count.`
    )
  }
  const { author } = list[0]
  return {
    handle: author.screen_name,
    name: author.name,
    bio: author.description?.trim() ?? "",
    avatar: author.avatar_url,
    verified: author.verification?.verified
      ? (author.verification.type ?? "individual")
      : null,
    timestamps: list.map((p) => p.created_timestamp),
  }
}

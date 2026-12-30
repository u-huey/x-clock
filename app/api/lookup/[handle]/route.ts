import type { Lookup } from "@/lib/lookup"
import { loadPosts, loadRegion, parseHandle } from "@/lib/source"

export const maxDuration = 60 // nguồn hay phải thử lại nên có lúc chậm

// GET /api/lookup/rauchg -> { person, region }
// CDN giữ kết quả 1 giờ cho mọi người. Sau đó, trong 1 ngày, vẫn trả bản cũ ngay và tự lấy bản mới phía sau.
export async function GET(
  _request: Request,
  { params }: RouteContext<"/api/lookup/[handle]">
) {
  const handle = parseHandle((await params).handle)
  if (!handle)
    return Response.json({ error: "Enter an X username." }, { status: 400 })

  try {
    const [person, region] = await Promise.all([
      loadPosts(handle),
      loadRegion(handle),
    ])
    const found: Lookup = { person, region }
    return Response.json(found, {
      headers: {
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
      },
    })
  } catch (cause) {
    const error = cause instanceof Error ? cause.message : "Try again."
    return Response.json({ error }, { status: 502 }) // lỗi thì không lưu
  }
}

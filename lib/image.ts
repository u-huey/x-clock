// Tải ảnh để vẽ lên canvas; lỗi thì trả null.
export function loadImage(url: string): Promise<HTMLImageElement | null> {
  return new Promise((done) => {
    const image = new Image()
    image.crossOrigin = "anonymous" // thiếu dòng này thì không xuất PNG được
    image.onload = () => done(image)
    image.onerror = () => done(null)
    image.src = url
  })
}

export function downloadCanvas(canvas: HTMLCanvasElement, filename: string) {
  canvas.toBlob((blob) => {
    if (!blob) return
    const link = document.createElement("a")
    link.href = URL.createObjectURL(blob)
    link.download = filename
    link.click()
    URL.revokeObjectURL(link.href)
  })
}

import sharp from 'sharp'

const maxBytes = 5 * 1024 * 1024
let active = 0

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params
  if (!/^[a-f0-9-]{36}\.(jpg|png|webp)$/.test(file)) return new Response(null, { status: 404 })
  const backend = process.env.CMS_INTERNAL_API_URL
  const key = process.env.CMS_PUBLIC_API_KEY
  if (!backend || !key) return new Response(null, { status: 503 })
  if (active >= 2) return new Response(null, { status: 503, headers: { 'Retry-After': '2' } })

  active++
  try {
    const url = `${backend.replace(/\/$/, '')}/storage/v1/object/authenticated/cms-featured/${file}`
    const asset = await fetch(url, {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
      cache: 'no-store',
      signal: AbortSignal.timeout(6000),
    })
    if (!asset.ok || !asset.body) {
      await asset.body?.cancel()
      return new Response(null, { status: asset.status < 500 ? 404 : 502 })
    }

    const reader = asset.body.getReader()
    const chunks: Buffer[] = []
    let size = 0
    for (;;) {
      const { value, done } = await reader.read()
      if (done) break
      size += value.byteLength
      if (size > maxBytes) {
        await reader.cancel()
        return new Response(null, { status: 404 })
      }
      chunks.push(Buffer.from(value))
    }
    const image = sharp(Buffer.concat(chunks, size), { limitInputPixels: 24_000_000 })
    const { format } = await image.metadata()
    if (!format || !['jpeg', 'png', 'webp'].includes(format)) return new Response(null, { status: 404 })
    const bytes = await image.rotate().resize(2400, 2400, { fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 86 }).timeout({ seconds: 3 }).toBuffer()
    return new Response(new Uint8Array(bytes), {
      headers: {
        'Content-Type': 'image/webp',
        'X-Content-Type-Options': 'nosniff',
        'Cache-Control': 'public, max-age=60',
      },
    })
  } catch {
    return new Response(null, { status: 404 })
  } finally {
    active--
  }
}

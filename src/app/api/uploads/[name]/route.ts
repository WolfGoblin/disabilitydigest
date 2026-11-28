import { readFile } from 'fs/promises'
import path from 'path'
import { UPLOAD_DIR, CONTENT_TYPES, STORED_NAME_PATTERN } from '@/lib/uploads'

export const dynamic = 'force-dynamic'

export async function GET(_request: Request, { params }: { params: { name: string } }) {
  const { name } = params
  if (!STORED_NAME_PATTERN.test(name)) {
    return new Response('Not found', { status: 404 })
  }

  try {
    const data = await readFile(path.join(UPLOAD_DIR, name))
    const ext = name.split('.').pop() as string
    return new Response(data, {
      headers: {
        'Content-Type': CONTENT_TYPES[ext],
        'Cache-Control': 'public, max-age=31536000, immutable',
        'X-Content-Type-Options': 'nosniff',
      },
    })
  } catch {
    return new Response('Not found', { status: 404 })
  }
}

import { NextResponse } from 'next/server'
import { randomBytes } from 'crypto'
import { mkdir, writeFile } from 'fs/promises'
import path from 'path'
import { getCurrentUser } from '@/lib/auth'
import { UPLOAD_DIR, MAX_UPLOAD_BYTES, detectImageExtension } from '@/lib/uploads'

export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser()
    if (!user || (user.role !== 'ADMIN' && user.role !== 'EDITOR')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    const formData = await request.formData()
    const file = formData.get('file')
    if (!file || typeof file === 'string') {
      return NextResponse.json({ error: 'No image file was provided' }, { status: 400 })
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json({ error: 'Image is too large. Maximum size is 5 MB.' }, { status: 400 })
    }

    const bytes = new Uint8Array(await file.arrayBuffer())
    const ext = detectImageExtension(bytes)
    if (!ext) {
      return NextResponse.json({ error: 'Only JPG, PNG, GIF or WebP images are allowed' }, { status: 400 })
    }

    const storedName = `${randomBytes(16).toString('hex')}.${ext}`
    await mkdir(UPLOAD_DIR, { recursive: true })
    await writeFile(path.join(UPLOAD_DIR, storedName), bytes)

    return NextResponse.json({ success: true, url: `/api/uploads/${storedName}` })
  } catch (error: any) {
    return NextResponse.json({ error: 'Upload failed' }, { status: 500 })
  }
}

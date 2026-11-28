// Browser-side helper for POST /api/media/upload, shared by the featured image picker and the editor.
export const MAX_IMAGE_MB = 5
export const ACCEPTED_IMAGE_TYPES = 'image/jpeg,image/png,image/gif,image/webp'

/** Uploads an image and returns its URL. Throws an Error with a reader-friendly message on failure. */
export async function uploadImageFile(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose an image file (JPG, PNG, GIF or WebP)')
  }
  if (file.size > MAX_IMAGE_MB * 1024 * 1024) {
    throw new Error(`Image is too large. Maximum size is ${MAX_IMAGE_MB} MB.`)
  }

  const formData = new FormData()
  formData.append('file', file)

  let res: Response
  try {
    res = await fetch('/api/media/upload', { method: 'POST', body: formData })
  } catch {
    throw new Error('Connection error while uploading image')
  }

  const data = await res.json().catch(() => ({}))
  if (!res.ok || !data.url) {
    throw new Error(data.error || 'Image upload failed')
  }
  return data.url
}

import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getCurrentUser, isStaff } from '@/lib/auth'

export async function GET(request: Request, { params }: { params: { id: string } }) {
  try {
    const staff = isStaff(await getCurrentUser())
    const article = await db.article.findUnique({
      where: { id: params.id },
      include: {
        author: { select: { id: true, name: true, email: staff } },
        categories: { include: { category: true } },
        tags: { include: { tag: true } },
      },
    })

    // Unpublished articles are hidden from everyone outside the editorial team
    if (!article || (article.status !== 'PUBLISHED' && !staff)) {
      return NextResponse.json({ error: 'Article not found' }, { status: 404 })
    }

    return NextResponse.json({ article })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  try {
    const user = await getCurrentUser()
    if (!user || (user.role !== 'ADMIN' && user.role !== 'EDITOR')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    const body = await request.json()
    const {
      title,
      excerpt,
      content,
      featuredImageUrl,
      featuredImageAlt,
      featuredImageCaption,
      shareImageUrl,
      status,
      categoryIds,
    } = body

    const existing = await db.article.findUnique({ where: { id: params.id }, select: { publishedAt: true } })
    if (!existing) {
      return NextResponse.json({ error: 'Article not found' }, { status: 404 })
    }

    // For optional text fields: undefined leaves the stored value untouched; an empty string clears it
    const optionalText = (value: unknown) =>
      value === undefined ? undefined : (typeof value === 'string' && value.trim()) || null

    const article = await db.article.update({
      where: { id: params.id },
      data: {
        title,
        excerpt: excerpt === undefined ? undefined : excerpt || title,
        body: content,
        featuredImageUrl: optionalText(featuredImageUrl),
        featuredImageAlt,
        featuredImageCaption: optionalText(featuredImageCaption),
        shareImageUrl: optionalText(shareImageUrl),
        status,
        // Keep the original publish date when editing; only stamp it the first time an article goes live
        publishedAt: status === 'PUBLISHED' && !existing.publishedAt ? new Date() : undefined,
      },
    })

    if (categoryIds && Array.isArray(categoryIds)) {
      await db.articleCategory.deleteMany({ where: { articleId: params.id } })
      for (const catId of categoryIds) {
        await db.articleCategory.create({
          data: { articleId: params.id, categoryId: catId },
        })
      }
    }

    return NextResponse.json({ success: true, article })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  try {
    const user = await getCurrentUser()
    if (!user || (user.role !== 'ADMIN' && user.role !== 'EDITOR')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    const article = await db.article.findUnique({ where: { id: params.id }, select: { authorId: true } })
    if (!article) {
      return NextResponse.json({ error: 'Article not found' }, { status: 404 })
    }

    // Admins can delete any article; editors only the ones they wrote
    if (user.role !== 'ADMIN' && article.authorId !== user.id) {
      return NextResponse.json({ error: 'Editors can only delete their own articles' }, { status: 403 })
    }

    await db.article.delete({ where: { id: params.id } })
    return NextResponse.json({ success: true })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

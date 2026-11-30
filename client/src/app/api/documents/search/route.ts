import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { corsPreflight, getRequestUser, withCors } from '@/lib/mobile-auth'

export async function OPTIONS(req: Request) {
  return corsPreflight(req)
}

export async function GET(req: Request) {
  try {
    const user = await getRequestUser(req)
    const { searchParams } = new URL(req.url)
    const query = searchParams.get('q')

    if (!user?.id) {
      return withCors(NextResponse.json({ error: 'Unauthorized' }, { status: 401 }), req)
    }

    if (!query || query.trim().length === 0) {
      return withCors(NextResponse.json({ error: 'Search query is required' }, { status: 400 }), req)
    }

    const documents = await prisma.document.findMany({
      where: {
        userId: user.id,
        isTrash: false,
        title: {
          contains: query,
          mode: 'insensitive',
        },
      },
      orderBy: {
        updatedAt: 'desc',
      },
      select: {
        id: true,
        title: true,
        updatedAt: true,
        userId: true,
        publicAccess: true,
        isArchived: true,
        isTrash: true,
        isFavorite: true,
        type: true,
      },
    })

    return withCors(NextResponse.json(documents), req)
  } catch (error) {
    console.error('Failed to search documents:', error)
    return withCors(NextResponse.json({ error: 'Failed to search documents' }, { status: 500 }), req)
  }
}

import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { corsPreflight, getRequestUser, withCors } from '@/lib/mobile-auth'

export async function OPTIONS(req: Request) {
  return corsPreflight(req)
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getRequestUser(req)
    const { id } = await params

    if (!user?.id) {
      return withCors(NextResponse.json({ error: 'Unauthorized' }, { status: 401 }), req)
    }

    const document = await prisma.document.findUnique({
      where: { id },
      select: { userId: true, isArchived: true },
    })

    if (!document) {
      return withCors(NextResponse.json({ error: 'Document not found' }, { status: 404 }), req)
    }

    if (document.userId !== user.id) {
      return withCors(NextResponse.json({ error: 'Forbidden' }, { status: 403 }), req)
    }

    const updated = await prisma.document.update({
      where: { id },
      data: {
        isArchived: !document.isArchived,
        updatedAt: new Date(),
      },
      select: {
        id: true,
        isArchived: true,
      },
    })

    return withCors(NextResponse.json(updated), req)
  } catch (error) {
    console.error('Failed to toggle archive status:', error)
    return withCors(NextResponse.json({ error: 'Failed to toggle archive status' }, { status: 500 }), req)
  }
}

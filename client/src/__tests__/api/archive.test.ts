import { describe, it, expect, vi, beforeEach } from 'vitest'

// Mock Prisma
vi.mock('@/lib/prisma', () => ({
  prisma: {
    document: {
      findUnique: vi.fn(),
      update: vi.fn(),
    },
  },
}))

// Mock mobile-auth
vi.mock('@/lib/mobile-auth', () => ({
  corsPreflight: vi.fn(),
  getRequestUser: vi.fn(),
  withCors: vi.fn((response) => response),
}))

describe('Archive API', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should require authentication', async () => {
    const { getRequestUser } = await import('@/lib/mobile-auth')
    vi.mocked(getRequestUser).mockResolvedValue(null)

    const { PATCH } = await import('@/app/api/documents/[id]/archive/route')
    const request = new Request('http://localhost/api/documents/doc1/archive', {
      method: 'PATCH',
    })
    const response = await PATCH(request, { params: Promise.resolve({ id: 'doc1' }) })
    const data = await response.json()

    expect(response.status).toBe(401)
    expect(data.error).toBe('Unauthorized')
  })

  it('should check document ownership before archiving', async () => {
    const { getRequestUser } = await import('@/lib/mobile-auth')
    const { prisma } = await import('@/lib/prisma')

    vi.mocked(getRequestUser).mockResolvedValue({ id: 'user1', email: 'test@example.com' })
    vi.mocked(prisma.document.findUnique).mockResolvedValue({
      id: 'doc1',
      userId: 'user2',
      isArchived: false,
      title: 'Test',
      content: Buffer.from(''),
      createdAt: new Date(),
      updatedAt: new Date(),
      publicAccess: 'PRIVATE',
      type: 'TEXT',
      isTrash: false,
      isFavorite: false,
      deletedAt: null,
    })

    const { PATCH } = await import('@/app/api/documents/[id]/archive/route')
    const request = new Request('http://localhost/api/documents/doc1/archive', {
      method: 'PATCH',
    })
    const response = await PATCH(request, { params: Promise.resolve({ id: 'doc1' }) })
    const data = await response.json()

    expect(response.status).toBe(403)
    expect(data.error).toBe('Forbidden')
  })

  it('should toggle archive status', async () => {
    const { getRequestUser } = await import('@/lib/mobile-auth')
    const { prisma } = await import('@/lib/prisma')

    vi.mocked(getRequestUser).mockResolvedValue({ id: 'user1', email: 'test@example.com' })
    vi.mocked(prisma.document.findUnique).mockResolvedValue({
      id: 'doc1',
      userId: 'user1',
      isArchived: false,
      title: 'Test',
      content: Buffer.from(''),
      createdAt: new Date(),
      updatedAt: new Date(),
      publicAccess: 'PRIVATE',
      type: 'TEXT',
      isTrash: false,
      isFavorite: false,
      deletedAt: null,
    })
    vi.mocked(prisma.document.update).mockResolvedValue({
      id: 'doc1',
      isArchived: true,
      userId: 'user1',
      title: 'Test',
      content: Buffer.from(''),
      createdAt: new Date(),
      updatedAt: new Date(),
      publicAccess: 'PRIVATE',
      type: 'TEXT',
      isTrash: false,
      isFavorite: false,
      deletedAt: null,
    })

    const { PATCH } = await import('@/app/api/documents/[id]/archive/route')
    const request = new Request('http://localhost/api/documents/doc1/archive', {
      method: 'PATCH',
    })
    const response = await PATCH(request, { params: Promise.resolve({ id: 'doc1' }) })
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.isArchived).toBe(true)
  })
})

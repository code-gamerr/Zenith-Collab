import { describe, it, expect, vi, beforeEach } from 'vitest'

// Mock Prisma
vi.mock('@/lib/prisma', () => ({
  prisma: {
    document: {
      findMany: vi.fn(),
    },
  },
}))

// Mock mobile-auth
vi.mock('@/lib/mobile-auth', () => ({
  corsPreflight: vi.fn(),
  getRequestUser: vi.fn(),
  withCors: vi.fn((response) => response),
}))

describe('Search API', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should require authentication', async () => {
    const { getRequestUser } = await import('@/lib/mobile-auth')
    vi.mocked(getRequestUser).mockResolvedValue(null)

    const { GET } = await import('@/app/api/documents/search/route')
    const request = new Request('http://localhost/api/documents/search?q=test')
    const response = await GET(request)
    const data = await response.json()

    expect(response.status).toBe(401)
    expect(data.error).toBe('Unauthorized')
  })

  it('should require a search query', async () => {
    const { getRequestUser } = await import('@/lib/mobile-auth')
    vi.mocked(getRequestUser).mockResolvedValue({ id: 'user1', email: 'test@example.com' })

    const { GET } = await import('@/app/api/documents/search/route')
    const request = new Request('http://localhost/api/documents/search?q=')
    const response = await GET(request)
    const data = await response.json()

    expect(response.status).toBe(400)
    expect(data.error).toBe('Search query is required')
  })

  it('should return matching documents', async () => {
    const { getRequestUser } = await import('@/lib/mobile-auth')
    const { prisma } = await import('@/lib/prisma')

    vi.mocked(getRequestUser).mockResolvedValue({ id: 'user1', email: 'test@example.com' })
    vi.mocked(prisma.document.findMany).mockResolvedValue([
      {
        id: 'doc1',
        title: 'Test Document',
        content: Buffer.from(''),
        createdAt: new Date(),
        updatedAt: new Date(),
        userId: 'user1',
        publicAccess: 'PRIVATE',
        isArchived: false,
        isTrash: false,
        isFavorite: false,
        type: 'TEXT',
        deletedAt: null,
      },
    ])

    const { GET } = await import('@/app/api/documents/search/route')
    const request = new Request('http://localhost/api/documents/search?q=test')
    const response = await GET(request)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data).toHaveLength(1)
    expect(data[0].title).toBe('Test Document')
  })
})

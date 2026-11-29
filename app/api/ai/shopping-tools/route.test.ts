import { NextRequest } from 'next/server'
import { describe, expect, it } from 'vitest'
import { GET, POST } from '@/app/api/[...path]/route'

async function search(text: string, context?: Record<string, unknown>) {
  const request = new NextRequest('http://localhost/api/ai/shopping-tools', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-forwarded-for': '198.51.100.20',
    },
    body: JSON.stringify({ action: 'search_products', text, context }),
  })
  const response = await POST(request)
  expect(response.status).toBe(200)
  return response.json()
}

describe('shopping tools category search', () => {
  it('dispatches the request to the shopping tools handler', async () => {
    const response = await GET(new NextRequest('http://localhost/api/ai/shopping-tools'))
    expect(response.status).toBe(405)
    expect(response.headers.get('allow')).toContain('POST')
  })

  it.each([
    ['Do you have speakers?', 'speakers'],
    ['Security cameras', 'security-systems'],
    ['عايز موبايل', 'phones'],
  ])('searches the %s category', async (text, category) => {
    const result = await search(text)
    expect(result.interpreted.category).toBe(category)
  })

  it('switches from a previous monitor context to laptops for the Arabic shorthand لاب', async () => {
    const result = await search('لاب', { category: 'monitors' })
    expect(result.interpreted.category).toBe('laptops')
    expect(result.totalMatching).toBeGreaterThan(0)
    expect(result.products.every((product: { category: string }) => product.category === 'laptops')).toBe(true)
  })

  it('does not turn a category-specific show-all request into an unfiltered search', async () => {
    const result = await search('show all laptops', { category: 'monitors', budget: 1 })
    expect(result.interpreted.category).toBe('laptops')
    expect(result.interpreted.budget).toBeUndefined()
    expect(result.interpreted.cleared).toContain('allExceptCategory')
  })

  it('still clears filters for an explicit all-products request', async () => {
    const result = await search('show all products', { category: 'monitors', budget: 1 })
    expect(result.interpreted.category).toBeUndefined()
    expect(result.interpreted.budget).toBeUndefined()
  })
})

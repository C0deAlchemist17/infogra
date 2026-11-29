import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { askAssistant, validatePcBuild } from './api'

vi.mock('react-native', () => ({ Platform: { OS: 'web' } }))

describe('mobile API error handling', () => {
  let fetchMock: ReturnType<typeof vi.fn>

  beforeEach(() => {
    fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('returns the nested PC build validation object', async () => {
    const validation = {
      overall: 'compatible',
      checks: [],
      totalPrice: 12500,
      itemCount: 1,
      outOfStock: [],
    }
    fetchMock.mockResolvedValue(new Response(JSON.stringify({ validation, products: [] }), { status: 200 }))

    await expect(validatePcBuild({ cpu: 'cpu-1' })).resolves.toEqual(validation)
  })

  it('surfaces failed PC build validation responses', async () => {
    fetchMock.mockResolvedValue(new Response(JSON.stringify({ error: 'Some products no longer exist' }), { status: 400 }))

    await expect(validatePcBuild({ cpu: 'missing' })).rejects.toThrow('Some products no longer exist')
  })

  it('surfaces assistant API failures instead of returning an empty response', async () => {
    fetchMock.mockResolvedValue(new Response(JSON.stringify({ success: false, error: 'rate_limited' }), { status: 429 }))

    await expect(askAssistant({ action: 'search_products', text: 'laptop' })).rejects.toThrow('rate_limited')
  })
})

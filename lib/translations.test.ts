import { describe, it, expect } from 'vitest'
import { t } from '@/lib/translations'

describe('translations', () => {
  it('returns English text for English locale', () => {
    expect(t('en', 'nav.home')).toBe('Home')
    expect(t('en', 'nav.store')).toBe('Store')
    expect(t('en', 'nav.contact')).toBe('Contact')
  })

  it('returns Arabic text for Arabic locale', () => {
    const ar = t('ar', 'nav.home')
    expect(ar).not.toBe('Home')
    expect(ar).toBe('الرئيسية')
  })

  it('falls back to the key when missing', () => {
    expect(t('en', 'nonexistent.key' as never)).toBe('nonexistent.key')
  })
})

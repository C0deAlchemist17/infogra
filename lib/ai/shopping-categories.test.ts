import { describe, expect, it } from 'vitest'
import { detectCatalogCategory, isCatalogShoppingQuery, isCategoryShowAllRequest, isGenericShowAllRequest } from './shopping-categories'

describe('catalog shopping intent', () => {
  it.each([
    ['show me speakers', 'speakers'],
    ['عايز موبايل', 'phones'],
    ['security cameras', 'security-systems'],
    ['وريني كل السماعات البلوتوث', 'speakers'],
  ])('detects %s as %s', (query, category) => {
    expect(detectCatalogCategory(query)).toBe(category)
    expect(isCatalogShoppingQuery(query)).toBe(true)
  })

  it.each([
    ['لاب', 'laptops'],
    ['اللاب', 'laptops'],
    ['لاب توب', 'laptops'],
    ['notebook computer', 'laptops'],
    ['chromebook', 'laptops'],
    ['كرت شاشة', 'graphics-cards'],
    ['بطاقة رسومات', 'graphics-cards'],
    ['شاشات كمبيوتر', 'monitors'],
    ['touchpad', 'spare-parts'],
    ['iPhone', 'phones'],
    ['NVR', 'security-systems'],
    ['bluetooth speaker', 'speakers'],
    ['lap', 'laptops'],
    ['computer screen', 'monitors'],
    ['GPU', 'graphics-cards'],
    ['CPU', 'processors'],
    ['mobo', 'motherboards'],
    ['DDR5', 'ram'],
    ['NVMe', 'storage'],
    ['trackball', 'mice'],
    ['mechanical keyboard', 'keyboards'],
    ['earbuds', 'headsets'],
    ['mesh wifi', 'routers-networking'],
    ['PSU', 'power-supplies'],
    ['PC case', 'cases'],
    ['desktop PC', 'desktops'],
    ['laser printer', 'printers'],
    ['air fryer', 'home-appliances'],
    ['webcam', 'accessories'],
  ])('recognizes the product synonym %s as %s', (query, category) => {
    expect(detectCatalogCategory(query)).toBe(category)
    expect(isCatalogShoppingQuery(query)).toBe(true)
  })

  it('prefers the most specific category phrase over a category word inside it', () => {
    expect(detectCatalogCategory('كرت شاشة RTX 4060')).toBe('graphics-cards')
    expect(detectCatalogCategory('laptop screen')).toBe('laptops')
  })

  it('routes generic availability and known-brand questions to the catalog', () => {
    expect(isCatalogShoppingQuery('What do you have in stock?')).toBe(true)
    expect(isCatalogShoppingQuery('Do you have an iPhone?')).toBe(true)
    expect(isCatalogShoppingQuery('How do I reset my password?')).toBe(false)
  })

  it('keeps category-specific show-all requests scoped to that category', () => {
    expect(isGenericShowAllRequest('show all laptops')).toBe(false)
    expect(isGenericShowAllRequest('show all products')).toBe(true)
    expect(isGenericShowAllRequest('وريني كل الهواتف')).toBe(false)
    expect(isCategoryShowAllRequest('show all laptops')).toBe(true)
    expect(isCategoryShowAllRequest('عايز لابتوبات')).toBe(false)
  })
})

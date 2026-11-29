import { describe, expect, it } from 'vitest'
import { getPcBuilderProducts } from './catalog'

const products = require('../../data/storage/products.json').products as Array<{
  id: string
  name: string
  category: string
  categories?: string[]
}>

describe('PC Builder catalog filtering', () => {
  it('excludes mislabeled accessories and complete systems from component slots', () => {
    const cpus = getPcBuilderProducts(products, 'cpu')
    const motherboards = getPcBuilderProducts(products, 'motherboard')
    const memory = getPcBuilderProducts(products, 'ram')
    const graphicsCards = getPcBuilderProducts(products, 'gpu')
    const storage = getPcBuilderProducts(products, 'storage')
    const powerSupplies = getPcBuilderProducts(products, 'psu')
    const cases = getPcBuilderProducts(products, 'case')

    expect(cpus.some((product) => /thermal grease|food processor|workstation/i.test(product.name))).toBe(false)
    expect(motherboards.some((product) => /CR2032|ready PC|processor/i.test(product.name))).toBe(false)
    expect(memory.some((product) => /laptop|ready PC|workstation/i.test(product.name))).toBe(false)
    expect(graphicsCards.some((product) => /holder|bracket|workstation/i.test(product.name))).toBe(false)
    expect(storage.some((product) => /cable|caddy|adapter/i.test(product.name))).toBe(false)
    expect(powerSupplies.some((product) => /camera|UPS/i.test(product.name))).toBe(false)
    expect(cases.some((product) => /ready PC|workstation/i.test(product.name))).toBe(false)

    expect(cpus.some((product) => /Intel Core i3-4160 Processor/i.test(product.name))).toBe(true)
    expect(motherboards.some((product) => /MSI B450M-A PRO MAX II/i.test(product.name))).toBe(true)
    expect(graphicsCards.some((product) => /MSI GeForce RTX 3060/i.test(product.name))).toBe(true)
    expect(powerSupplies.some((product) => /Corsair RM750e/i.test(product.name))).toBe(true)
  })

  it('uses the cooling catalog and separates CPU coolers from case fans', () => {
    const coolers = getPcBuilderProducts(products, 'cooler')
    const fans = getPcBuilderProducts(products, 'fans')

    expect(coolers.some((product) => /CPU Air Cooler/i.test(product.name))).toBe(true)
    expect(coolers.every((product) => /cooler|aio|heatsink/i.test(product.name))).toBe(true)
    expect(fans.some((product) => /Case Fan/i.test(product.name))).toBe(true)
    expect(fans.every((product) => /case fan|fan kit|chassis fan|system fan/i.test(product.name))).toBe(true)
  })
})

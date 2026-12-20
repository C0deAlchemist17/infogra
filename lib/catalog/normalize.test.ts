import { describe, it, expect } from 'vitest'
import {
  normalizeRam, normalizeStorage, normalizeScreenSize, normalizeBrand,
  normalizeProcessor, normalizeGpu, normalizeNetwork, normalizeOs,
  normalizeCondition, normalizeCapacity, normalizedSpecValue,
} from './normalize'

describe('attribute normalization', () => {
  it('normalizes RAM units equivalently', () => {
    expect(normalizeRam('8 GB')).toBe('8GB')
    expect(normalizeRam('8GB')).toBe('8GB')
    expect(normalizeRam('8GB DDR4')).toBe('8GB')
    expect(normalizeRam('8192MB')).toBe('8GB')
    expect(normalizeRam('16 GB')).toBe('16GB')
    expect(normalizeRam('16384MB')).toBe('16GB')
  })

  it('normalizes storage units equivalently', () => {
    expect(normalizeStorage('512 GB SSD')).toBe('512GB')
    expect(normalizeStorage('512GB')).toBe('512GB')
    expect(normalizeStorage('1TB')).toBe('1024GB')
    expect(normalizeStorage('0.5TB')).toBe('512GB')
    expect(normalizeStorage('2 TB NVMe')).toBe('2048GB')
  })

  it('is idempotent', () => {
    expect(normalizeRam(normalizeRam('8 GB'))).toBe('8GB')
    expect(normalizeStorage(normalizeStorage('1TB'))).toBe('1024GB')
    expect(normalizeGpu(normalizeGpu('RTX 4060'))).toBe('RTX 4060')
  })

  it('normalizes GPU names', () => {
    expect(normalizeGpu('NVIDIA GeForce RTX 4060')).toBe('RTX 4060')
    expect(normalizeGpu('RTX4060')).toBe('RTX 4060')
    expect(normalizeGpu('GeForce GTX 1650')).toBe('GTX 1650')
    expect(normalizeGpu('RX 6600 XT')).toBe('RX 6600 XT')
  })

  it('normalizes processors without merging different models', () => {
    expect(normalizeProcessor('Intel Core i5-12400')).toBe('Core i5-12400')
    expect(normalizeProcessor('i7 13700H')).toBe('Core i7 13700H')
    expect(normalizeProcessor('AMD Ryzen 5 5600')).toContain('5600')
    expect(normalizeProcessor('Core i5-12400')).not.toBe(normalizeProcessor('Core i7-12700'))
  })

  it('normalizes screen sizes', () => {
    expect(normalizeScreenSize('15.6 inch')).toBe('15.6"')
    expect(normalizeScreenSize('17"')).toBe('17"')
    expect(normalizeScreenSize('14 inch FHD')).toBe('14"')
  })

  it('normalizes OS, network, condition, brand', () => {
    expect(normalizeOs('Windows 11 Pro')).toBe('Windows 11')
    expect(normalizeOs('android 13')).toBe('Android')
    expect(normalizeNetwork('5G')).toBe('5G')
    expect(normalizeNetwork('4G LTE')).toBe('4G/LTE')
    expect(normalizeCondition('used')).toBe('Used/Refurbished')
    expect(normalizeCondition('New')).toBe('New')
    expect(normalizeBrand('  samsung   galaxy ')).toBe('Samsung Galaxy')
  })

  it('returns null for missing/invalid values', () => {
    expect(normalizeRam(null)).toBeNull()
    expect(normalizeRam('')).toBeNull()
    expect(normalizeRam('unknown')).toBeNull()
    expect(normalizeStorage('abc')).toBeNull()
    expect(normalizeNetwork('wifi only')).toBeNull()
    expect(normalizedSpecValue('RAM', undefined)).toBeNull()
  })

  it('passes through unknown keys trimmed', () => {
    expect(normalizedSpecValue('Color', '  Space Gray ')).toBe('Space Gray')
    expect(normalizedSpecValue('RAM', '8 GB')).toBe('8GB')
    expect(normalizedSpecValue('Storage', '1TB')).toBe('1024GB')
    expect(normalizedSpecValue('capacity', '512GB')).toBe('512GB')
  })
})

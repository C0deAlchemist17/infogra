import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import React from 'react'
import { WishlistProvider, useWishlist } from '@/lib/store/wishlist-context'

const TestComponent = () => {
  const { items, addItem, removeItem, isInWishlist, totalItems } = useWishlist()
  return (
    <div>
      <span data-testid="total-items">{totalItems}</span>
      <button onClick={() => addItem({ productId: '1', name: 'Test', price: 100, image: '', sku: 'SKU1' })}>Add</button>
      <button onClick={() => removeItem('1')}>Remove</button>
      <span data-testid="in-wishlist">{String(isInWishlist('1'))}</span>
      {items.map((item) => (
        <div key={item.productId} data-testid="wishlist-item">{item.name}</div>
      ))}
    </div>
  )
}

const Wrapper = ({ children }: { children: React.ReactNode }) => (
  <WishlistProvider>{children}</WishlistProvider>
)

describe('Wishlist context', () => {
  beforeEach(() => { localStorage.clear() })
  afterEach(() => { localStorage.clear() })

  it('adds an item and tracks total', () => {
    render(<Wrapper><TestComponent /></Wrapper>)
    fireEvent.click(screen.getByText('Add'))
    expect(screen.getByTestId('total-items').textContent).toBe('1')
    expect(screen.getByTestId('in-wishlist').textContent).toBe('true')
    expect(screen.getByTestId('wishlist-item').textContent).toBe('Test')
  })

  it('does not duplicate items', () => {
    render(<Wrapper><TestComponent /></Wrapper>)
    fireEvent.click(screen.getByText('Add'))
    fireEvent.click(screen.getByText('Add'))
    expect(screen.getByTestId('total-items').textContent).toBe('1')
  })

  it('removes an item', () => {
    render(<Wrapper><TestComponent /></Wrapper>)
    fireEvent.click(screen.getByText('Add'))
    fireEvent.click(screen.getByText('Remove'))
    expect(screen.getByTestId('total-items').textContent).toBe('0')
    expect(screen.getByTestId('in-wishlist').textContent).toBe('false')
  })

  it('persists to localStorage', () => {
    render(<Wrapper><TestComponent /></Wrapper>)
    fireEvent.click(screen.getByText('Add'))
    const saved = JSON.parse(localStorage.getItem('infogra-wishlist') || '[]')
    expect(saved.length).toBe(1)
  })
})

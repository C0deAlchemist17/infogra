import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import React from 'react'
import { CartProvider, useCart } from '@/lib/store/cart-context'

const TestComponent = () => {
  const { items, addItem, removeItem, updateQuantity, totalItems, totalPrice } = useCart()
  return (
    <div>
      <span data-testid="total-items">{totalItems}</span>
      <span data-testid="total-price">{totalPrice}</span>
      <button onClick={() => addItem({ productId: '1', name: 'Test', price: 100, image: '', sku: 'SKU1' })}>Add</button>
      <button onClick={() => removeItem('1')}>Remove</button>
      <button onClick={() => updateQuantity('1', 3)}>Update</button>
      {items.map((item) => (
        <div key={item.productId} data-testid="cart-item">{item.name}</div>
      ))}
    </div>
  )
}

const Wrapper = ({ children }: { children: React.ReactNode }) => (
  <CartProvider>{children}</CartProvider>
)

describe('Cart context', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  afterEach(() => {
    localStorage.clear()
  })

  it('adds an item and updates totals', () => {
    render(<Wrapper><TestComponent /></Wrapper>)
    fireEvent.click(screen.getByText('Add'))
    expect(screen.getByTestId('total-items').textContent).toBe('1')
    expect(screen.getByTestId('cart-item').textContent).toBe('Test')
  })

  it('removes an item', () => {
    render(<Wrapper><TestComponent /></Wrapper>)
    fireEvent.click(screen.getByText('Add'))
    fireEvent.click(screen.getByText('Remove'))
    expect(screen.getByTestId('total-items').textContent).toBe('0')
  })

  it('updates quantity and total price', () => {
    render(<Wrapper><TestComponent /></Wrapper>)
    fireEvent.click(screen.getByText('Add'))
    fireEvent.click(screen.getByText('Update'))
    expect(screen.getByTestId('total-items').textContent).toBe('3')
    expect(screen.getByTestId('total-price').textContent).toBe('300')
  })

  it('persists to localStorage', () => {
    render(<Wrapper><TestComponent /></Wrapper>)
    fireEvent.click(screen.getByText('Add'))
    const saved = JSON.parse(localStorage.getItem('infogra-cart') || '[]')
    expect(saved.length).toBe(1)
    expect(saved[0].name).toBe('Test')
  })
})

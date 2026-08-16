import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export interface CartItem {
  id: number
  title: string
  teacher: string
  price: number
  originalPrice: number
  image: string
  quantity: number
}

export const useCartStore = defineStore('cart', () => {
  const showCart = ref(false)
  const items = ref<CartItem[]>([])
  const couponApplied = ref(false)

  const cartCount = computed(() => items.value.reduce((sum, item) => sum + item.quantity, 0))
  const subtotal = computed(() => items.value.reduce((sum, item) => sum + item.price * item.quantity, 0))
  const originalTotal = computed(() => items.value.reduce((sum, item) => sum + item.originalPrice * item.quantity, 0))
  const savings = computed(() => originalTotal.value - subtotal.value)
  const discount = computed(() => couponApplied.value ? 60 : 0)
  const total = computed(() => Math.max(0, subtotal.value - discount.value))

  function toggleCart(val?: boolean) {
    showCart.value = val ?? !showCart.value
  }

  function addItem(item: Omit<CartItem, 'quantity'>) {
    const existing = items.value.find(i => i.id === item.id)
    if (existing) {
      existing.quantity++
    } else {
      items.value.push({ ...item, quantity: 1 })
    }
  }

  function removeItem(id: number) {
    const index = items.value.findIndex(i => i.id === id)
    if (index > -1) {
      items.value.splice(index, 1)
    }
  }

  function updateQuantity(id: number, quantity: number) {
    const item = items.value.find(i => i.id === id)
    if (item) {
      item.quantity = Math.max(1, quantity)
    }
  }

  function clearCart() {
    items.value = []
    couponApplied.value = false
  }

  function applyCoupon() {
    couponApplied.value = true
  }

  return {
    showCart,
    items,
    cartCount,
    subtotal,
    originalTotal,
    savings,
    discount,
    total,
    couponApplied,
    toggleCart,
    addItem,
    removeItem,
    updateQuantity,
    clearCart,
    applyCoupon
  }
})

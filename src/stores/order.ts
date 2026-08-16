import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import {
  createOrder,
  mockPay,
  fetchOrders,
  type MockOrder
} from '@/services/mockApi'
import { useCartStore } from './cart'

export interface OrderItem {
  courseId: number
  title: string
  price: number
  quantity: number
}

export const useOrderStore = defineStore('order', () => {
  const orders = ref<MockOrder[]>([])
  const currentOrder = ref<MockOrder | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)

  const orderCount = computed(() => orders.value.length)
  const totalSpent = computed(() =>
    orders.value
      .filter(o => o.status === 'paid')
      .reduce((sum, o) => sum + o.payAmount, 0)
  )

  /**
   * 从购物车创建订单
   */
  async function createOrderFromCart(payMethod: string, discountAmount: number = 0) {
    const cartStore = useCartStore()
    loading.value = true
    error.value = null

    try {
      const items: OrderItem[] = cartStore.items.map(item => ({
        courseId: item.id,
        title: item.title,
        price: item.price,
        quantity: item.quantity
      }))

      const totalAmount = cartStore.subtotal

      const res = await createOrder({
        items,
        totalAmount,
        discountAmount,
        payMethod
      })

      if (res.code === 200) {
        currentOrder.value = res.data
        orders.value.unshift(res.data)
        cartStore.clearCart()
        return res.data
      } else {
        error.value = res.message
        return null
      }
    } catch (e) {
      error.value = '创建订单失败'
      return null
    } finally {
      loading.value = false
    }
  }

  /**
   * 直接购买（不经过购物车）
   */
  async function buyNow(courseId: number, title: string, price: number, payMethod: string) {
    loading.value = true
    error.value = null

    try {
      const res = await createOrder({
        items: [{ courseId, title, price, quantity: 1 }],
        totalAmount: price,
        discountAmount: 0,
        payMethod
      })

      if (res.code === 200) {
        currentOrder.value = res.data
        orders.value.unshift(res.data)
        return res.data
      } else {
        error.value = res.message
        return null
      }
    } catch (e) {
      error.value = '创建订单失败'
      return null
    } finally {
      loading.value = false
    }
  }

  /**
   * 模拟支付
   */
  async function pay(orderNo: string, payMethod: string) {
    loading.value = true
    error.value = null

    try {
      const res = await mockPay(orderNo, payMethod)
      if (res.code === 200) {
        const order = orders.value.find(o => o.orderNo === orderNo)
        if (order) {
          order.status = 'paid'
          order.payMethod = payMethod
        }
        return res.data
      }
      return null
    } catch (e) {
      error.value = '支付失败'
      return null
    } finally {
      loading.value = false
    }
  }

  /**
   * 加载订单列表
   */
  async function loadOrders() {
    loading.value = true
    try {
      const res = await fetchOrders()
      if (res.code === 200) {
        orders.value = res.data
      }
    } catch (e) {
      error.value = '加载订单失败'
    } finally {
      loading.value = false
    }
  }

  return {
    orders,
    currentOrder,
    loading,
    error,
    orderCount,
    totalSpent,
    createOrderFromCart,
    buyNow,
    pay,
    loadOrders
  }
})

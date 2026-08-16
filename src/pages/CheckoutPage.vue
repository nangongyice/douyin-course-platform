<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useCartStore } from '@/stores/cart'
import { useOrderStore } from '@/stores/order'
import { storeToRefs } from 'pinia'

const cartStore = useCartStore()
const orderStore = useOrderStore()
const router = useRouter()

const { items, total, couponApplied } = storeToRefs(cartStore)
const { loading } = storeToRefs(orderStore)

const appliedCoupon = ref(false)
const selectedPayment = ref('wechat')
const agreedTerms = ref(true)
const payError = ref<string | null>(null)

const payments = [
  { id: 'wechat', name: '微信支付', desc: '推荐使用微信支付', icon: '💚', badge: '推荐' },
  { id: 'alipay', name: '支付宝支付', desc: '推荐使用支付宝', icon: '💙' },
  { id: 'douyin', name: '抖音支付', desc: '抖音用户专属优惠', icon: '🎵', badge: '独立立减' },
  { id: 'bank', name: '银行卡支付', desc: '支持储蓄卡/信用卡', icon: '💳' }
]

const discountAmount = computed(() => (couponApplied.value ? 60 : 0))

const pay = async () => {
  if (!agreedTerms.value) return
  if (items.value.length === 0) return

  payError.value = null
  const order = await orderStore.createOrderFromCart(
    selectedPayment.value,
    discountAmount.value
  )

  if (order) {
    router.push('/checkout-success')
  } else {
    payError.value = orderStore.error || '支付失败，请重试'
  }
}

const backToCart = () => {
  router.push('/order')
}
</script>

<template>
  <div class="pt-16">
    <div class="container-custom py-8">
      <div class="flex items-center gap-2 text-sm text-brand-text-muted mb-6">
        <router-link to="/" class="hover:text-brand-purple">首页</router-link>
        <span>/</span>
        <router-link to="/order" class="hover:text-brand-purple">购物车</router-link>
        <span>/</span>
        <span class="text-white">订单确认</span>
      </div>

      <div class="flex items-center gap-2 mb-8">
        <span v-for="(step, i) in ['购物车', '订单确认', '支付订单', '支付成功']" :key="step"
          class="flex items-center gap-2"
          :class="i <= 1 ? 'text-brand-purple' : 'text-brand-text-muted'"
        >
          <span class="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold"
            :class="i <= 1 ? 'bg-brand-purple text-white' : 'bg-white/10'"
          >
            {{ i + 1 }}
          </span>
          <span class="text-sm">{{ step }}</span>
          <svg v-if="i < 3" class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M5 12h14M12 5l7 7-7 7"/>
          </svg>
        </span>
        <span class="ml-auto text-xs text-brand-text-muted flex items-center gap-1">
          <svg class="w-4 h-4 text-brand-green" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="12 22 4 16 12 10 20 16 12 22"/><path d="M12 2v10"/>
          </svg>
          所有订单均享受平台安全保障
        </span>
      </div>

      <div class="grid lg:grid-cols-[1fr_380px] gap-8">
        <div class="space-y-6">
          <!-- Course Info -->
          <div class="glass-card p-6 rounded-card">
            <h3 class="font-semibold text-white mb-4 flex items-center gap-2">
              <span class="w-6 h-6 rounded-full bg-brand-purple text-white text-xs flex items-center justify-center">1</span>
              课程信息
            </h3>
            <div class="space-y-4">
              <div 
                v-for="item in items" 
                :key="item.id"
                class="flex gap-4 pb-4 border-b border-brand-border last:border-0 last:pb-0"
              >
                <img :src="item.image" class="w-20 h-14 rounded-lg object-cover" />
                <div class="flex-1">
                  <h4 class="text-white text-sm mb-1">{{ item.title }}</h4>
                  <div class="flex items-center gap-2 text-xs text-brand-text-muted">
                    <span>{{ item.teacher }}</span>
                    <span>{{ item.price >= 300 ? '直播带货' : '实战案例' }}</span>
                  </div>
                </div>
                <div class="text-right">
                  <div class="text-brand-pink font-bold">¥{{ item.price }}</div>
                  <div class="text-xs text-brand-text-muted">x1</div>
                </div>
              </div>
            </div>
          </div>

          <!-- Coupon -->
          <div class="glass-card p-6 rounded-card">
            <h3 class="font-semibold text-white mb-4 flex items-center gap-2">
              <span class="w-6 h-6 rounded-full bg-brand-purple text-white text-xs flex items-center justify-center">2</span>
              优惠信息
            </h3>
            <div class="grid md:grid-cols-2 gap-4">
              <div 
                class="glass-card p-4 rounded-card cursor-pointer transition-all"
                :class="couponApplied ? 'border-brand-green/50 bg-brand-green/5' : 'hover:border-brand-purple/30'"
                @click="!couponApplied && (appliedCoupon = true)"
              >
                <div class="flex items-start gap-3">
                  <div class="w-10 h-10 rounded-lg bg-gradient-to-br from-brand-red to-brand-pink flex items-center justify-center flex-shrink-0">
                    <span class="text-white text-lg font-bold">-¥60</span>
                  </div>
                  <div class="flex-1">
                    <div class="text-white font-medium text-sm mb-1">满600减60 优惠券</div>
                    <div class="text-xs text-brand-text-muted mb-1">有效期至 2024.12.31</div>
                    <div v-if="couponApplied" class="text-xs text-brand-green">已使用</div>
                  </div>
                </div>
              </div>

              <button 
                @click="appliedCoupon = true"
                class="glass-card p-4 rounded-card border-dashed border-brand-border hover:border-brand-purple/30 transition-all flex items-center justify-center gap-2 text-brand-text-muted hover:text-white"
              >
                <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 002 1.61h9.72a2 2 0 002-1.61L23 6H6"/>
                </svg>
                添加优惠券
              </button>
            </div>
          </div>

          <!-- Payment Method -->
          <div class="glass-card p-6 rounded-card">
            <h3 class="font-semibold text-white mb-4 flex items-center gap-2">
              <span class="w-6 h-6 rounded-full bg-brand-purple text-white text-xs flex items-center justify-center">3</span>
              选择支付方式
            </h3>
            <div class="grid md:grid-cols-2 gap-3">
              <label 
                v-for="p in payments" 
                :key="p.id"
                class="glass-card p-4 rounded-card cursor-pointer transition-all flex items-center gap-4"
                :class="selectedPayment === p.id ? 'border-brand-purple/50 bg-brand-purple/5' : 'hover:border-brand-border'"
              >
                <input 
                  type="radio" 
                  name="payment" 
                  :value="p.id" 
                  v-model="selectedPayment"
                  class="sr-only"
                />
                <div class="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center text-xl">{{ p.icon }}</div>
                <div class="flex-1">
                  <div class="flex items-center gap-2">
                    <span class="text-white font-medium">{{ p.name }}</span>
                    <span v-if="p.badge" class="tag bg-brand-pink text-white">{{ p.badge }}</span>
                  </div>
                  <div class="text-xs text-brand-text-muted">{{ p.desc }}</div>
                </div>
                <div 
                  class="w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all"
                  :class="selectedPayment === p.id ? 'border-brand-purple bg-brand-purple' : 'border-brand-border'"
                >
                  <div v-if="selectedPayment === p.id" class="w-2 h-2 bg-white rounded-full"></div>
                </div>
              </label>
            </div>

            <div class="mt-6 flex items-center justify-between text-sm text-brand-text-muted">
              <span>支付遇到问题？</span>
              <button class="text-brand-purple hover:underline">联系在线客服</button>
            </div>
          </div>
        </div>

        <!-- Right Sidebar -->
        <aside class="space-y-6">
          <div class="glass-card p-6 rounded-card sticky top-24">
            <h3 class="font-semibold text-white mb-4">订单结算</h3>

            <div class="space-y-3 mb-4 pb-4 border-b border-brand-border">
              <div 
                v-for="item in items" 
                :key="item.id"
                class="flex items-center justify-between text-sm"
              >
                <span class="text-brand-text-secondary truncate max-w-[200px]">{{ item.title }}</span>
                <span class="text-white">¥{{ item.price }}</span>
              </div>
              <div class="flex items-center justify-between pt-2 border-t border-brand-border">
                <span class="text-brand-text-secondary">课程金额</span>
                <span class="text-white">¥{{ total + (couponApplied ? 60 : 0) }}</span>
              </div>
              <div class="flex items-center justify-between text-sm">
                <span class="text-brand-text-secondary">优惠券</span>
                <span class="text-brand-green">-¥{{ couponApplied ? 60 : 0 }}</span>
              </div>
              <div class="flex items-center justify-between text-sm">
                <span class="text-brand-text-secondary">平台优惠</span>
                <span class="text-white">-¥0</span>
              </div>
            </div>

            <div class="flex items-center justify-between mb-6">
              <span class="text-white font-medium">应付金额</span>
              <span class="text-3xl font-bold text-gradient">¥{{ total }}</span>
            </div>

            <label class="flex items-start gap-2 text-xs text-brand-text-muted mb-4 cursor-pointer">
              <input v-model="agreedTerms" type="checkbox" class="mt-0.5" />
              <span>
                支付即表示同意
                <a href="#" class="text-brand-purple hover:underline">《用户协议》</a>
                和
                <a href="#" class="text-brand-purple hover:underline">《隐私政策》</a>
              </span>
            </label>

            <div v-if="payError" class="mb-3 p-3 bg-brand-red/10 border border-brand-red/30 rounded-lg text-sm text-brand-red">
              {{ payError }}
            </div>

            <button
              @click="pay"
              :disabled="loading || items.length === 0"
              class="w-full btn-cta py-4 text-center text-base disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              <svg v-if="loading" class="w-5 h-5 animate-spin" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="3" stroke-dasharray="60" stroke-linecap="round"/>
              </svg>
              <svg v-else class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/>
              </svg>
              {{ loading ? '支付处理中...' : '立即支付' }}
            </button>

            <div class="mt-6 space-y-3">
              <div class="flex items-center gap-2 text-xs text-brand-text-muted">
                <svg class="w-4 h-4 text-brand-green" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                </svg>
                资金安全
              </div>
              <div class="flex items-center gap-2 text-xs text-brand-text-muted">
                <svg class="w-4 h-4 text-brand-green" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <rect x="4" y="4" width="16" height="16" rx="2"/><path d="M9 9h6v6H9z"/>
                </svg>
                课程保障
              </div>
              <div class="flex items-center gap-2 text-xs text-brand-text-muted">
                <svg class="w-4 h-4 text-brand-green" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/>
                </svg>
                售后无忧
              </div>
              <div class="flex items-center gap-2 text-xs text-brand-text-muted">
                <svg class="w-4 h-4 text-brand-green" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                </svg>
                隐私保护
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  </div>
</template>

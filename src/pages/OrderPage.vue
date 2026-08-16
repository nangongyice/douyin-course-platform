<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useCartStore } from '@/stores/cart'
import { storeToRefs } from 'pinia'
import { courses } from '@/data/courses'

const cartStore = useCartStore()
const router = useRouter()

const { items, total, discount, couponApplied, subtotal } = storeToRefs(cartStore)

const recommendedCourses = computed(() => {
  const cartIds = items.value.map(i => i.id)
  return courses.filter(c => !cartIds.includes(c.id)).slice(0, 4)
})

const toggleCoupon = () => {
  if (!couponApplied.value) {
    cartStore.applyCoupon()
  }
}

const goCheckout = () => {
  if (items.value.length > 0) {
    router.push('/checkout')
  }
}

const goCourses = () => {
  router.push('/courses')
}

const removeItem = (id: number) => cartStore.removeItem(id)
const updateQty = (id: number, qty: number) => cartStore.updateQuantity(id, qty)
</script>

<template>
  <div class="pt-16">
    <div class="container-custom py-8">
      <div class="flex items-center gap-2 text-sm text-brand-text-muted mb-6">
        <router-link to="/" class="hover:text-brand-purple">首页</router-link>
        <span>/</span>
        <span class="text-white">购物车</span>
      </div>

      <h1 class="text-2xl md:text-3xl font-bold text-white mb-2">购物车</h1>
      <p class="text-brand-text-secondary mb-8">已选 <span class="text-brand-purple font-medium">{{ items.length }}</span> 门课程</p>

      <div class="grid lg:grid-cols-[1fr_380px] gap-8">
        <div>
          <div class="flex items-center gap-2 mb-4">
            <span v-for="(step, i) in ['购物车', '订单确认', '支付订单', '支付成功']" :key="step"
              class="flex items-center gap-2"
              :class="i === 0 ? 'text-brand-purple' : 'text-brand-text-muted'"
            >
              <span class="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold"
                :class="i === 0 ? 'bg-brand-purple text-white' : 'bg-white/10'"
              >
                {{ i + 1 }}
              </span>
              <span class="text-sm">{{ step }}</span>
              <svg v-if="i < 3" class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M5 12h14M12 5l7 7-7 7"/>
              </svg>
            </span>
          </div>

          <div v-if="items.length === 0" class="glass-card p-12 rounded-card text-center">
            <svg class="w-20 h-20 mx-auto text-brand-text-muted mb-4 opacity-50" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 002 1.61h9.72a2 2 0 002-1.61L23 6H6"/>
            </svg>
            <h3 class="text-lg text-white mb-2">购物车是空的</h3>
            <p class="text-brand-text-muted mb-6">快去挑选心仪的课程吧</p>
            <button @click="goCourses" class="btn-primary">去逛逛</button>
          </div>

          <div v-else class="space-y-4">
            <div 
              v-for="item in items" 
              :key="item.id"
              class="glass-card p-4 rounded-card flex gap-4"
            >
              <img :src="item.image" :alt="item.title" class="w-32 h-20 rounded-lg object-cover flex-shrink-0" />
              
              <div class="flex-1 min-w-0">
                <h3 class="font-medium text-white mb-1">{{ item.title }}</h3>
                <div class="flex items-center gap-2 text-xs text-brand-text-muted mb-2">
                  <span>{{ item.teacher }}</span>
                  <span class="px-1.5 py-0.5 bg-brand-purple/10 text-brand-purple rounded">{{ item.price >= 300 ? '直播带货' : item.price >= 200 ? '实战案例' : '入门' }}</span>
                  <span>{{ (item.id * 2 + 3) }}人学习</span>
                </div>
                <div class="flex items-center justify-between">
                  <div class="text-brand-pink font-bold text-lg">¥{{ item.price }}</div>
                  <div class="flex items-center gap-3">
                    <button 
                      @click="updateQty(item.id, item.quantity - 1)"
                      class="w-8 h-8 rounded bg-white/10 text-white hover:bg-white/20 transition-colors"
                    >-</button>
                    <span class="text-white w-8 text-center">{{ item.quantity }}</span>
                    <button 
                      @click="updateQty(item.id, item.quantity + 1)"
                      class="w-8 h-8 rounded bg-white/10 text-white hover:bg-white/20 transition-colors"
                    >+</button>
                    <button @click="removeItem(item.id)" class="ml-3 text-brand-text-muted hover:text-brand-red transition-colors">
                      <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/>
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div class="glass-card p-4 rounded-card flex items-center justify-between">
              <div class="flex items-center gap-4">
                <label class="flex items-center gap-2 text-sm text-brand-text-secondary cursor-pointer">
                  <input type="checkbox" class="rounded border-brand-border" checked />
                  全选
                </label>
                <button class="text-sm text-brand-text-secondary hover:text-brand-red transition-colors">删除选中</button>
                <button class="text-sm text-brand-text-secondary hover:text-brand-purple transition-colors">移入收藏</button>
              </div>
              <div class="flex items-center gap-4">
                <span class="text-sm text-brand-text-secondary">已选 {{ items.length }} 门课程</span>
                <span class="text-sm text-brand-text-secondary">合计：</span>
                <span class="text-xl font-bold text-gradient">¥{{ total }}</span>
              </div>
            </div>
          </div>

          <!-- Recommended -->
          <div class="mt-12" v-if="recommendedCourses.length > 0">
            <h3 class="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <span class="text-brand-pink">❤️</span>
              猜你喜欢
            </h3>
            <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div 
                v-for="c in recommendedCourses" 
                :key="c.id"
                @click="router.push(`/course/${c.id}`)"
                class="glass-card rounded-card overflow-hidden cursor-pointer group hover:border-brand-purple/30 transition-all"
              >
                <img :src="c.image" class="w-full h-24 object-cover group-hover:scale-105 transition-transform" />
                <div class="p-2">
                  <h4 class="text-xs text-white line-clamp-1">{{ c.title }}</h4>
                  <div class="text-brand-pink font-bold text-sm mt-1">¥{{ c.price }}</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Right Sidebar -->
        <aside class="space-y-6">
          <div class="glass-card p-6 rounded-card sticky top-24">
            <h3 class="font-semibold text-white mb-4">订单结算</h3>

            <div class="space-y-3 mb-4 pb-4 border-b border-brand-border">
              <div class="flex items-center justify-between text-sm">
                <span class="text-brand-text-secondary">课程金额 ({{ items.length }}门)</span>
                <span class="text-white">¥{{ subtotal }}</span>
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
              <span class="text-brand-text-secondary">应付金额</span>
              <span class="text-2xl font-bold text-gradient">¥{{ total }}</span>
            </div>

            <button 
              @click="goCheckout"
              :disabled="items.length === 0"
              class="w-full btn-cta py-4 text-center text-base disabled:opacity-50"
            >
              去结算 ({{ items.length }})
            </button>

            <div class="mt-6 space-y-3">
              <div class="flex items-center gap-2 text-xs text-brand-text-muted">
                <svg class="w-4 h-4 text-brand-green" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polyline points="20 6 9 17 4 12"/>
                </svg>
                7天无理由退款
              </div>
              <div class="flex items-center gap-2 text-xs text-brand-text-muted">
                <svg class="w-4 h-4 text-brand-green" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polyline points="20 6 9 17 4 12"/>
                </svg>
                课程永久有效
              </div>
              <div class="flex items-center gap-2 text-xs text-brand-text-muted">
                <svg class="w-4 h-4 text-brand-green" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polyline points="20 6 9 17 4 12"/>
                </svg>
                安全支付保障
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  </div>
</template>

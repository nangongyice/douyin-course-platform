<script setup lang="ts">
import type { Course } from '@/data/courses'
import { useCartStore } from '@/stores/cart'
import { useRouter } from 'vue-router'

const props = defineProps<{ course: Course }>()
const cartStore = useCartStore()
const router = useRouter()

const buyNow = () => {
  cartStore.addItem({
    id: props.course.id,
    title: props.course.title,
    teacher: props.course.teacher,
    price: props.course.price,
    originalPrice: props.course.originalPrice,
    image: props.course.image
  })
  router.push('/order')
}

const addToCart = () => {
  cartStore.addItem({
    id: props.course.id,
    title: props.course.title,
    teacher: props.course.teacher,
    price: props.course.price,
    originalPrice: props.course.originalPrice,
    image: props.course.image
  })
  cartStore.toggleCart(true)
}
</script>

<template>
  <div class="glass-card p-6 space-y-4">
    <div class="text-center">
      <div class="text-brand-text-muted line-through text-lg">¥{{ course.originalPrice }}</div>
      <div class="flex items-baseline justify-center gap-2">
        <span class="text-4xl font-bold text-gradient">¥{{ course.price }}</span>
        <span class="text-brand-green text-sm px-2 py-1 bg-brand-green/10 rounded">
          {{ Math.round((1 - course.price / course.originalPrice) * 100) }}%OFF
        </span>
      </div>
      <div class="text-xs text-brand-text-muted mt-1">限时优惠 仅剩 {{ Math.floor(Math.random() * 6 + 1) }}天{{ Math.floor(Math.random() * 24) }}时</div>
    </div>

    <div class="space-y-2 text-sm">
      <div class="flex items-center gap-2 text-brand-text-secondary">
        <svg class="w-4 h-4 text-brand-green" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline points="20 6 9 17 4 12"/>
        </svg>
        购买永久有效
      </div>
      <div class="flex items-center gap-2 text-brand-text-secondary">
        <svg class="w-4 h-4 text-brand-green" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline points="20 6 9 17 4 12"/>
        </svg>
        支持手机 / 电脑 / 平板学习
      </div>
      <div class="flex items-center gap-2 text-brand-text-secondary">
        <svg class="w-4 h-4 text-brand-green" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline points="20 6 9 17 4 12"/>
        </svg>
        配套资料下载
      </div>
      <div class="flex items-center gap-2 text-brand-text-secondary">
        <svg class="w-4 h-4 text-brand-green" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline points="20 6 9 17 4 12"/>
        </svg>
        专属学习社群答疑
      </div>
      <div class="flex items-center gap-2 text-brand-text-secondary">
        <svg class="w-4 h-4 text-brand-green" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline points="20 6 9 17 4 12"/>
        </svg>
        7天无理由退款
      </div>
    </div>

    <button 
      @click="buyNow"
      class="w-full btn-cta py-4 text-center text-lg"
    >
      立即购买
    </button>

    <button 
      @click="addToCart"
      class="w-full btn-secondary py-3 text-center flex items-center justify-center gap-2"
    >
      <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 002 1.61h9.72a2 2 0 002-1.61L23 6H6"/>
      </svg>
      加入购物车
    </button>

    <div class="text-center text-xs text-brand-text-muted">
      已有 <span class="text-brand-purple font-medium">{{ course.students }}</span> 购买学习
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Course } from '@/data/courses'
import { useRouter } from 'vue-router'
import { useCartStore } from '@/stores/cart'

const props = defineProps<{ course: Course }>()
const router = useRouter()
const cartStore = useCartStore()

const goDetail = () => {
  router.push(`/course/${props.course.id}`)
}

const addToCart = (e: Event) => {
  e.stopPropagation()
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

const tagColors: Record<string, string> = {
  'HOT': 'bg-brand-red text-white',
  'NEW': 'bg-brand-green text-white',
  '热销': 'bg-brand-red text-white',
  '推荐': 'bg-brand-purple text-white',
  '精品': 'bg-brand-yellow text-black',
  '限时优惠': 'bg-brand-pink text-white',
  '限时特惠': 'bg-brand-yellow text-black',
  '会员专享': 'bg-gradient-to-r from-brand-yellow to-brand-pink text-black',
  '实战项目': 'bg-brand-red text-white',
  '零基础': 'bg-brand-green text-white'
}
</script>

<template>
  <div 
    class="glass-card glass-card-hover card-glow overflow-hidden cursor-pointer group transition-all duration-300 hover:-translate-y-1"
    @click="goDetail"
  >
    <div class="relative aspect-[16/10] overflow-hidden rounded-t-card">
      <img 
        :src="course.image" 
        :alt="course.title"
        class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
      />
      <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent"></div>
      
      <div class="absolute top-2 left-2 flex gap-1">
        <span 
          v-for="tag in course.tags" 
          :key="tag"
          class="tag"
          :class="tagColors[tag] || 'bg-brand-purple/80 text-white'"
        >
          {{ tag }}
        </span>
      </div>

      <div class="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
        <div class="w-16 h-16 rounded-full bg-white/20 backdrop-blur flex items-center justify-center">
          <svg class="w-8 h-8 text-white ml-1" viewBox="0 0 24 24" fill="currentColor">
            <path d="M8 5v14l11-7z"/>
          </svg>
        </div>
      </div>
    </div>

    <div class="p-4 space-y-3">
      <div>
        <h3 class="font-semibold text-white text-base line-clamp-2 leading-snug group-hover:text-brand-purple transition-colors">
          {{ course.title }}
        </h3>
        <p v-if="course.subtitle" class="text-xs text-brand-text-muted mt-1 line-clamp-1">
          {{ course.subtitle }}
        </p>
      </div>

      <div class="flex items-center gap-2 text-xs text-brand-text-secondary">
        <img :src="course.teacherAvatar" :alt="course.teacher" class="w-5 h-5 rounded-full object-cover" />
        <span>{{ course.teacher }}</span>
      </div>

      <div class="flex items-center gap-3 text-xs text-brand-text-muted">
        <span class="flex items-center gap-1">
          <svg class="w-3 h-3" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
          </svg>
          {{ course.students }}
        </span>
        <span class="flex items-center gap-1">
          <svg class="w-3 h-3 text-brand-yellow" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
          </svg>
          {{ course.rating }}
        </span>
        <span>{{ course.duration || course.videoCount + '课时' }}</span>
      </div>

      <div class="flex items-center justify-between pt-2 border-t border-brand-border">
        <div class="flex items-baseline gap-1">
          <span class="text-xl font-bold text-brand-pink">¥{{ course.price }}</span>
          <span class="text-xs text-brand-text-muted line-through">¥{{ course.originalPrice }}</span>
          <span class="text-xs text-brand-green ml-1">
            {{ Math.round((1 - course.price / course.originalPrice) * 100) }}%OFF
          </span>
        </div>
        <button 
          @click="addToCart"
          class="w-9 h-9 rounded-full bg-brand-purple/20 hover:bg-brand-purple/30 flex items-center justify-center text-brand-purple transition-colors"
        >
          <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 002 1.61h9.72a2 2 0 002-1.61L23 6H6"/>
          </svg>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'

defineProps<{ cartCount: number }>()
defineEmits<{ (e: 'toggle-cart'): void }>()

const router = useRouter()
const route = useRoute()
const searchQuery = ref('')
const scrolled = ref(false)

const navItems = [
  { name: '首页', path: '/' },
  { name: '课程商城', path: '/courses' },
  { name: '学习中心', path: '/learning-center' },
  { name: 'VIP会员', path: '#' },
  { name: '企业培训', path: '#' },
  { name: '讲师入驻', path: '#' }
]

const goTo = (path: string) => {
  if (path !== '#') {
    router.push(path)
  }
}

const onSearch = () => {
  if (searchQuery.value.trim()) {
    router.push({ path: '/courses', query: { q: searchQuery.value } })
  }
}

const handleScroll = () => {
  scrolled.value = window.scrollY > 20
}

onMounted(() => window.addEventListener('scroll', handleScroll))
onUnmounted(() => window.removeEventListener('scroll', handleScroll))
</script>

<template>
  <header class="fixed top-0 left-0 right-0 z-50 transition-all duration-300" :class="scrolled ? 'bg-brand-dark/95 backdrop-blur-xl shadow-lg' : 'bg-transparent'">
    <div class="container-custom">
      <div class="flex items-center justify-between h-16">
        <div class="flex items-center gap-8">
          <router-link to="/" class="flex items-center gap-2 cursor-pointer">
            <div class="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-purple to-brand-blue flex items-center justify-center">
              <svg class="w-5 h-5 text-white" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
              </svg>
            </div>
            <div class="flex flex-col">
              <span class="font-bold text-white text-sm leading-tight">抖音课程交易平台</span>
              <span class="text-[10px] text-brand-text-muted leading-tight">学知识 · 涨技能 · 赢未来</span>
            </div>
          </router-link>
          
          <nav class="hidden lg:flex items-center gap-1">
            <button
              v-for="item in navItems"
              :key="item.name"
              @click="goTo(item.path)"
              class="px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200 hover:text-white"
              :class="route.path === item.path ? 'text-white bg-white/10' : 'text-brand-text-secondary'"
            >
              {{ item.name }}
            </button>
          </nav>
        </div>

        <div class="flex items-center gap-3">
          <div class="hidden md:flex items-center bg-white/5 border border-brand-border rounded-full px-4 py-2 w-64">
            <svg class="w-4 h-4 text-brand-text-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>
            </svg>
            <input
              v-model="searchQuery"
              @keyup.enter="onSearch"
              type="text"
              placeholder="搜索课程或讲师"
              class="bg-transparent ml-2 text-sm text-white placeholder-brand-text-muted outline-none w-full"
            />
          </div>

          <button
            @click="$emit('toggle-cart')"
            class="relative p-2 text-brand-text-secondary hover:text-white transition-colors"
          >
            <svg class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 002 1.61h9.72a2 2 0 002-1.61L23 6H6"/>
            </svg>
            <span
              v-if="cartCount > 0"
              class="absolute -top-1 -right-1 w-5 h-5 bg-brand-pink text-white text-xs rounded-full flex items-center justify-center font-bold"
            >
              {{ cartCount > 99 ? '99+' : cartCount }}
            </span>
          </button>

          <button class="btn-primary !py-2 !px-4 text-sm">
            登录/注册
          </button>
        </div>
      </div>
    </div>
  </header>
</template>

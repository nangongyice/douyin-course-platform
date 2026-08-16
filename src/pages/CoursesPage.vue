<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import CourseCard from '@/components/CourseCard.vue'
import { courses, categories, getCoursesByCategory } from '@/data/courses'

const route = useRoute()
const router = useRouter()

const selectedCategory = ref('all')
const sortBy = ref('recommend')
const priceRange = ref('all')
const courseType = ref('all')
const searchQuery = ref('')
const currentPage = ref(1)
const pageSize = 12

watch(() => route.query.cat, (val) => {
  if (val) selectedCategory.value = val as string
}, { immediate: true })

const filteredCourses = computed(() => {
  let result = [...courses]
  
  if (selectedCategory.value !== 'all') {
    result = getCoursesByCategory(selectedCategory.value)
  }
  
  if (priceRange.value !== 'all') {
    const [min, max] = priceRange.value.split('-').map(v => {
      if (v === '0') return 0
      if (v === '9999') return 99999
      return parseInt(v)
    })
    result = result.filter(c => c.price >= min && c.price <= max)
  }
  
  if (courseType.value === 'series') {
    result = result.filter(c => c.videoCount && c.videoCount > 20)
  } else if (courseType.value === 'single') {
    result = result.filter(c => c.videoCount && c.videoCount <= 10)
  }
  
  if (searchQuery.value) {
    const q = searchQuery.value.toLowerCase()
    result = result.filter(c => 
      c.title.toLowerCase().includes(q) || 
      c.teacher.toLowerCase().includes(q)
    )
  }
  
  switch (sortBy.value) {
    case 'newest':
      result.sort((a, b) => (b.tags.includes('NEW') ? 1 : 0) - (a.tags.includes('NEW') ? 1 : 0))
      break
    case 'students':
      result.sort((a, b) => parseInt(b.students) - parseInt(a.students))
      break
    case 'rating':
      result.sort((a, b) => b.rating - a.rating)
      break
    case 'price-asc':
      result.sort((a, b) => a.price - b.price)
      break
    case 'price-desc':
      result.sort((a, b) => b.price - a.price)
      break
  }
  
  return result
})

const totalPages = computed(() => Math.ceil(filteredCourses.value.length / pageSize))

const paginatedCourses = computed(() => {
  const start = (currentPage.value - 1) * pageSize
  return filteredCourses.value.slice(start, start + pageSize)
})

const priceRanges = [
  { id: 'all', name: '全部价格' },
  { id: '0-99', name: '¥0 - ¥99' },
  { id: '100-299', name: '¥100 - ¥299' },
  { id: '300-499', name: '¥300 - ¥499' },
  { id: '500-9999', name: '¥500 以上' }
]

const sortOptions = [
  { id: 'recommend', name: '综合排序' },
  { id: 'newest', name: '最新上架' },
  { id: 'students', name: '销量最高' },
  { id: 'rating', name: '评分最高' },
  { id: 'price-asc', name: '价格从低到高' },
  { id: 'price-desc', name: '价格从高到低' }
]

const total = computed(() => filteredCourses.value.length)

const selectCategory = (id: string) => {
  selectedCategory.value = id
  currentPage.value = 1
}

const resetFilters = () => {
  selectedCategory.value = 'all'
  priceRange.value = 'all'
  courseType.value = 'all'
  searchQuery.value = ''
  currentPage.value = 1
}

const goPage = (page: number) => {
  currentPage.value = Math.max(1, Math.min(totalPages.value, page))
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

onMounted(() => {
  if (route.query.q) {
    searchQuery.value = route.query.q as string
  }
})
</script>

<template>
  <div class="pt-16">
    <div class="container-custom py-8">
      <div class="flex items-center gap-2 text-sm text-brand-text-muted mb-4">
        <router-link to="/" class="hover:text-brand-purple">首页</router-link>
        <span>/</span>
        <span class="text-white">课程商城</span>
      </div>

      <div class="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <h1 class="text-3xl md:text-4xl font-bold text-white mb-2">课程商城</h1>
          <p class="text-brand-text-secondary">精选优质课程，助你快速成长</p>
        </div>
        <button class="btn-primary !py-2 text-sm" @click="router.push('/courses')">
          查看学习路径 →
        </button>
      </div>
    </div>

    <div class="container-custom pb-16">
      <div class="flex gap-6">
        <!-- Sidebar -->
        <aside class="w-64 flex-shrink-0 hidden lg:block">
          <div class="glass-card p-4 rounded-card space-y-6">
            <div>
              <h3 class="font-semibold text-white mb-3 flex items-center gap-2">
                <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M3 6h18M6 12h12M9 18h6"/>
                </svg>
                课程分类
              </h3>
              <ul class="space-y-1">
                <li v-for="cat in categories" :key="cat.id">
                  <button 
                    @click="selectCategory(cat.id)"
                    class="w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-all"
                    :class="selectedCategory === cat.id ? 'bg-brand-purple/20 text-brand-purple' : 'text-brand-text-secondary hover:bg-white/5 hover:text-white'"
                  >
                    <span class="flex items-center gap-2">
                      <span>{{ cat.icon }}</span>
                      <span>{{ cat.name }}</span>
                    </span>
                    <span class="text-xs text-brand-text-muted">{{ cat.count }}</span>
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h3 class="font-semibold text-white mb-3 flex items-center gap-2">
                <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M12 2v20M5 9l7-7 7 7M5 15l7 7 7-7"/>
                </svg>
                价格区间
              </h3>
              <ul class="space-y-1">
                <li v-for="price in priceRanges" :key="price.id">
                  <button 
                    @click="priceRange = price.id"
                    class="w-full flex items-center px-3 py-2 rounded-lg text-sm transition-all"
                    :class="priceRange === price.id ? 'bg-brand-purple/20 text-brand-purple' : 'text-brand-text-secondary hover:bg-white/5 hover:text-white'"
                  >
                    {{ price.name }}
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h3 class="font-semibold text-white mb-3 flex items-center gap-2">
                <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <rect x="3" y="3" width="18" height="18" rx="2"/>
                </svg>
                课程类型
              </h3>
              <ul class="space-y-1">
                <li v-for="type in [{id:'all',name:'全部类型'},{id:'series',name:'系列课'},{id:'single',name:'单课'}]" :key="type.id">
                  <button 
                    @click="courseType = type.id"
                    class="w-full flex items-center px-3 py-2 rounded-lg text-sm transition-all"
                    :class="courseType === type.id ? 'bg-brand-purple/20 text-brand-purple' : 'text-brand-text-secondary hover:bg-white/5 hover:text-white'"
                  >
                    {{ type.name }}
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h3 class="font-semibold text-white mb-3 flex items-center gap-2">
                <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>
                </svg>
                其他筛选
              </h3>
              <div class="space-y-2">
                <select class="w-full bg-brand-dark border border-brand-border rounded-lg px-3 py-2 text-sm text-brand-text-secondary">
                  <option>综合排序</option>
                  <option>课程时长</option>
                </select>
                <select class="w-full bg-brand-dark border border-brand-border rounded-lg px-3 py-2 text-sm text-brand-text-secondary">
                  <option>难度等级</option>
                  <option>入门</option>
                  <option>进阶</option>
                </select>
                <select class="w-full bg-brand-dark border border-brand-border rounded-lg px-3 py-2 text-sm text-brand-text-secondary">
                  <option>授课语言</option>
                  <option>中文</option>
                </select>
              </div>
            </div>

            <button @click="resetFilters" class="w-full py-2 text-sm text-brand-text-secondary bg-white/5 rounded-lg hover:bg-white/10 transition-colors">
              重置筛选条件
            </button>
          </div>
        </aside>

        <!-- Main Content -->
        <main class="flex-1 min-w-0">
          <div class="glass-card p-4 rounded-card mb-6">
            <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div class="flex items-center gap-2">
                <span class="text-brand-text-secondary text-sm">共 <span class="text-brand-purple font-medium">{{ total }}</span> 门课程</span>
              </div>
              
              <div class="flex items-center gap-1">
                <button 
                  v-for="opt in sortOptions" 
                  :key="opt.id"
                  @click="sortBy = opt.id"
                  class="px-3 py-1.5 rounded-full text-xs transition-all"
                  :class="sortBy === opt.id ? 'bg-brand-purple text-white' : 'text-brand-text-secondary hover:text-white hover:bg-white/5'"
                >
                  {{ opt.name }}
                </button>
              </div>
            </div>
          </div>

          <div v-if="paginatedCourses.length > 0" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            <CourseCard 
              v-for="course in paginatedCourses" 
              :key="course.id" 
              :course="course" 
            />
          </div>

          <div v-else class="text-center py-20">
            <svg class="w-16 h-16 mx-auto text-brand-text-muted mb-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>
            </svg>
            <p class="text-brand-text-muted">暂无符合条件的课程</p>
          </div>

          <!-- Pagination -->
          <div v-if="totalPages > 1" class="flex items-center justify-center gap-2 mt-10">
            <button 
              @click="goPage(currentPage - 1)"
              :disabled="currentPage === 1"
              class="px-3 py-2 rounded-lg bg-white/5 text-brand-text-secondary hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              上一页
            </button>
            
            <button 
              v-for="page in totalPages" 
              :key="page"
              @click="goPage(page)"
              v-show="page === 1 || page === totalPages || Math.abs(page - currentPage) <= 1"
              class="w-10 h-10 rounded-lg text-sm transition-all"
              :class="currentPage === page ? 'bg-gradient-to-r from-brand-purple to-brand-blue text-white' : 'bg-white/5 text-brand-text-secondary hover:bg-white/10'"
            >
              {{ page }}
            </button>
            <span v-show="currentPage > 3" class="text-brand-text-muted">...</span>
            <span v-show="currentPage < totalPages - 2" class="text-brand-text-muted">...</span>
            
            <button 
              @click="goPage(currentPage + 1)"
              :disabled="currentPage === totalPages"
              class="px-3 py-2 rounded-lg bg-white/5 text-brand-text-secondary hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              下一页
            </button>
          </div>
        </main>
      </div>
    </div>
  </div>
</template>

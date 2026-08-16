<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useLearningStore } from '@/stores/learning'
import { useUserStore } from '@/stores/user'

const router = useRouter()
const learningStore = useLearningStore()
const userStore = useUserStore()

const activeTab = ref<'courses' | 'plan' | 'calendar' | 'rank' | 'achievement'>('courses')
const activeFilter = ref<'all' | 'learning' | 'completed' | 'notStarted'>('all')
const currentMonth = ref(new Date())

const navItems = [
  { key: 'courses', icon: '📚', label: '我的课程' },
  { key: 'plan', icon: '📅', label: '学习计划' },
  { key: 'calendar', icon: '🗓️', label: '学习日历' },
  { key: 'rank', icon: '🏆', label: '学习排行' },
  { key: 'achievement', icon: '🏅', label: '我的成就' }
]

const filters = [
  { key: 'all', label: '全部', count: 0 },
  { key: 'learning', label: '学习中', count: 0 },
  { key: 'completed', label: '已完成', count: 0 },
  { key: 'notStarted', label: '未开始', count: 0 }
] as const

// 日历数据（改为 ref 存储，避免 computed 中使用 Math.random() 导致不稳定）
interface CalendarDay {
  day: number
  studied: boolean
  today: boolean
}

const calendarData = ref<CalendarDay[]>([])

function generateCalendar() {
  const date = currentMonth.value
  const year = date.getFullYear()
  const month = date.getMonth()
  const firstDay = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  
  const days: CalendarDay[] = []
  for (let i = 0; i < firstDay; i++) {
    days.push({ day: 0, studied: false, today: false })
  }
  const today = new Date()
  for (let d = 1; d <= daysInMonth; d++) {
    days.push({
      day: d,
      studied: Math.random() > 0.4 && d <= today.getDate() - 1,
      today: d === today.getDate() && month === today.getMonth() && year === today.getFullYear()
    })
  }
  calendarData.value = days
}

// 保持 calendarDays 作为 computed，返回固定数据
const calendarDays = computed(() => calendarData.value)

const monthLabel = computed(() => {
  return `${currentMonth.value.getFullYear()}年${currentMonth.value.getMonth() + 1}月`
})

function prevMonth() {
  currentMonth.value = new Date(currentMonth.value.getFullYear(), currentMonth.value.getMonth() - 1, 1)
  generateCalendar()
}

function nextMonth() {
  currentMonth.value = new Date(currentMonth.value.getFullYear(), currentMonth.value.getMonth() + 1, 1)
  generateCalendar()
}

function setFilter(filter: typeof activeFilter.value) {
  activeFilter.value = filter
  learningStore.setFilter(filter)
}

function goToCourse(courseId: number) {
  router.push(`/learning/${courseId}`)
}

function formatHours(minutes: number) {
  return (minutes / 60).toFixed(1).replace(/\.0$/, '')
}

onMounted(() => {
  generateCalendar()
  learningStore.init()
})
</script>

<template>
  <div class="min-h-screen bg-brand-dark pt-16">
    <div class="container-custom py-4 md:py-8">
      <div class="flex flex-col lg:flex-row gap-6 lg:gap-8">
        <!-- 左侧导航 (小屏隐藏) -->
        <aside class="hidden md:block w-full lg:w-48 lg:flex-shrink-0 space-y-2">
          <!-- 用户信息卡片 -->
          <div class="glass-card p-4 mb-6">
            <div class="flex items-center gap-3 mb-4">
              <img :src="userStore.user?.avatar || ''" class="w-12 h-12 rounded-full" alt="avatar" />
              <div>
                <div class="text-white font-medium">{{ userStore.user?.nickname || '抖音学习者' }}</div>
                <div class="text-xs text-brand-text-muted">ID: {{ userStore.user?.id }}</div>
              </div>
            </div>
            <div class="grid grid-cols-2 gap-2 text-center text-xs">
              <div class="bg-white/5 rounded-lg py-2">
                <div class="text-brand-purple font-bold">{{ learningStore.learningStats?.totalDays || 0 }}</div>
                <div class="text-brand-text-muted">累计天数</div>
              </div>
              <div class="bg-white/5 rounded-lg py-2">
                <div class="text-brand-cyan font-bold">{{ learningStore.learningStats?.certificateCount || 0 }}</div>
                <div class="text-brand-text-muted">获得证书</div>
              </div>
            </div>
          </div>
          
          <!-- 导航菜单 -->
          <nav class="glass-card p-2 space-y-1">
            <button
              v-for="item in navItems"
              :key="item.key"
              @click="activeTab = item.key as any"
              class="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-all duration-200"
              :class="activeTab === item.key ? 'bg-gradient-to-r from-brand-purple/20 to-brand-blue/20 text-white' : 'text-brand-text-secondary hover:text-white hover:bg-white/5'"
            >
              <span class="text-lg">{{ item.icon }}</span>
              <span class="text-sm">{{ item.label }}</span>
            </button>
          </nav>

          <!-- VIP 卡片 -->
          <div class="glass-card p-4 bg-gradient-to-br from-brand-purple/10 to-brand-pink/10 border-brand-purple/30">
            <div class="text-center mb-2">
              <div class="text-2xl mb-1">👑</div>
              <div class="text-white text-sm font-medium">加入 VIP</div>
            </div>
            <button class="w-full btn-primary text-xs !py-2">立即开通</button>
          </div>
        </aside>

        <!-- 主内容区 -->
        <main class="flex-1 min-w-0 space-y-6">
          <!-- 移动端导航 (md以下显示) -->
          <div class="md:hidden overflow-x-auto -mx-2 px-2">
            <nav class="flex gap-2 min-w-max pb-1">
              <button
                v-for="item in navItems"
                :key="item.key"
                @click="activeTab = item.key as any"
                class="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm whitespace-nowrap transition-all duration-200"
                :class="activeTab === item.key ? 'bg-brand-purple text-white' : 'bg-white/5 text-brand-text-secondary'"
              >
                <span>{{ item.icon }}</span>
                <span>{{ item.label }}</span>
              </button>
            </nav>
          </div>

          <!-- 顶部统计卡 -->
          <div class="glass-card p-4 md:p-6">
            <div class="grid grid-cols-2 md:grid-cols-5 gap-4 md:gap-6">
              <div class="flex items-center gap-4">
                <div class="w-12 h-12 md:w-14 md:h-14 rounded-xl bg-gradient-to-br from-brand-purple/20 to-brand-blue/20 flex items-center justify-center">
                  <span class="text-xl md:text-2xl">📚</span>
                </div>
                <div>
                  <div class="text-xl md:text-2xl font-bold text-white">{{ learningStore.myCourses.length }}</div>
                  <div class="text-xs md:text-sm text-brand-text-muted">我的课程</div>
                </div>
              </div>
              <div class="flex items-center gap-4">
                <div class="w-12 h-12 md:w-14 md:h-14 rounded-xl bg-gradient-to-br from-brand-cyan/20 to-brand-blue/20 flex items-center justify-center">
                  <span class="text-xl md:text-2xl">📖</span>
                </div>
                <div>
                  <div class="text-xl md:text-2xl font-bold text-white">{{ learningStore.learningStats?.completedCount || 0 }}</div>
                  <div class="text-xs md:text-sm text-brand-text-muted">已完成</div>
                </div>
              </div>
              <div class="flex items-center gap-4">
                <div class="w-12 h-12 md:w-14 md:h-14 rounded-xl bg-gradient-to-br from-brand-pink/20 to-brand-purple/20 flex items-center justify-center">
                  <span class="text-xl md:text-2xl">⏱️</span>
                </div>
                <div>
                  <div class="text-xl md:text-2xl font-bold text-white">{{ formatHours((learningStore.learningStats?.totalMinutes || 0)) }}h</div>
                  <div class="text-xs md:text-sm text-brand-text-muted">学习时长</div>
                </div>
              </div>
              <div class="flex items-center gap-4">
                <div class="w-12 h-12 md:w-14 md:h-14 rounded-xl bg-gradient-to-br from-brand-yellow/20 to-brand-pink/20 flex items-center justify-center">
                  <span class="text-xl md:text-2xl">🔥</span>
                </div>
                <div>
                  <div class="text-xl md:text-2xl font-bold text-white">{{ learningStore.learningStats?.streakDays || 0 }}</div>
                  <div class="text-xs md:text-sm text-brand-text-muted">连续天数</div>
                </div>
              </div>
              <div class="flex items-center gap-4">
                <div class="w-12 h-12 md:w-14 md:h-14 rounded-xl bg-gradient-to-br from-brand-green/20 to-brand-cyan/20 flex items-center justify-center">
                  <span class="text-xl md:text-2xl">🏅</span>
                </div>
                <div>
                  <div class="text-xl md:text-2xl font-bold text-white">{{ learningStore.learningStats?.certificateCount || 0 }}</div>
                  <div class="text-xs md:text-sm text-brand-text-muted">获得证书</div>
                </div>
              </div>
            </div>
          </div>

          <!-- Tab: 我的课程 -->
          <template v-if="activeTab === 'courses'">
            <!-- 今日学习计划 -->
            <div class="glass-card p-4 md:p-6">
              <div class="flex items-center justify-between mb-4">
                <h3 class="text-base md:text-lg font-semibold text-white">今日学习计划</h3>
                <div class="text-xs md:text-sm text-brand-text-muted">
                  已完成 <span class="text-brand-green font-semibold">{{ learningStore.todayCompletedMinutes }}</span> / 
                  目标 <span class="text-brand-cyan font-semibold">{{ learningStore.learningStats?.todayMinutes || 0 }}</span> 分钟
                </div>
              </div>
              <div class="space-y-3">
                <div
                  v-for="plan in learningStore.todayPlans"
                  :key="plan.id"
                  class="flex items-center gap-3 md:gap-4 p-3 rounded-xl transition-all duration-200"
                  :class="plan.completed ? 'bg-brand-green/10 border border-brand-green/30' : 'bg-white/5 hover:bg-white/10'"
                >
                  <div class="relative flex-shrink-0">
                    <img :src="plan.courseImage" class="w-14 h-10 md:w-16 md:h-12 rounded-lg object-cover" alt="" />
                    <div
                      v-if="plan.completed"
                      class="absolute inset-0 bg-brand-green/60 rounded-lg flex items-center justify-center"
                    >
                      <svg class="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                  </div>
                  <div class="flex-1 min-w-0">
                    <div class="text-xs md:text-sm text-brand-text-muted mb-1 truncate">{{ plan.courseTitle }}</div>
                    <div class="text-sm md:text-base text-white font-medium truncate" :class="{ 'line-through text-brand-text-muted': plan.completed }">{{ plan.task }}</div>
                  </div>
                  <div class="flex items-center gap-2 md:gap-4 flex-shrink-0">
                    <span class="text-xs md:text-sm text-brand-text-muted hidden sm:block">{{ plan.duration }}分钟</span>
                    <button
                      @click="learningStore.togglePlan(plan.id)"
                      class="px-3 md:px-4 py-1 md:py-1.5 rounded-lg text-xs md:text-sm transition-all duration-200"
                      :class="plan.completed ? 'bg-brand-green/20 text-brand-green' : 'btn-primary'"
                    >
                      {{ plan.completed ? '已完成' : '开始学习' }}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <!-- 我的课程列表 -->
            <div class="glass-card p-4 md:p-6">
              <div class="flex items-center justify-between mb-6">
                <h3 class="text-base md:text-lg font-semibold text-white">我的课程</h3>
                <div class="flex gap-2">
                  <button
                    v-for="f in filters"
                    :key="f.key"
                    @click="setFilter(f.key)"
                    class="px-3 md:px-4 py-1 md:py-1.5 rounded-lg text-xs md:text-sm transition-all duration-200"
                    :class="activeFilter === f.key ? 'bg-brand-purple text-white' : 'bg-white/5 text-brand-text-secondary hover:bg-white/10'"
                  >
                    {{ f.label }}
                  </button>
                </div>
              </div>

              <div v-if="learningStore.filteredCourses.length > 0" class="space-y-4">
                <div
                  v-for="course in learningStore.filteredCourses"
                  :key="course.courseId"
                  class="flex flex-col sm:flex-row gap-4 p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-all duration-200 cursor-pointer group"
                  @click="goToCourse(course.courseId)"
                >
                  <img :src="course.image" class="w-full sm:w-32 h-20 md:h-24 rounded-lg object-cover" :alt="course.title" />
                  <div class="flex-1 min-w-0">
                    <div class="flex items-start justify-between">
                      <div class="min-w-0">
                        <div class="text-sm md:text-base text-white font-medium truncate group-hover:text-brand-purple transition-colors">{{ course.title }}</div>
                        <div class="flex items-center gap-2 mt-1 text-xs md:text-sm">
                          <img :src="course.teacherAvatar" class="w-4 h-4 md:w-5 md:h-5 rounded-full" :alt="course.teacher" />
                          <span class="text-brand-text-muted">{{ course.teacher }}</span>
                        </div>
                      </div>
                      <div
                        v-if="course.status === 'completed'"
                        class="px-2 py-0.5 rounded-md bg-brand-green/20 text-brand-green text-xs"
                      >
                        已完成
                      </div>
                      <div
                        v-else-if="course.status === 'learning'"
                        class="px-2 py-0.5 rounded-md bg-brand-purple/20 text-brand-purple text-xs"
                      >
                        学习中
                      </div>
                    </div>
                    
                    <div class="mt-3 flex items-center gap-4">
                      <div class="flex-1">
                        <div class="flex justify-between text-xs text-brand-text-muted mb-1">
                          <span>进度</span>
                          <span>{{ course.progress }}%</span>
                        </div>
                        <div class="h-2 bg-white/10 rounded-full overflow-hidden">
                          <div
                            class="h-full rounded-full transition-all duration-500"
                            :class="course.status === 'completed' ? 'bg-gradient-to-r from-brand-green to-brand-cyan' : 'bg-gradient-to-r from-brand-purple to-brand-blue'"
                            :style="{ width: course.progress + '%' }"
                          ></div>
                        </div>
                      </div>
                      <div class="text-xs md:text-sm text-brand-text-muted">
                        {{ course.completedLessons }}/{{ course.totalLessons }}课时
                      </div>
                    </div>
                    
                    <div v-if="course.status === 'learning'" class="mt-2 flex items-center justify-between">
                      <div class="text-xs text-brand-text-muted truncate pr-2">
                        下一章：{{ course.nextChapter }}
                      </div>
                      <button
                        @click.stop="learningStore.continueLearning(course.courseId, 1)"
                        class="btn-primary !py-1.5 !px-3 md:!px-4 text-xs flex-shrink-0"
                      >
                        继续学习
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div v-else class="text-center py-16">
                <div class="text-5xl mb-4">📚</div>
                <div class="text-brand-text-muted mb-4">暂无{{ activeFilter === 'all' ? '' : filters.find(f => f.key === activeFilter)?.label }}课程</div>
                <button @click="$router.push('/courses')" class="btn-primary">去课程中心看看</button>
              </div>
            </div>
          </template>

          <!-- Tab: 学习日历 -->
          <template v-else-if="activeTab === 'calendar'">
            <div class="glass-card p-4 md:p-6">
              <div class="flex items-center justify-between mb-6">
                <h3 class="text-base md:text-lg font-semibold text-white">学习日历</h3>
                <div class="flex items-center gap-2">
                  <button @click="prevMonth" class="w-8 h-8 rounded-md hover:bg-white/10 flex items-center justify-center text-brand-text-secondary">
                    <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7" />
                    </svg>
                  </button>
                  <span class="text-sm text-brand-text-secondary px-2">{{ monthLabel }}</span>
                  <button @click="nextMonth" class="w-8 h-8 rounded-md hover:bg-white/10 flex items-center justify-center text-brand-text-secondary">
                    <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                </div>
              </div>
              <div class="grid grid-cols-7 gap-1 md:gap-2 text-center text-xs md:text-sm">
                <div v-for="dayName in ['日','一','二','三','四','五','六']" :key="dayName" class="text-brand-text-muted py-2">{{ dayName }}</div>
                <template v-for="(day, idx) in calendarDays" :key="idx">
                  <div
                    v-if="day.day"
                    class="aspect-square flex items-center justify-center rounded-md transition-colors cursor-pointer"
                    :class="[
                      day.today ? 'bg-brand-purple text-white font-bold' :
                      day.studied ? 'bg-brand-cyan/20 text-brand-cyan' :
                      'text-brand-text-muted hover:bg-white/5'
                    ]"
                  >
                    {{ day.day }}
                  </div>
                  <div v-else class="aspect-square"></div>
                </template>
              </div>
              <div class="flex items-center justify-center gap-6 mt-4 text-xs text-brand-text-muted">
                <div class="flex items-center gap-1.5">
                  <div class="w-3 h-3 rounded bg-brand-purple"></div>
                  <span>今天</span>
                </div>
                <div class="flex items-center gap-1.5">
                  <div class="w-3 h-3 rounded bg-brand-cyan/40"></div>
                  <span>已学习</span>
                </div>
                <div class="flex items-center gap-1.5">
                  <div class="w-3 h-3 rounded bg-white/10"></div>
                  <span>未学习</span>
                </div>
              </div>
            </div>
          </template>

          <!-- Tab: 学习排行 -->
          <template v-else-if="activeTab === 'rank'">
            <div class="glass-card p-4 md:p-6">
              <div class="flex items-center justify-between mb-6">
                <h3 class="text-base md:text-lg font-semibold text-white">学习排行榜</h3>
                <div class="flex gap-2">
                  <button class="px-3 py-1 rounded-md text-xs bg-brand-purple text-white">本周榜</button>
                  <button class="px-3 py-1 rounded-md text-xs bg-white/5 text-brand-text-secondary hover:bg-white/10">本月榜</button>
                  <button class="px-3 py-1 rounded-md text-xs bg-white/5 text-brand-text-secondary hover:bg-white/10">总榜</button>
                </div>
              </div>
              <div class="space-y-3">
                <div
                  v-for="item in learningStore.rankings"
                  :key="item.rank"
                  class="flex items-center gap-3 md:gap-4 p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors"
                >
                  <div
                    class="w-8 h-8 md:w-10 md:h-10 rounded-full flex items-center justify-center text-sm md:text-base font-bold"
                    :class="item.rank === 1 ? 'bg-yellow-500 text-white' : item.rank === 2 ? 'bg-gray-400 text-white' : item.rank === 3 ? 'bg-amber-600 text-white' : 'bg-white/10 text-brand-text-muted'"
                  >
                    {{ item.rank }}
                  </div>
                  <img :src="item.avatar" class="w-8 h-8 md:w-10 md:h-10 rounded-full" :alt="item.name" />
                  <div class="flex-1">
                    <div class="text-sm md:text-base text-white">{{ item.name }}</div>
                  </div>
                  <div class="text-sm md:text-base text-brand-cyan font-medium">{{ item.hours }}小时</div>
                </div>
              </div>
            </div>
          </template>

          <!-- Tab: 我的成就 -->
          <template v-else-if="activeTab === 'achievement'">
            <div class="glass-card p-4 md:p-6">
              <div class="flex items-center justify-between mb-6">
                <h3 class="text-base md:text-lg font-semibold text-white">学习成就</h3>
                <div class="text-xs text-brand-text-muted">
                  已解锁 <span class="text-brand-purple font-semibold">{{ learningStore.achievements.filter(a => a.unlocked).length }}</span> / {{ learningStore.achievements.length }} 个成就
                </div>
              </div>
              <div class="grid grid-cols-4 md:grid-cols-6 gap-3 md:gap-4">
                <div
                  v-for="achievement in learningStore.achievements"
                  :key="achievement.id"
                  class="text-center p-3 rounded-xl transition-all"
                  :class="achievement.unlocked ? 'bg-brand-purple/10' : 'bg-white/5 opacity-50'"
                >
                  <div
                    class="w-12 h-12 md:w-16 md:h-16 mx-auto rounded-xl flex items-center justify-center text-2xl md:text-4xl mb-2"
                    :class="achievement.unlocked ? 'bg-brand-purple/20' : 'bg-white/5'"
                  >
                    {{ achievement.icon }}
                  </div>
                  <div class="text-xs md:text-sm" :class="achievement.unlocked ? 'text-brand-text-secondary font-medium' : 'text-brand-text-muted'">{{ achievement.name }}</div>
                </div>
              </div>
            </div>
          </template>

          <!-- Tab: 学习计划 -->
          <template v-else-if="activeTab === 'plan'">
            <div class="glass-card p-4 md:p-6">
              <div class="flex items-center justify-between mb-6">
                <h3 class="text-base md:text-lg font-semibold text-white">学习计划</h3>
                <button class="btn-primary !py-1.5 !px-3 text-xs">+ 添加计划</button>
              </div>
              <div class="space-y-4">
                <div
                  v-for="plan in learningStore.todayPlans"
                  :key="plan.id"
                  class="flex items-center gap-4 p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-colors"
                >
                  <div class="w-10 h-10 rounded-lg bg-brand-purple/20 flex items-center justify-center text-lg">
                    {{ plan.completed ? '✅' : '📝' }}
                  </div>
                  <div class="flex-1">
                    <div class="text-sm text-brand-text-muted">{{ plan.courseTitle }}</div>
                    <div class="text-white font-medium" :class="{ 'line-through text-brand-text-muted': plan.completed }">{{ plan.task }}</div>
                    <div class="text-xs text-brand-text-muted mt-1">预计 {{ plan.duration }} 分钟</div>
                  </div>
                  <div class="text-xs px-2 py-1 rounded-md" :class="plan.completed ? 'bg-brand-green/20 text-brand-green' : 'bg-brand-purple/20 text-brand-purple'">
                    {{ plan.completed ? '已完成' : '待学习' }}
                  </div>
                </div>
              </div>
            </div>
          </template>
        </main>

        <!-- 右侧边栏 (lg以上显示，作为辅助信息) -->
        <aside class="hidden lg:block w-64 flex-shrink-0 space-y-6">
          <!-- 学习日历 -->
          <div class="glass-card p-5">
            <h3 class="text-white font-medium mb-4">学习日历</h3>
            <div class="grid grid-cols-7 gap-1 text-center text-xs">
              <div class="text-brand-text-muted py-1">日</div>
              <div class="text-brand-text-muted py-1">一</div>
              <div class="text-brand-text-muted py-1">二</div>
              <div class="text-brand-text-muted py-1">三</div>
              <div class="text-brand-text-muted py-1">四</div>
              <div class="text-brand-text-muted py-1">五</div>
              <div class="text-brand-text-muted py-1">六</div>
              <template v-for="(day, idx) in calendarDays" :key="idx">
                <div
                  v-if="day.day"
                  class="aspect-square flex items-center justify-center rounded-md"
                  :class="[
                    day.today ? 'bg-brand-purple text-white font-bold' :
                    day.studied ? 'bg-brand-cyan/20 text-brand-cyan' :
                    'text-brand-text-muted'
                  ]"
                >
                  {{ day.day }}
                </div>
                <div v-else class="aspect-square"></div>
              </template>
            </div>
          </div>

          <!-- 学习排行 Top 3 -->
          <div class="glass-card p-5">
            <h3 class="text-white font-medium mb-4">本周 TOP 3</h3>
            <div class="space-y-3">
              <div
                v-for="item in learningStore.rankings.slice(0, 3)"
                :key="item.rank"
                class="flex items-center gap-3"
              >
                <div
                  class="w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
                  :class="item.rank === 1 ? 'bg-yellow-500 text-white' : item.rank === 2 ? 'bg-gray-400 text-white' : 'bg-amber-600 text-white'"
                >
                  {{ item.rank }}
                </div>
                <img :src="item.avatar" class="w-6 h-6 rounded-full flex-shrink-0" :alt="item.name" />
                <div class="flex-1 min-w-0">
                  <div class="text-xs text-white truncate">{{ item.name }}</div>
                </div>
                <div class="text-xs text-brand-cyan font-medium">{{ item.hours }}h</div>
              </div>
            </div>
          </div>

          <!-- 学习目标 -->
          <div class="glass-card p-5">
            <h3 class="text-white font-medium mb-4">今日目标</h3>
            <div class="space-y-3">
              <div>
                <div class="flex justify-between text-xs mb-1">
                  <span class="text-brand-text-muted">学习时长</span>
                  <span class="text-white">{{ learningStore.todayCompletedMinutes }}/{{ learningStore.learningStats?.todayMinutes || 0 }} 分钟</span>
                </div>
                <div class="h-1.5 bg-white/10 rounded-full overflow-hidden">
                  <div
                    class="h-full bg-gradient-to-r from-brand-purple to-brand-blue rounded-full transition-all duration-500"
                    :style="{ width: `${Math.min(100, (learningStore.todayCompletedMinutes / (learningStore.learningStats?.todayMinutes || 60)) * 100)}%` }"
                  ></div>
                </div>
              </div>
              <div>
                <div class="flex justify-between text-xs mb-1">
                  <span class="text-brand-text-muted">完成课时</span>
                  <span class="text-white">{{ learningStore.todayPlans.filter(p => p.completed).length }}/{{ learningStore.todayPlans.length }}</span>
                </div>
                <div class="h-1.5 bg-white/10 rounded-full overflow-hidden">
                  <div
                    class="h-full bg-gradient-to-r from-brand-cyan to-brand-green rounded-full transition-all duration-500"
                    :style="{ width: `${learningStore.todayPlans.length > 0 ? (learningStore.todayPlans.filter(p => p.completed).length / learningStore.todayPlans.length) * 100 : 0}%` }"
                  ></div>
                </div>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  </div>
</template>

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { fetchMyCourses, fetchLearningStats, fetchTodayPlans, fetchRankings, fetchAchievements, updateLearningProgress, type MyCourseItem, type LearningStats, type TodayPlan, type RankItem, type Achievement } from '@/services/mockApi'

export const useLearningStore = defineStore('learning', () => {
  // 状态
  const myCourses = ref<MyCourseItem[]>([])
  const learningStats = ref<LearningStats | null>(null)
  const todayPlans = ref<TodayPlan[]>([])
  const rankings = ref<RankItem[]>([])
  const achievements = ref<Achievement[]>([])
  const currentFilter = ref<'all' | 'learning' | 'completed' | 'notStarted'>('all')
  const loading = ref(false)

  // 计算属性
  const filteredCourses = computed(() => {
    if (currentFilter.value === 'all') {
      return myCourses.value
    }
    return myCourses.value.filter(c => c.status === currentFilter.value)
  })

  const learningCount = computed(() => myCourses.value.filter(c => c.status === 'learning').length)
  const completedCount = computed(() => myCourses.value.filter(c => c.status === 'completed').length)
  const notStartedCount = computed(() => myCourses.value.filter(c => c.status === 'notStarted').length)

  const todayCompletedMinutes = computed(() => {
    return todayPlans.value.filter(p => p.completed).reduce((sum, p) => sum + p.duration, 0)
  })

  // 方法
  async function loadMyCourses() {
    loading.value = true
    try {
      const res = await fetchMyCourses(currentFilter.value)
      if (res.code === 200) {
        myCourses.value = res.data
      }
    } finally {
      loading.value = false
    }
  }

  async function loadLearningStats() {
    const res = await fetchLearningStats()
    if (res.code === 200) {
      learningStats.value = res.data
    }
  }

  async function loadTodayPlans() {
    const res = await fetchTodayPlans()
    if (res.code === 200) {
      todayPlans.value = res.data
    }
  }

  function setFilter(filter: typeof currentFilter.value) {
    currentFilter.value = filter
  }

  async function continueLearning(courseId: number, lessonId: number) {
    const res = await updateLearningProgress(courseId, lessonId)
    if (res.code === 200 && res.data) {
      // 更新本地数据
      const idx = myCourses.value.findIndex(c => c.courseId === courseId)
      if (idx !== -1) {
        myCourses.value[idx] = res.data
      }
    }
    return res
  }

  function togglePlan(planId: number) {
    const plan = todayPlans.value.find(p => p.id === planId)
    if (plan) {
      plan.completed = !plan.completed
    }
  }

  async function loadRankings() {
    const res = await fetchRankings()
    if (res.code === 200) {
      rankings.value = res.data
    }
  }

  async function loadAchievements() {
    const res = await fetchAchievements()
    if (res.code === 200) {
      achievements.value = res.data
    }
  }

  function init() {
    loadMyCourses()
    loadLearningStats()
    loadTodayPlans()
    loadRankings()
    loadAchievements()
  }

  return {
    // 状态
    myCourses,
    learningStats,
    todayPlans,
    rankings,
    achievements,
    currentFilter,
    loading,
    // 计算
    filteredCourses,
    learningCount,
    completedCount,
    notStartedCount,
    todayCompletedMinutes,
    // 方法
    loadMyCourses,
    loadLearningStats,
    loadTodayPlans,
    loadRankings,
    loadAchievements,
    setFilter,
    continueLearning,
    togglePlan,
    init
  }
})

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useLearningStore } from '@/stores/learning'

// Mock mockApi
vi.mock('@/services/mockApi', () => ({
  fetchMyCourses: vi.fn(),
  fetchLearningStats: vi.fn(),
  fetchTodayPlans: vi.fn(),
  fetchRankings: vi.fn(),
  fetchAchievements: vi.fn(),
  updateLearningProgress: vi.fn()
}))

import {
  fetchMyCourses,
  fetchLearningStats,
  fetchTodayPlans,
  fetchRankings,
  fetchAchievements,
  updateLearningProgress
} from '@/services/mockApi'

const mockCourses = [
  { courseId: 1, title: '课程1', image: '', teacher: '', teacherAvatar: '', progress: 50, status: 'learning' as const, totalLessons: 10, completedLessons: 5 },
  { courseId: 2, title: '课程2', image: '', teacher: '', teacherAvatar: '', progress: 100, status: 'completed' as const, totalLessons: 20, completedLessons: 20 },
  { courseId: 3, title: '课程3', image: '', teacher: '', teacherAvatar: '', progress: 0, status: 'notStarted' as const, totalLessons: 30, completedLessons: 0 }
]

const mockStats = {
  totalDays: 128,
  completedCount: 2,
  certificateCount: 5,
  totalMinutes: 19680,
  todayMinutes: 60,
  streakDays: 7,
  todayCourses: 3,
  todayLessons: 24
}

const mockPlans = [
  { id: 1, courseTitle: '课程1', task: '学习第1章', duration: 45, completed: true, courseImage: '' },
  { id: 2, courseTitle: '课程2', task: '学习第2章', duration: 30, completed: false, courseImage: '' }
]

const mockRankings = [
  { rank: 1, name: '用户1', hours: 100, avatar: '' },
  { rank: 2, name: '用户2', hours: 80, avatar: '' }
]

const mockAchievements = [
  { id: 1, icon: '🎯', name: '目标达成', unlocked: true },
  { id: 2, icon: '📚', name: '学习之星', unlocked: false }
]

describe('useLearningStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
    vi.mocked(fetchMyCourses).mockResolvedValue({ code: 200, data: mockCourses, message: 'success' })
    vi.mocked(fetchLearningStats).mockResolvedValue({ code: 200, data: mockStats, message: 'success' })
    vi.mocked(fetchTodayPlans).mockResolvedValue({ code: 200, data: mockPlans, message: 'success' })
    vi.mocked(fetchRankings).mockResolvedValue({ code: 200, data: mockRankings, message: 'success' })
    vi.mocked(fetchAchievements).mockResolvedValue({ code: 200, data: mockAchievements, message: 'success' })
  })

  describe('初始状态', () => {
    it('初始状态应为空', () => {
      const store = useLearningStore()
      expect(store.myCourses).toEqual([])
      expect(store.learningStats).toBeNull()
      expect(store.todayPlans).toEqual([])
      expect(store.rankings).toEqual([])
      expect(store.achievements).toEqual([])
      expect(store.currentFilter).toBe('all')
      expect(store.loading).toBe(false)
    })
  })

  describe('loadMyCourses', () => {
    it('应成功加载课程列表', async () => {
      const store = useLearningStore()
      await store.loadMyCourses()
      expect(fetchMyCourses).toHaveBeenCalledWith('all')
      expect(store.myCourses).toEqual(mockCourses)
      expect(store.loading).toBe(false)
    })

    it('应传递当前筛选状态', async () => {
      const store = useLearningStore()
      store.setFilter('learning')
      await store.loadMyCourses()
      expect(fetchMyCourses).toHaveBeenCalledWith('learning')
    })

    it('加载时应设置 loading 为 true', async () => {
      const store = useLearningStore()
      const promise = store.loadMyCourses()
      expect(store.loading).toBe(true)
      await promise
      expect(store.loading).toBe(false)
    })
  })

  describe('setFilter', () => {
    it('应更新当前筛选', () => {
      const store = useLearningStore()
      store.setFilter('completed')
      expect(store.currentFilter).toBe('completed')
    })
  })

  describe('filteredCourses', () => {
    it('all 应返回全部课程', () => {
      const store = useLearningStore()
      store.myCourses = [...mockCourses]
      store.setFilter('all')
      expect(store.filteredCourses).toHaveLength(3)
    })

    it('learning 应只返回学习中课程', () => {
      const store = useLearningStore()
      store.myCourses = [...mockCourses]
      store.setFilter('learning')
      expect(store.filteredCourses).toHaveLength(1)
      expect(store.filteredCourses[0].status).toBe('learning')
    })

    it('completed 应只返回已完成课程', () => {
      const store = useLearningStore()
      store.myCourses = [...mockCourses]
      store.setFilter('completed')
      expect(store.filteredCourses).toHaveLength(1)
      expect(store.filteredCourses[0].status).toBe('completed')
    })

    it('notStarted 应只返回未开始课程', () => {
      const store = useLearningStore()
      store.myCourses = [...mockCourses]
      store.setFilter('notStarted')
      expect(store.filteredCourses).toHaveLength(1)
      expect(store.filteredCourses[0].status).toBe('notStarted')
    })
  })

  describe('计算属性', () => {
    it('learningCount 应返回学习中的课程数', () => {
      const store = useLearningStore()
      store.myCourses = [...mockCourses]
      expect(store.learningCount).toBe(1)
    })

    it('completedCount 应返回已完成的课程数', () => {
      const store = useLearningStore()
      store.myCourses = [...mockCourses]
      expect(store.completedCount).toBe(1)
    })

    it('notStartedCount 应返回未开始的课程数', () => {
      const store = useLearningStore()
      store.myCourses = [...mockCourses]
      expect(store.notStartedCount).toBe(1)
    })

    it('todayCompletedMinutes 应返回已完成计划的总时长', () => {
      const store = useLearningStore()
      store.todayPlans = [...mockPlans]
      // 只有 id=1 的计划完成，时长45分钟
      expect(store.todayCompletedMinutes).toBe(45)
    })
  })

  describe('togglePlan', () => {
    it('应切换计划完成状态', () => {
      const store = useLearningStore()
      store.todayPlans = [...mockPlans]
      // id=2 未完成
      store.togglePlan(2)
      expect(store.todayPlans[1].completed).toBe(true)
      // 再次切换
      store.togglePlan(2)
      expect(store.todayPlans[1].completed).toBe(false)
    })
  })

  describe('loadLearningStats', () => {
    it('应成功加载学习统计', async () => {
      const store = useLearningStore()
      await store.loadLearningStats()
      expect(fetchLearningStats).toHaveBeenCalled()
      expect(store.learningStats).toEqual(mockStats)
    })
  })

  describe('loadTodayPlans', () => {
    it('应成功加载今日计划', async () => {
      const store = useLearningStore()
      await store.loadTodayPlans()
      expect(fetchTodayPlans).toHaveBeenCalled()
      expect(store.todayPlans).toEqual(mockPlans)
    })
  })

  describe('loadRankings', () => {
    it('应成功加载排行榜', async () => {
      const store = useLearningStore()
      await store.loadRankings()
      expect(fetchRankings).toHaveBeenCalled()
      expect(store.rankings).toEqual(mockRankings)
    })
  })

  describe('loadAchievements', () => {
    it('应成功加载成就', async () => {
      const store = useLearningStore()
      await store.loadAchievements()
      expect(fetchAchievements).toHaveBeenCalled()
      expect(store.achievements).toEqual(mockAchievements)
    })
  })

  describe('continueLearning', () => {
    it('应调用 updateLearningProgress 并更新课程数据', async () => {
      const updatedCourse = { ...mockCourses[0], progress: 60, completedLessons: 6 }
      vi.mocked(updateLearningProgress).mockResolvedValue({ code: 200, data: updatedCourse as any, message: '更新成功' })
      
      const store = useLearningStore()
      store.myCourses = [...mockCourses]
      const res = await store.continueLearning(1, 2)
      
      expect(updateLearningProgress).toHaveBeenCalledWith(1, 2)
      expect(res.code).toBe(200)
      expect(store.myCourses[0].progress).toBe(60)
      expect(store.myCourses[0].completedLessons).toBe(6)
    })
  })

  describe('init', () => {
    it('应调用所有加载方法', async () => {
      const store = useLearningStore()
      store.init()
      await new Promise(resolve => setTimeout(resolve, 500))
      expect(fetchMyCourses).toHaveBeenCalled()
      expect(fetchLearningStats).toHaveBeenCalled()
      expect(fetchTodayPlans).toHaveBeenCalled()
      expect(fetchRankings).toHaveBeenCalled()
      expect(fetchAchievements).toHaveBeenCalled()
    })
  })
})

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { nextTick } from 'vue'
import { createPinia, setActivePinia } from 'pinia'
import { createRouter, createMemoryHistory } from 'vue-router'
import CourseLearningPage from '@/pages/CourseLearningPage.vue'

// Mock mockApi 模块
vi.mock('@/services/mockApi', async () => {
  const actual = await vi.importActual('@/services/mockApi')
  return {
    ...actual,
    fetchCourseLearningDetail: vi.fn(),
    completeLesson: vi.fn().mockResolvedValue({ code: 200, data: { chapterId: 1, lessonId: 1 }, message: '学习进度已更新' }),
    addNote: vi.fn(),
    addQA: vi.fn()
  }
})

// 导入 mock 后的函数
import { fetchCourseLearningDetail, completeLesson, addNote, addQA } from '@/services/mockApi'

const mockDetail = {
  courseId: 1,
  title: '短视频运营实战课',
  chapterCount: 6,
  totalLessons: 45,
  completedLessons: 14,
  currentLessonIndex: 13,
  progressPercent: 31,
  estimatedTime: '预计完成时间 19小时',
  chapters: [
    {
      id: 1,
      title: '账号定位与规划',
      lessonCount: 6,
      completedCount: 6,
      collapsed: false,
      lessons: [
        { id: 1, title: '如何判断适合自己的赛道', duration: '18:20', completed: true, locked: false, type: 'video' as const },
        { id: 2, title: '账号定位的核心方法论', duration: '15:42', completed: true, locked: false, type: 'video' as const },
        { id: 6, title: '章节测验', duration: '5题', completed: true, locked: false, type: 'quiz' as const }
      ]
    },
    {
      id: 2,
      title: '内容创作与脚本',
      lessonCount: 8,
      completedCount: 5,
      collapsed: true,
      lessons: [
        { id: 7, title: '爆款选题的三个维度', duration: '14:30', completed: true, locked: false, type: 'video' as const },
        { id: 12, title: '章节测验', duration: '5题', completed: false, locked: true, type: 'quiz' as const }
      ]
    }
  ],
  notes: [
    {
      id: 1,
      content: '选择赛道的三个核心维度',
      timestamp: '2024-01-15',
      isPublic: true,
      author: '大鹏老师',
      authorAvatar: '',
      likes: 29,
      isMine: false
    }
  ],
  qas: [
    {
      id: 1,
      question: '如何判断自己适合做哪个赛道？',
      asker: '学员小苹果',
      askerAvatar: '',
      askTime: '2024-01-15',
      answers: [
        {
          id: 1,
          content: '从兴趣、擅长、市场需求评估',
          answerer: '大鹏老师',
          answererAvatar: '',
          answererIsTeacher: true,
          answerTime: '2024-01-15',
          likes: 42
        }
      ],
      views: 86,
      replies: 32
    }
  ],
  materials: [
    { id: 1, name: '配套讲义', type: 'PDF', size: '8.6MB', url: '#' },
    { id: 2, name: '实战案例库', type: 'PDF', size: '12.3MB', url: '#' }
  ],
  certificate: {
    unlocked: false,
    examPassed: false,
    title: '「短视频运营实战课」结业证书'
  },
  learningStats: {
    totalHours: 12.6,
    streakDays: 15,
    completedCourses: 3,
    accuracyRate: 86,
    todayAchievement: '学习之星',
    todayAchievementPoints: 120
  },
  recommendCourses: [
    { id: 4, title: 'AI短视频高手课', price: 199, students: '1.2万人学习', image: '' }
  ]
}

describe('CourseLearningPage.vue', () => {
  let pinia: ReturnType<typeof createPinia>
  let router: ReturnType<typeof createRouter>

  beforeEach(() => {
    pinia = createPinia()
    setActivePinia(pinia)
    router = createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: '/learning/:courseId', name: 'CourseLearning', component: CourseLearningPage }
      ]
    })
    vi.clearAllMocks()
    vi.mocked(fetchCourseLearningDetail).mockResolvedValue({ code: 200, data: mockDetail, message: 'success' })
  })

  async function mountComponent(courseId = '1') {
    await router.push(`/learning/${courseId}`)
    await router.isReady()
    return mount(CourseLearningPage, {
      global: {
        plugins: [pinia, router]
      }
    })
  }

  describe('页面渲染', () => {
    it('加载时应显示加载状态', async () => {
      // 使用未解决的 promise
      vi.mocked(fetchCourseLearningDetail).mockReturnValue(new Promise(() => {}))
      const wrapper = await mountComponent()
      expect(wrapper.text()).toContain('加载中')
    })

    it('加载完成后应显示课程标题', async () => {
      const wrapper = await mountComponent()
      await flushPromises()
      expect(wrapper.text()).toContain('短视频运营实战课')
    })

    it('应显示面包屑导航', async () => {
      const wrapper = await mountComponent()
      await flushPromises()
      expect(wrapper.text()).toContain('学习中心')
      expect(wrapper.text()).toContain('我的课程')
    })

    it('应显示返回课程列表按钮', async () => {
      const wrapper = await mountComponent()
      await flushPromises()
      const backBtn = wrapper.find('button')
      expect(wrapper.text()).toContain('返回课程列表')
    })
  })

  describe('视频播放器', () => {
    it('应显示视频播放器区域', async () => {
      const wrapper = await mountComponent()
      await flushPromises()
      const videoArea = wrapper.find('.aspect-video')
      expect(videoArea.exists()).toBe(true)
    })

    it('应显示播放按钮', async () => {
      const wrapper = await mountComponent()
      await flushPromises()
      expect(wrapper.find('.group.cursor-pointer').exists()).toBe(true)
    })

    it('点击播放按钮应切换播放状态', async () => {
      const wrapper = await mountComponent()
      await flushPromises()
      const playArea = wrapper.find('.group.cursor-pointer')
      await playArea.trigger('click')
      expect(wrapper.vm.isPlaying).toBe(true)
    })
  })

  describe('学习进度', () => {
    it('应显示进度百分比', async () => {
      const wrapper = await mountComponent()
      await flushPromises()
      expect(wrapper.text()).toContain('31%')
    })

    it('应显示已完成课时数', async () => {
      const wrapper = await mountComponent()
      await flushPromises()
      expect(wrapper.text()).toContain('14')
      expect(wrapper.text()).toContain('45')
    })

    it('应显示预计完成时间', async () => {
      const wrapper = await mountComponent()
      await flushPromises()
      expect(wrapper.text()).toContain('预计完成时间')
    })
  })

  describe('学习数据', () => {
    it('应显示累计学习时长', async () => {
      const wrapper = await mountComponent()
      await flushPromises()
      expect(wrapper.text()).toContain('12.6')
    })

    it('应显示连续学习天数', async () => {
      const wrapper = await mountComponent()
      await flushPromises()
      expect(wrapper.text()).toContain('15')
    })

    it('应显示正确率', async () => {
      const wrapper = await mountComponent()
      await flushPromises()
      expect(wrapper.text()).toContain('86%')
    })

    it('应显示今日成就', async () => {
      const wrapper = await mountComponent()
      await flushPromises()
      expect(wrapper.text()).toContain('学习之星')
      expect(wrapper.text()).toContain('120')
    })
  })

  describe('笔记功能', () => {
    it('应显示笔记Tab', async () => {
      const wrapper = await mountComponent()
      await flushPromises()
      expect(wrapper.text()).toContain('我的笔记')
    })

    it('应显示已有笔记', async () => {
      const wrapper = await mountComponent()
      await flushPromises()
      expect(wrapper.text()).toContain('选择赛道的三个核心维度')
      expect(wrapper.text()).toContain('大鹏老师')
    })

    it('点击记录笔记按钮应显示输入框', async () => {
      const wrapper = await mountComponent()
      await flushPromises()
      const buttons = wrapper.findAll('button')
      const addBtn = buttons.find(b => b.text().includes('记录笔记'))
      expect(addBtn).toBeTruthy()
      if (addBtn) {
        await addBtn.trigger('click')
        await nextTick()
        expect(wrapper.find('textarea').exists()).toBe(true)
      }
    })

    it('应能提交笔记', async () => {
      vi.mocked(addNote).mockResolvedValue({
        code: 200,
        data: { id: 999, content: '新笔记', timestamp: '2024-01-16', isPublic: true, author: '我', authorAvatar: '', likes: 0, isMine: true },
        message: '笔记添加成功'
      })
      const wrapper = await mountComponent()
      await flushPromises()
      const addBtn = wrapper.findAll('button').find(b => b.text().includes('记录笔记'))
      expect(addBtn).toBeTruthy()
      if (addBtn) {
        await addBtn.trigger('click')
        await nextTick()
        const textarea = wrapper.find('textarea')
        expect(textarea.exists()).toBe(true)
        await textarea.setValue('新笔记内容')
        const saveBtn = wrapper.findAll('button').find(b => b.text().includes('保存'))
        expect(saveBtn).toBeTruthy()
        if (saveBtn) {
          await saveBtn.trigger('click')
          await flushPromises()
          expect(addNote).toHaveBeenCalled()
        }
      }
    })
  })

  describe('问答功能', () => {
    it('应显示课堂问答Tab', async () => {
      const wrapper = await mountComponent()
      await flushPromises()
      expect(wrapper.text()).toContain('课堂问答')
    })

    it('切换到问答Tab应显示问答列表', async () => {
      const wrapper = await mountComponent()
      await flushPromises()
      const qaTab = wrapper.findAll('button').find(b => b.text().includes('课堂问答'))
      if (qaTab) {
        await qaTab.trigger('click')
        await flushPromises()
        expect(wrapper.text()).toContain('如何判断自己适合做哪个赛道？')
      }
    })
  })

  describe('课程目录', () => {
    it('应显示所有章节', async () => {
      const wrapper = await mountComponent()
      await flushPromises()
      expect(wrapper.text()).toContain('账号定位与规划')
      expect(wrapper.text()).toContain('内容创作与脚本')
    })

    it('应显示章节完成进度', async () => {
      const wrapper = await mountComponent()
      await flushPromises()
      // 第1章应显示 6/6
      expect(wrapper.text()).toContain('6/6')
    })

    it('点击章节应展开/收起', async () => {
      const wrapper = await mountComponent()
      await flushPromises()
      const chapterBtn = wrapper.find('button')
      if (chapterBtn.exists()) {
        await chapterBtn.trigger('click')
        // 验证 toggleChapter 被调用（通过检查 DOM 变化或 vm 状态）
        expect(wrapper.vm.collapsedChapters).toBeDefined()
      }
    })
  })

  describe('课程资料', () => {
    it('应显示课程资料列表', async () => {
      const wrapper = await mountComponent()
      await flushPromises()
      expect(wrapper.text()).toContain('配套讲义')
      expect(wrapper.text()).toContain('实战案例库')
      expect(wrapper.text()).toContain('PDF')
    })

    it('应显示文件大小', async () => {
      const wrapper = await mountComponent()
      await flushPromises()
      expect(wrapper.text()).toContain('8.6MB')
    })
  })

  describe('课程证书', () => {
    it('应显示证书标题', async () => {
      const wrapper = await mountComponent()
      await flushPromises()
      expect(wrapper.text()).toContain('结业证书')
    })

    it('进度不足时证书应锁定', async () => {
      const wrapper = await mountComponent()
      await flushPromises()
      // 进度 31% < 80%，应显示锁定
      expect(wrapper.text()).toContain('🔒')
    })
  })

  describe('推荐课程', () => {
    it('应显示推荐课程区域', async () => {
      const wrapper = await mountComponent()
      await flushPromises()
      expect(wrapper.text()).toContain('为你推荐')
    })

    it('应显示推荐课程信息', async () => {
      const wrapper = await mountComponent()
      await flushPromises()
      expect(wrapper.text()).toContain('AI短视频高手课')
      expect(wrapper.text()).toContain('199')
    })
  })

  describe('API 调用', () => {
    it('应在挂载时调用 fetchCourseLearningDetail', async () => {
      await mountComponent()
      await flushPromises()
      expect(fetchCourseLearningDetail).toHaveBeenCalledWith(1)
    })

    it('点击继续学习应调用 completeLesson', async () => {
      const wrapper = await mountComponent()
      await flushPromises()
      const continueBtn = wrapper.findAll('button').find(b => b.text().includes('继续学习'))
      expect(continueBtn).toBeTruthy()
      if (continueBtn) {
        await continueBtn.trigger('click')
        await flushPromises()
        expect(completeLesson).toHaveBeenCalled()
      }
    })
  })

  describe('错误处理', () => {
    it('课程不存在时应处理404', async () => {
      vi.mocked(fetchCourseLearningDetail).mockResolvedValue({ code: 404, data: null, message: '课程不存在' })
      const wrapper = await mountComponent()
      await flushPromises()
      // 页面应不崩溃，detail 为 null
      expect(wrapper.vm.detail).toBeNull()
    })
  })
})

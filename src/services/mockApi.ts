/**
 * Mock API 服务层
 * 模拟后端请求，带网络延迟，方便本地测试完整业务逻辑
 */
import { courses, teachers, categories, testimonials, placeholderImages, teacherAvatars, type Course, type Teacher, type Category } from '@/data/courses'

// 模拟网络延迟
const delay = (ms: number = 300) => new Promise(resolve => setTimeout(resolve, ms))

// 模拟用户信息
export interface MockUser {
  id: number
  nickname: string
  avatar: string
  phone: string
  vipLevel: number
  coin: number
  couponCount: number
}

// 订单类型
export interface MockOrder {
  orderNo: string
  items: { courseId: number; title: string; price: number; quantity: number }[]
  totalAmount: number
  discountAmount: number
  payAmount: number
  payMethod: string
  status: 'pending' | 'paid' | 'cancelled'
  createdAt: string
}

// 本地 SVG 用户头像（避免外部网络拦截）
const defaultUserAvatar = (() => {
  const g = encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><defs><linearGradient id="ua" x1="0" x2="1" y1="0" y2="1"><stop offset="0%" stop-color="#8b5cf6"/><stop offset="100%" stop-color="#06b6d4"/></linearGradient></defs><rect width="200" height="200" fill="url(#ua)"/><g fill="rgba(255,255,255,0.25)"><circle cx="100" cy="75" r="28"/><path d="M40 190 C40 140, 160 140, 160 190 Z"/></g><text x="100" y="150" font-family="sans-serif" font-size="60" font-weight="700" fill="#fff" text-anchor="middle">学</text></svg>`)
  return `data:image/svg+xml;charset=utf-8,${g}`
})()

// 课程封面图兜底（视频封面）
const defaultPoster = (() => {
  const g = encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450"><defs><linearGradient id="vp" x1="0" x2="1" y1="0" y2="1"><stop offset="0%" stop-color="#6d28d9"/><stop offset="50%" stop-color="#3b82f6"/><stop offset="100%" stop-color="#06b6d4"/></linearGradient></defs><rect width="800" height="450" fill="url(#vp)"/><g fill="rgba(255,255,255,0.08)"><circle cx="650" cy="80" r="100"/><circle cx="150" cy="380" r="120"/></g><g transform="translate(400, 225)"><circle r="62" fill="rgba(255,255,255,0.15)" stroke="rgba(255,255,255,0.4)" stroke-width="2"/><polygon points="-18,-24 -18,24 26,0" fill="#fff"/></g><text x="400" y="350" font-family="sans-serif" font-size="22" font-weight="700" fill="#fff" text-anchor="middle">点击播放 免费试听</text></svg>`)
  return `data:image/svg+xml;charset=utf-8,${g}`
})()

// 模拟用户数据
export const mockUser: MockUser = {
  id: 10001,
  nickname: '抖音学习者',
  avatar: defaultUserAvatar,
  phone: '138****8888',
  vipLevel: 2,
  coin: 320,
  couponCount: 5
}

// 导出默认封面图给其它组件使用
export { defaultPoster }

// 模拟优惠券
export interface MockCoupon {
  id: number
  name: string
  amount: number
  threshold: number
  expireAt: string
  status: 'available' | 'used' | 'expired'
}

export const mockCoupons: MockCoupon[] = [
  { id: 1, name: '满600减60', amount: 60, threshold: 600, expireAt: '2024-12-31', status: 'available' },
  { id: 2, name: '满300减30', amount: 30, threshold: 300, expireAt: '2024-12-31', status: 'available' },
  { id: 3, name: '满1000减120', amount: 120, threshold: 1000, expireAt: '2024-12-31', status: 'available' },
  { id: 4, name: '新人立减20', amount: 20, threshold: 0, expireAt: '2024-12-31', status: 'used' },
  { id: 5, name: '满200减15', amount: 15, threshold: 200, expireAt: '2024-11-30', status: 'expired' }
]

// 内存中的订单列表（模拟数据库）
const mockOrders: MockOrder[] = []

/**
 * API: 获取课程列表（带分页、筛选、排序）
 */
export async function fetchCourses(params: {
  page?: number
  pageSize?: number
  category?: string
  sortBy?: 'recommend' | 'newest' | 'students' | 'rating' | 'price-asc' | 'price-desc'
  priceRange?: string
  search?: string
} = {}) {
  await delay(400)

  const {
    page = 1,
    pageSize = 12,
    category = 'all',
    sortBy = 'recommend',
    priceRange = 'all',
    search = ''
  } = params

  let result = [...courses]

  // 分类筛选
  if (category !== 'all') {
    result = result.filter(c => c.category === category)
  }

  // 价格筛选
  if (priceRange !== 'all') {
    const [min, max] = priceRange.split('-').map(v => {
      if (v === '0') return 0
      if (v === '9999') return 99999
      return parseInt(v)
    })
    result = result.filter(c => c.price >= min && c.price <= max)
  }

  // 搜索
  if (search) {
    const q = search.toLowerCase()
    result = result.filter(c =>
      c.title.toLowerCase().includes(q) ||
      c.teacher.toLowerCase().includes(q)
    )
  }

  // 排序
  const sortFns: Record<string, (a: Course, b: Course) => number> = {
    'newest': (a, b) => (b.tags.includes('NEW') ? 1 : 0) - (a.tags.includes('NEW') ? 1 : 0),
    'students': (a, b) => parseInt(b.students) - parseInt(a.students),
    'rating': (a, b) => b.rating - a.rating,
    'price-asc': (a, b) => a.price - b.price,
    'price-desc': (a, b) => b.price - a.price,
    'recommend': () => 0
  }
  result.sort(sortFns[sortBy] || sortFns.recommend)

  // 分页
  const total = result.length
  const totalPages = Math.ceil(total / pageSize)
  const start = (page - 1) * pageSize
  const list = result.slice(start, start + pageSize)

  return {
    code: 200,
    data: { list, total, page, pageSize, totalPages },
    message: 'success'
  }
}

/**
 * API: 获取课程详情
 */
export async function fetchCourseDetail(id: number) {
  await delay(300)
  const course = courses.find(c => c.id === id)
  if (!course) {
    return { code: 404, data: null, message: '课程不存在' }
  }
  // 关联推荐课程
  const related = courses.filter(c => c.id !== id && c.category === course.category).slice(0, 4)
  return {
    code: 200,
    data: { course, related },
    message: 'success'
  }
}

/**
 * API: 获取讲师列表
 */
export async function fetchTeachers() {
  await delay(200)
  return { code: 200, data: teachers, message: 'success' }
}

/**
 * API: 获取分类列表
 */
export async function fetchCategories(): Promise<{ code: number; data: Category[]; message: string }> {
  await delay(150)
  return { code: 200, data: categories, message: 'success' }
}

/**
 * API: 获取用户信息
 */
export async function fetchUserInfo() {
  await delay(200)
  return { code: 200, data: mockUser, message: 'success' }
}

/**
 * API: 获取用户优惠券
 */
export async function fetchCoupons() {
  await delay(200)
  return { code: 200, data: mockCoupons, message: 'success' }
}

/**
 * API: 获取学员评价
 */
export async function fetchTestimonials() {
  await delay(200)
  return { code: 200, data: testimonials, message: 'success' }
}

/**
 * API: 创建订单
 */
export async function createOrder(params: {
  items: { courseId: number; title: string; price: number; quantity: number }[]
  totalAmount: number
  discountAmount: number
  payMethod: string
}) {
  await delay(600)

  const orderNo = 'DY' + Date.now() + Math.floor(Math.random() * 1000)
  const order: MockOrder = {
    orderNo,
    items: params.items,
    totalAmount: params.totalAmount,
    discountAmount: params.discountAmount,
    payAmount: params.totalAmount - params.discountAmount,
    payMethod: params.payMethod,
    status: 'paid',
    createdAt: new Date().toISOString()
  }

  mockOrders.unshift(order)

  return {
    code: 200,
    data: order,
    message: '订单创建成功'
  }
}

/**
 * API: 获取订单列表
 */
export async function fetchOrders() {
  await delay(300)
  return { code: 200, data: mockOrders, message: 'success' }
}

/**
 * API: 模拟支付
 */
export async function mockPay(orderNo: string, payMethod: string) {
  await delay(800)
  const order = mockOrders.find(o => o.orderNo === orderNo)
  if (order) {
    order.status = 'paid'
    order.payMethod = payMethod
  }
  return {
    code: 200,
    data: { orderNo, status: 'paid', paidAt: new Date().toISOString() },
    message: '支付成功'
  }
}

/**
 * API: 检查课程是否已购买
 */
export async function checkPurchased(courseId: number) {
  await delay(100)
  const purchased = [1, 2, 3, 5, 8].includes(courseId)
  return { code: 200, data: { purchased }, message: 'success' }
}

// 学习中心相关类型
export interface MyCourseItem {
  courseId: number
  title: string
  image: string
  teacher: string
  teacherAvatar: string
  progress: number
  status: 'learning' | 'completed' | 'notStarted'
  lastLearnTime?: string
  nextChapter?: string
  totalLessons: number
  completedLessons: number
}

export interface LearningStats {
  totalDays: number
  completedCount: number
  certificateCount: number
  totalMinutes: number
  todayMinutes: number
  streakDays: number
  todayCourses: number
  todayLessons: number
}

export interface TodayPlan {
  id: number
  courseTitle: string
  task: string
  duration: number
  completed: boolean
  courseImage: string
}

// 模拟我的课程数据
const mockMyCourses: MyCourseItem[] = [
  {
    courseId: 1,
    title: '短视频运营实战课',
    image: placeholderImages[0],
    teacher: '大鹏老师',
    teacherAvatar: teacherAvatars[0],
    progress: 85,
    status: 'learning',
    lastLearnTime: '2024-01-15',
    nextChapter: '第5章 数据分析与优化',
    totalLessons: 68,
    completedLessons: 58
  },
  {
    courseId: 2,
    title: 'AI智能剪辑高手课',
    image: placeholderImages[1],
    teacher: '小雨老师',
    teacherAvatar: teacherAvatars[1],
    progress: 60,
    status: 'learning',
    lastLearnTime: '2024-01-14',
    nextChapter: '第3章 AI素材生成',
    totalLessons: 48,
    completedLessons: 29
  },
  {
    courseId: 3,
    title: '直播带货实战课',
    image: placeholderImages[2],
    teacher: '老K老师',
    teacherAvatar: teacherAvatars[2],
    progress: 100,
    status: 'completed',
    lastLearnTime: '2024-01-10',
    totalLessons: 52,
    completedLessons: 52
  },
  {
    courseId: 5,
    title: '短视频文案创作课',
    image: placeholderImages[4],
    teacher: '阿杰老师',
    teacherAvatar: teacherAvatars[4],
    progress: 35,
    status: 'learning',
    lastLearnTime: '2024-01-15',
    nextChapter: '第2章 爆款标题公式',
    totalLessons: 36,
    completedLessons: 13
  },
  {
    courseId: 8,
    title: '剪映全能剪辑课',
    image: placeholderImages[7],
    teacher: '大鹏老师',
    teacherAvatar: teacherAvatars[0],
    progress: 100,
    status: 'completed',
    lastLearnTime: '2024-01-08',
    totalLessons: 38,
    completedLessons: 38
  }
]

// 模拟学习统计
const mockLearningStats: LearningStats = {
  totalDays: 128,
  completedCount: 2,
  certificateCount: 5,
  totalMinutes: 19680,
  todayMinutes: 156,
  streakDays: 7,
  todayCourses: 3,
  todayLessons: 24
}

// 模拟今日学习计划
const mockTodayPlans: TodayPlan[] = [
  {
    id: 1,
    courseTitle: '短视频运营实战课',
    task: '学习第5章：数据分析基础',
    duration: 45,
    completed: true,
    courseImage: placeholderImages[0]
  },
  {
    id: 2,
    courseTitle: 'AI智能剪辑高手课',
    task: '完成AI素材生成练习',
    duration: 60,
    completed: false,
    courseImage: placeholderImages[1]
  },
  {
    id: 3,
    courseTitle: '短视频文案创作课',
    task: '练习5个爆款标题',
    duration: 30,
    completed: false,
    courseImage: placeholderImages[4]
  }
]

/**
 * API: 获取我的课程列表
 */
export async function fetchMyCourses(status?: 'all' | 'learning' | 'completed' | 'notStarted') {
  await delay(300)
  let list = [...mockMyCourses]
  if (status && status !== 'all') {
    list = list.filter(c => c.status === status)
  }
  return { code: 200, data: list, message: 'success' }
}

/**
 * API: 获取学习统计
 */
export async function fetchLearningStats() {
  await delay(200)
  return { code: 200, data: mockLearningStats, message: 'success' }
}

/**
 * API: 获取今日学习计划
 */
export async function fetchTodayPlans() {
  await delay(200)
  return { code: 200, data: mockTodayPlans, message: 'success' }
}

/**
 * API: 更新学习进度
 */
export async function updateLearningProgress(courseId: number, lessonId: number) {
  await delay(300)
  const course = mockMyCourses.find(c => c.courseId === courseId)
  if (!course) {
    return { code: 404, data: null, message: '课程不存在' }
  }
  course.completedLessons = Math.min(course.totalLessons, course.completedLessons + 1)
  course.progress = Math.round((course.completedLessons / course.totalLessons) * 100)
  course.lastLearnTime = new Date().toISOString().split('T')[0]
  
  if (course.progress === 100) {
    course.status = 'completed'
  }
  
  return { code: 200, data: course, message: '更新成功' }
}

// 排行榜类型
export interface RankItem {
  rank: number
  name: string
  hours: number
  avatar: string
}

// 成就类型
export interface Achievement {
  id: number
  icon: string
  name: string
  unlocked: boolean
}

// 模拟排行榜数据
const mockRankings: RankItem[] = [
  { rank: 1, name: '勤奋学习达人', hours: 128, avatar: teacherAvatars[0] },
  { rank: 2, name: '短视频制作王', hours: 99, avatar: teacherAvatars[1] },
  { rank: 3, name: '高效学习者', hours: 87, avatar: teacherAvatars[2] },
  { rank: 4, name: 'AI先锋', hours: 76, avatar: teacherAvatars[3] },
  { rank: 5, name: '文案大师', hours: 69, avatar: teacherAvatars[4] }
]

// 模拟成就数据
const mockAchievements: Achievement[] = [
  { id: 1, icon: '🎯', name: '目标达成', unlocked: true },
  { id: 2, icon: '📚', name: '学习之星', unlocked: true },
  { id: 3, icon: '🏆', name: '课程达人', unlocked: true },
  { id: 4, icon: '⏰', name: '时间管理', unlocked: false },
  { id: 5, icon: '🚀', name: '快速进步', unlocked: true },
  { id: 6, icon: '💯', name: '满分学员', unlocked: false },
  { id: 7, icon: '🔥', name: '连续打卡', unlocked: true },
  { id: 8, icon: '🌟', name: '全能学员', unlocked: false }
]

/**
 * API: 获取学习排行榜
 */
export async function fetchRankings() {
  await delay(200)
  return { code: 200, data: mockRankings, message: 'success' }
}

/**
 * API: 获取学习成就
 */
export async function fetchAchievements() {
  await delay(200)
  return { code: 200, data: mockAchievements, message: 'success' }
}

// ==================== 课程学习详情 ====================

export interface CourseLesson {
  id: number
  title: string
  duration: string
  completed: boolean
  locked: boolean
  type: 'video' | 'quiz' | 'material'
}

export interface CourseChapter {
  id: number
  title: string
  lessonCount: number
  completedCount: number
  collapsed: boolean
  lessons: CourseLesson[]
}

export interface LearningNote {
  id: number
  content: string
  timestamp: string
  isPublic: boolean
  author: string
  authorAvatar: string
  likes: number
  isMine: boolean
}

export interface QAItem {
  id: number
  question: string
  asker: string
  askerAvatar: string
  askTime: string
  answers: {
    id: number
    content: string
    answerer: string
    answererAvatar: string
    answererIsTeacher: boolean
    answerTime: string
    likes: number
  }[]
  views: number
  replies: number
}

export interface CourseMaterial {
  id: number
  name: string
  type: string
  size: string
  url: string
}

export interface CourseLearningDetail {
  courseId: number
  title: string
  chapterCount: number
  totalLessons: number
  completedLessons: number
  currentLessonIndex: number
  progressPercent: number
  estimatedTime: string
  chapters: CourseChapter[]
  notes: LearningNote[]
  qas: QAItem[]
  materials: CourseMaterial[]
  certificate: {
    unlocked: boolean
    examPassed: boolean
    title: string
  }
  learningStats: {
    totalHours: number
    streakDays: number
    completedCourses: number
    accuracyRate: number
    todayAchievement: string
    todayAchievementPoints: number
  }
  recommendCourses: {
    id: number
    title: string
    price: number
    students: string
    image: string
  }[]
}

// 模拟课程章节数据
const mockCourseChapters: CourseChapter[] = [
  {
    id: 1,
    title: '账号定位与规划',
    lessonCount: 6,
    completedCount: 6,
    collapsed: false,
    lessons: [
      { id: 1, title: '如何判断适合自己的赛道', duration: '18:20', completed: true, locked: false, type: 'video' },
      { id: 2, title: '账号定位的核心方法论', duration: '15:42', completed: true, locked: false, type: 'video' },
      { id: 3, title: '个人IP打造实践流程', duration: '19:20', completed: true, locked: false, type: 'video' },
      { id: 4, title: '账号名称与简介包装', duration: '16:08', completed: true, locked: false, type: 'video' },
      { id: 5, title: '头像设计与风格确定', duration: '12:30', completed: true, locked: false, type: 'video' },
      { id: 6, title: '章节测验', duration: '5题', completed: true, locked: false, type: 'quiz' }
    ]
  },
  {
    id: 2,
    title: '内容创作与脚本',
    lessonCount: 8,
    completedCount: 5,
    collapsed: true,
    lessons: [
      { id: 7, title: '爆款选题的三个维度', duration: '14:30', completed: true, locked: false, type: 'video' },
      { id: 8, title: '3秒钩子公式揭秘', duration: '11:45', completed: true, locked: false, type: 'video' },
      { id: 9, title: '短视频脚本结构', duration: '17:20', completed: true, locked: false, type: 'video' },
      { id: 10, title: '对话式脚本设计', duration: '13:15', completed: true, locked: false, type: 'video' },
      { id: 11, title: '场景化脚本模板', duration: '10:50', completed: true, locked: false, type: 'video' },
      { id: 12, title: '章节测验', duration: '5题', completed: false, locked: true, type: 'quiz' },
      { id: 13, title: '实战练习：30条脚本', duration: '作业', completed: false, locked: true, type: 'material' },
      { id: 14, title: '作业点评与修改', duration: '20:00', completed: false, locked: true, type: 'video' }
    ]
  },
  {
    id: 3,
    title: '拍摄与剪辑技巧',
    lessonCount: 7,
    completedCount: 3,
    collapsed: true,
    lessons: [
      { id: 15, title: '自然光拍摄技巧', duration: '16:30', completed: true, locked: false, type: 'video' },
      { id: 16, title: '室内灯光布置', duration: '14:20', completed: true, locked: false, type: 'video' },
      { id: 17, title: '稳定运镜6步法', duration: '12:00', completed: true, locked: false, type: 'video' },
      { id: 18, title: '剪映高级转场技巧', duration: '18:45', completed: false, locked: false, type: 'video' },
      { id: 19, title: '节奏卡点剪辑法', duration: '15:30', completed: false, locked: true, type: 'video' },
      { id: 20, title: '章节测验', duration: '5题', completed: false, locked: true, type: 'quiz' },
      { id: 21, title: '作业：拍摄你的第一条', duration: '作业', completed: false, locked: true, type: 'material' }
    ]
  },
  {
    id: 4,
    title: '运营变现实战',
    lessonCount: 6,
    completedCount: 0,
    collapsed: true,
    lessons: [
      { id: 22, title: '流量池算法揭秘', duration: '13:20', completed: false, locked: true, type: 'video' },
      { id: 23, title: 'DOU+投放策略', duration: '15:00', completed: false, locked: true, type: 'video' },
      { id: 24, title: '直播间搭建与话术', duration: '20:00', completed: false, locked: true, type: 'video' },
      { id: 25, title: '选品与供应链', duration: '16:30', completed: false, locked: true, type: 'video' },
      { id: 26, title: '复盘与数据优化', duration: '12:15', completed: false, locked: true, type: 'video' },
      { id: 27, title: '毕业考核', duration: '10题', completed: false, locked: true, type: 'quiz' }
    ]
  },
  {
    id: 5,
    title: '进阶玩法与案例精解',
    lessonCount: 8,
    completedCount: 0,
    collapsed: true,
    lessons: [
      { id: 28, title: '矩阵号运营策略', duration: '18:00', completed: false, locked: true, type: 'video' },
      { id: 29, title: '合集与系列化内容', duration: '14:30', completed: false, locked: true, type: 'video' },
      { id: 30, title: '跨平台引流技巧', duration: '16:20', completed: false, locked: true, type: 'video' },
      { id: 31, title: '商业合作谈判', duration: '13:45', completed: false, locked: true, type: 'video' },
      { id: 32, title: '案例拆解：美妆博主', duration: '22:00', completed: false, locked: true, type: 'video' },
      { id: 33, title: '案例拆解：知识付费', duration: '19:30', completed: false, locked: true, type: 'video' },
      { id: 34, title: '章节测验', duration: '5题', completed: false, locked: true, type: 'quiz' },
      { id: 35, title: '毕业设计答辩', duration: '项目', completed: false, locked: true, type: 'material' }
    ]
  },
  {
    id: 6,
    title: '学员实战点评',
    lessonCount: 10,
    completedCount: 0,
    collapsed: true,
    lessons: [
      { id: 36, title: '学员作品点评1', duration: '25:00', completed: false, locked: true, type: 'video' },
      { id: 37, title: '学员作品点评2', duration: '24:30', completed: false, locked: true, type: 'video' },
      { id: 38, title: '学员作品点评3', duration: '26:15', completed: false, locked: true, type: 'video' },
      { id: 39, title: '学员作品点评4', duration: '23:45', completed: false, locked: true, type: 'video' },
      { id: 40, title: '学员作品点评5', duration: '25:00', completed: false, locked: true, type: 'video' },
      { id: 41, title: '学员作品点评6', duration: '22:30', completed: false, locked: true, type: 'video' },
      { id: 42, title: '学员作品点评7', duration: '24:00', completed: false, locked: true, type: 'video' },
      { id: 43, title: '学员作品点评8', duration: '25:30', completed: false, locked: true, type: 'video' },
      { id: 44, title: '学员作品点评9', duration: '23:15', completed: false, locked: true, type: 'video' },
      { id: 45, title: '学员作品点评10', duration: '24:45', completed: false, locked: true, type: 'video' }
    ]
  }
]

// 模拟笔记数据
const mockNotes: LearningNote[] = [
  {
    id: 1,
    content: '选择赛道的三个核心维度：1. 兴趣和擅长 2. 市场需求 3. 变现能力，三者结合才能选出适合自己的赛道',
    timestamp: '2024-01-15',
    isPublic: true,
    author: '大鹏老师',
    authorAvatar: teacherAvatars[0],
    likes: 29,
    isMine: false
  },
  {
    id: 2,
    content: '账号定位的四步法：分析竞争对手 → 输出差异化 → 输出核心人设 → 确定内容方向',
    timestamp: '2024-01-14',
    isPublic: true,
    author: '我',
    authorAvatar: defaultUserAvatar,
    likes: 5,
    isMine: true
  }
]

// 模拟问答数据
const mockQAs: QAItem[] = [
  {
    id: 1,
    question: '老师，如何判断自己适合做哪个赛道呢？',
    asker: '学员小苹果',
    askerAvatar: teacherAvatars[1],
    askTime: '2024-01-15',
    answers: [
      {
        id: 1,
        content: '可以从兴趣、擅长、市场需求、变现能力这四个维度综合评估，建议先尝试3-5个方向，做小范围测试后再确定。',
        answerer: '大鹏老师',
        answererAvatar: teacherAvatars[0],
        answererIsTeacher: true,
        answerTime: '2024-01-15',
        likes: 42
      }
    ],
    views: 86,
    replies: 32
  },
  {
    id: 2,
    question: '如果已经做了账号，但是数据很差怎么办？',
    asker: '追梦人',
    askerAvatar: teacherAvatars[2],
    askTime: '2024-01-14',
    answers: [
      {
        id: 1,
        content: '建议先分析数据问题，是核心问题在哪，优化内容还是调整方向。',
        answerer: '大鹏老师',
        answererAvatar: teacherAvatars[0],
        answererIsTeacher: true,
        answerTime: '2024-01-14',
        likes: 19
      }
    ],
    views: 58,
    replies: 10
  }
]

// 模拟课程资料
const mockMaterials: CourseMaterial[] = [
  { id: 1, name: '配套讲义', type: 'PDF', size: '8.6MB', url: '#' },
  { id: 2, name: '实战案例库', type: 'PDF', size: '12.3MB', url: '#' },
  { id: 3, name: '工具清单', type: 'Excel', size: '2.1MB', url: '#' },
  { id: 4, name: '剪辑素材包', type: 'ZIP', size: '48.6MB', url: '#' },
  { id: 5, name: '思维导图', type: 'XMind', size: '3.2MB', url: '#' }
]

// 模拟推荐课程
const mockRecommendCourses = [
  { id: 4, title: 'AI短视频高手课', price: 199, students: '1.2万人学习', image: placeholderImages[3] },
  { id: 6, title: '直播带货高手课', price: 399, students: '8千人学习', image: placeholderImages[5] },
  { id: 7, title: '数据分析与增长实战', price: 299, students: '6千人学习', image: placeholderImages[6] },
  { id: 9, title: '爆款短视频文案创作', price: 129, students: '7千人学习', image: placeholderImages[8] },
  { id: 10, title: '抖音直播实战进阶', price: 299, students: '3千人学习', image: placeholderImages[9] }
]

/**
 * API: 获取课程学习详情
 */
export async function fetchCourseLearningDetail(courseId: number) {
  await delay(400)
  
  const course = courses.find(c => c.id === courseId)
  const myCourse = mockMyCourses.find(c => c.courseId === courseId)
  
  if (!course) {
    return { code: 404, data: null, message: '课程不存在' }
  }

  // 计算总体进度
  const totalLessons = mockCourseChapters.reduce((sum, ch) => sum + ch.lessons.length, 0)
  const completedLessons = mockCourseChapters.reduce((sum, ch) => sum + ch.lessons.filter(l => l.completed).length, 0)
  const progressPercent = myCourse?.progress ?? Math.round((completedLessons / totalLessons) * 100)

  // 找当前正在学习的课程
  let currentLessonIndex = 0
  for (let i = 0; i < mockCourseChapters.length; i++) {
    const ch = mockCourseChapters[i]
    for (let j = 0; j < ch.lessons.length; j++) {
      if (!ch.lessons[j].completed && !ch.lessons[j].locked) {
        currentLessonIndex = completedLessons - 1
        break
      }
    }
  }

  const detail: CourseLearningDetail = {
    courseId,
    title: course.title,
    chapterCount: mockCourseChapters.length,
    totalLessons,
    completedLessons,
    currentLessonIndex,
    progressPercent,
    estimatedTime: `预计完成时间 ${Math.max(0, Math.ceil((totalLessons - completedLessons) * 0.6))}小时`,
    chapters: JSON.parse(JSON.stringify(mockCourseChapters)),
    notes: mockNotes,
    qas: mockQAs,
    materials: mockMaterials,
    certificate: {
      unlocked: progressPercent >= 80,
      examPassed: progressPercent >= 100,
      title: `「${course.title}」结业证书`
    },
    learningStats: {
      totalHours: 12.6,
      streakDays: 15,
      completedCourses: 3,
      accuracyRate: 86,
      todayAchievement: '学习之星',
      todayAchievementPoints: 120
    },
    recommendCourses: mockRecommendCourses
  }

  return { code: 200, data: detail, message: 'success' }
}

/**
 * API: 更新学习进度（按lessonId）
 */
export async function completeLesson(courseId: number, chapterId: number, lessonId: number) {
  await delay(300)
  
  const chapter = mockCourseChapters.find(c => c.id === chapterId)
  if (!chapter) {
    return { code: 404, message: '章节不存在' }
  }
  
  const lesson = chapter.lessons.find(l => l.id === lessonId)
  if (!lesson) {
    return { code: 404, message: '课时不存在' }
  }
  
  lesson.completed = true
  chapter.completedCount = chapter.lessons.filter(l => l.completed).length
  
  return { code: 200, data: { chapterId, lessonId }, message: '学习进度已更新' }
}

/**
 * API: 添加学习笔记
 */
export async function addNote(courseId: number, content: string) {
  await delay(200)
  const note: LearningNote = {
    id: Date.now(),
    content,
    timestamp: new Date().toISOString().split('T')[0],
    isPublic: true,
    author: '我',
    authorAvatar: defaultUserAvatar,
    likes: 0,
    isMine: true
  }
  mockNotes.unshift(note)
  return { code: 200, data: note, message: '笔记添加成功' }
}

/**
 * API: 添加问答
 */
export async function addQA(courseId: number, question: string) {
  await delay(200)
  const qa: QAItem = {
    id: Date.now(),
    question,
    asker: '我',
    askerAvatar: defaultUserAvatar,
    askTime: new Date().toISOString().split('T')[0],
    answers: [],
    views: 0,
    replies: 0
  }
  mockQAs.unshift(qa)
  return { code: 200, data: qa, message: '提问成功' }
}

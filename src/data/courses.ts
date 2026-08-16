export interface Course {
  id: number
  title: string
  subtitle?: string
  teacher: string
  teacherAvatar: string
  teacherTitle: string
  students: string
  rating: number
  reviews: number
  price: number
  originalPrice: number
  image: string
  tags: string[]
  category: string
  duration?: string
  videoCount?: number
  description?: string
  highlights?: string[]
  curriculum?: { title: string; lessons: { title: string; duration: string; free?: boolean }[] }[]
}

export interface Teacher {
  id: number
  name: string
  avatar: string
  title: string
  students: string
  courses: number
  rating: number
  tags: string[]
}

export interface Category {
  id: string
  name: string
  icon: string
  count: number
}

// 本地渐变 SVG 占位图（data URL，不依赖外部网络，可保证离线加载）
const svgCover = (colors: string[], label: string) => {
  const g = encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 250"><defs><linearGradient id="g" x1="0" x2="1" y1="0" y2="1"><stop offset="0%" stop-color="${colors[0]}"/><stop offset="50%" stop-color="${colors[1]}"/><stop offset="100%" stop-color="${colors[2]}"/></linearGradient></defs><rect width="400" height="250" fill="url(#g)"/><g fill="rgba(255,255,255,0.08)"><circle cx="50" cy="60" r="70"/><circle cx="360" cy="200" r="100"/><circle cx="300" cy="40" r="50"/></g><g fill="none" stroke="rgba(255,255,255,0.18)" stroke-width="1"><line x1="0" y1="40" x2="400" y2="40"/><line x1="0" y1="90" x2="400" y2="90"/><line x1="0" y1="140" x2="400" y2="140"/><line x1="0" y1="190" x2="400" y2="190"/></g><text x="200" y="130" font-family="sans-serif" font-size="26" font-weight="700" fill="#fff" text-anchor="middle" opacity="0.95">${label}</text><text x="200" y="165" font-family="sans-serif" font-size="14" fill="#fff" text-anchor="middle" opacity="0.75">DOUYIN 抖音课程 · 知识付费</text></svg>`)
  return `data:image/svg+xml;charset=utf-8,${g}`
}

const svgAvatar = (c1: string, c2: string, initial: string) => {
  const g = encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><defs><linearGradient id="a" x1="0" x2="1" y1="0" y2="1"><stop offset="0%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/></linearGradient></defs><rect width="200" height="200" fill="url(#a)"/><g fill="rgba(255,255,255,0.25)"><circle cx="100" cy="75" r="28"/><path d="M40 190 C40 140, 160 140, 160 190 Z"/></g><text x="100" y="150" font-family="sans-serif" font-size="60" font-weight="700" fill="#fff" text-anchor="middle">${initial}</text></svg>`)
  return `data:image/svg+xml;charset=utf-8,${g}`
}

// 课程封面图 (400x250)
export const placeholderImages = [
  svgCover(['#6d28d9', '#4f46e5', '#0ea5e9'], '短视频运营'),
  svgCover(['#ec4899', '#8b5cf6', '#3b82f6'], 'AI 智能剪辑'),
  svgCover(['#ef4444', '#f97316', '#f59e0b'], '直播带货实战'),
  svgCover(['#0891b2', '#6366f1', '#8b5cf6'], '抖音获客变现'),
  svgCover(['#be185d', '#c026d3', '#8b5cf6'], '爆款文案创作'),
  svgCover(['#1e40af', '#2563eb', '#06b6d4'], '剪辑进阶课'),
  svgCover(['#b45309', '#d97706', '#ec4899'], '抖店运营精通'),
  svgCover(['#15803d', '#10b981', '#06b6d4'], '剪映全能课'),
  svgCover(['#4c1d95', '#9333ea', '#ec4899'], 'IP 打造训练营'),
  svgCover(['#0f766e', '#0891b2', '#3b82f6'], 'ChatGPT 应用')
]

// 头像图 (200x200)
export const teacherAvatars = [
  svgAvatar('#8b5cf6', '#3b82f6', '大'),
  svgAvatar('#ec4899', '#8b5cf6', '小'),
  svgAvatar('#f97316', '#ef4444', 'K'),
  svgAvatar('#06b6d4', '#8b5cf6', 'C'),
  svgAvatar('#10b981', '#06b6d4', '杰')
]

// 用户头像
const userAvatars = [
  svgAvatar('#ef4444', '#f59e0b', '学'),
  svgAvatar('#22c55e', '#06b6d4', '学'),
  svgAvatar('#a855f7', '#ec4899', '学'),
  svgAvatar('#0ea5e9', '#6366f1', '学'),
  svgAvatar('#f43f5e', '#eab308', '学')
]

export const categories: Category[] = [
  { id: 'all', name: '全部课程', icon: '📚', count: 1286 },
  { id: 'short-video', name: '短视频运营', icon: '🎬', count: 386 },
  { id: 'live', name: '直播带货', icon: '📱', count: 278 },
  { id: 'content', name: '内容创作', icon: '✍️', count: 192 },
  { id: 'ecommerce', name: '电商营销', icon: '🛒', count: 163 },
  { id: 'ai', name: 'AI工具应用', icon: '🤖', count: 132 },
  { id: 'editing', name: '剪辑后期', icon: '✂️', count: 114 },
  { id: 'personal', name: '个人成长', icon: '🌱', count: 98 },
  { id: 'career', name: '职场技能', icon: '💼', count: 123 }
]

export const teachers: Teacher[] = [
  { id: 1, name: '大鹏老师', avatar: teacherAvatars[0], title: '短视频运营实战专家', students: '10万+', courses: 3, rating: 4.9, tags: ['0粉丝爆款', '实战案例'] },
  { id: 2, name: '小雨老师', avatar: teacherAvatars[1], title: 'AI高效实战专家', students: '8万+', courses: 4, rating: 4.8, tags: ['AI提效', '爆款标题'] },
  { id: 3, name: '老K老师', avatar: teacherAvatars[2], title: '直播操盘手', students: '9.2万+', courses: 5, rating: 4.9, tags: ['直播运营', '0基础起号'] },
  { id: 4, name: 'Cassie老师', avatar: teacherAvatars[3], title: '内容创作专家', students: '8.6万+', courses: 4, rating: 4.9, tags: ['爆款公式', '文案写作'] },
  { id: 5, name: '阿杰老师', avatar: teacherAvatars[4], title: '文案写作专家', students: '5.4万+', courses: 3, rating: 4.8, tags: ['10W+爆款', '短视频文案'] }
]

export const courses: Course[] = [
  {
    id: 1,
    title: '短视频运营实战课',
    subtitle: '从0到打造爆款账号的全流程教程',
    teacher: '大鹏老师',
    teacherAvatar: teacherAvatars[0],
    teacherTitle: '短视频运营实战专家',
    students: '12.6万人学习',
    rating: 4.9,
    reviews: 1286,
    price: 299,
    originalPrice: 699,
    image: placeholderImages[0],
    tags: ['HOT', '实战项目'],
    category: 'short-video',
    duration: '68课时',
    videoCount: 68,
    description: '本课系统讲解短视频运营全流程，从账号定位、内容策划、拍摄剪辑、文案撰写到数据分析，手把手教你打造爆款账号。',
    highlights: ['账号定位', '内容创作', '拍摄剪辑', '运营增长', '数据分析', '变现模式'],
    curriculum: [
      {
        title: '第1章 账号定位与规划',
        lessons: [
          { title: '如何找到适合自己的赛道', duration: '12:36', free: true },
          { title: '账号定位的核心方法论', duration: '18:45' },
          { title: '个人IP打造完整流程', duration: '19:20' }
        ]
      },
      {
        title: '第2章 内容创作与剧本',
        lessons: [
          { title: '爆款内容结构解析', duration: '15:30' },
          { title: '短视频剧本写作技巧', duration: '22:15' }
        ]
      },
      {
        title: '第3章 拍摄与剪辑技巧',
        lessons: [
          { title: '手机拍摄高阶玩法', duration: '20:00' },
          { title: '剪辑节奏与转场设计', duration: '25:30' }
        ]
      }
    ]
  },
  {
    id: 2,
    title: 'AI智能剪辑高手课',
    subtitle: 'AI工具高效剪辑与创意实操',
    teacher: '小雨老师',
    teacherAvatar: teacherAvatars[1],
    teacherTitle: 'AI高效实战专家',
    students: '8.7万人学习',
    rating: 4.8,
    reviews: 845,
    price: 199,
    originalPrice: 599,
    image: placeholderImages[1],
    tags: ['NEW', '零基础'],
    category: 'ai',
    duration: '48课时',
    videoCount: 48
  },
  {
    id: 3,
    title: '直播带货实战课',
    subtitle: '从零打造高转化直播间',
    teacher: '老K老师',
    teacherAvatar: teacherAvatars[2],
    teacherTitle: '直播操盘手',
    students: '9.2万人学习',
    rating: 4.9,
    reviews: 1020,
    price: 399,
    originalPrice: 699,
    image: placeholderImages[2],
    tags: ['热销'],
    category: 'live',
    duration: '52课时',
    videoCount: 52
  },
  {
    id: 4,
    title: '抖音获客变现实战课',
    subtitle: '精通引流快速变现',
    teacher: 'Cassie老师',
    teacherAvatar: teacherAvatars[3],
    teacherTitle: '内容创作专家',
    students: '8.6万人学习',
    rating: 4.9,
    reviews: 1108,
    price: 299,
    originalPrice: 699,
    image: placeholderImages[3],
    tags: ['热门'],
    category: 'marketing',
    duration: '45课时',
    videoCount: 45
  },
  {
    id: 5,
    title: '短视频文案创作课',
    subtitle: '爆款文案写作技巧',
    teacher: '阿杰老师',
    teacherAvatar: teacherAvatars[4],
    teacherTitle: '文案写作专家',
    students: '5.4万人学习',
    rating: 4.7,
    reviews: 742,
    price: 129,
    originalPrice: 499,
    image: placeholderImages[4],
    tags: ['限时优惠'],
    category: 'content',
    duration: '36课时',
    videoCount: 36
  },
  {
    id: 6,
    title: '短视频剪辑进阶课',
    subtitle: '专业级剪辑手法与特效',
    teacher: '大鹏老师',
    teacherAvatar: teacherAvatars[0],
    teacherTitle: '短视频运营实战专家',
    students: '6.8万人学习',
    rating: 4.8,
    reviews: 915,
    price: 249,
    originalPrice: 599,
    image: placeholderImages[5],
    tags: ['热门'],
    category: 'editing',
    duration: '45课时',
    videoCount: 45
  },
  {
    id: 7,
    title: '抖店运营从入门到精通',
    subtitle: '店铺搭建与流量爆破',
    teacher: '老K老师',
    teacherAvatar: teacherAvatars[2],
    teacherTitle: '直播操盘手',
    students: '7.3万人学习',
    rating: 4.8,
    reviews: 923,
    price: 299,
    originalPrice: 699,
    image: placeholderImages[6],
    tags: ['推荐'],
    category: 'ecommerce',
    duration: '42课时',
    videoCount: 42
  },
  {
    id: 8,
    title: '剪映全能剪辑课',
    subtitle: '从入门到精通进阶案例',
    teacher: '大鹏老师',
    teacherAvatar: teacherAvatars[0],
    teacherTitle: '短视频运营实战专家',
    students: '10.2万人学习',
    rating: 4.9,
    reviews: 1520,
    price: 169,
    originalPrice: 499,
    image: placeholderImages[7],
    tags: ['HOT'],
    category: 'editing',
    duration: '38课时',
    videoCount: 38
  },
  {
    id: 9,
    title: '短视频IP打造训练营',
    subtitle: '个人IP定位与高效变现',
    teacher: 'Cassie老师',
    teacherAvatar: teacherAvatars[3],
    teacherTitle: '内容创作专家',
    students: '3.6万人学习',
    rating: 4.8,
    reviews: 567,
    price: 599,
    originalPrice: 1299,
    image: placeholderImages[8],
    tags: ['会员专享'],
    category: 'personal',
    duration: '60课时',
    videoCount: 60
  },
  {
    id: 10,
    title: 'ChatGPT高效应用课',
    subtitle: 'AI赋能内容创作与办公效率',
    teacher: '小雨老师',
    teacherAvatar: teacherAvatars[1],
    teacherTitle: 'AI高效实战专家',
    students: '6.2万人学习',
    rating: 4.8,
    reviews: 812,
    price: 99,
    originalPrice: 299,
    image: placeholderImages[9],
    tags: ['限时特惠'],
    category: 'ai',
    duration: '28课时',
    videoCount: 28
  },
  {
    id: 11,
    title: '手机摄影大师课',
    subtitle: '零基础拍出电影感大片',
    teacher: '阿杰老师',
    teacherAvatar: teacherAvatars[4],
    teacherTitle: '文案写作专家',
    students: '6.7万人学习',
    rating: 4.7,
    reviews: 658,
    price: 159,
    originalPrice: 299,
    image: placeholderImages[0],
    tags: ['NEW'],
    category: 'content',
    duration: '32课时',
    videoCount: 32
  },
  {
    id: 12,
    title: '数据分析与增长实战',
    subtitle: '数据驱动业务增长',
    teacher: 'Cassie老师',
    teacherAvatar: teacherAvatars[3],
    teacherTitle: '内容创作专家',
    students: '5.6万人学习',
    rating: 4.8,
    reviews: 436,
    price: 299,
    originalPrice: 699,
    image: placeholderImages[2],
    tags: ['精品'],
    category: 'ecommerce',
    duration: '40课时',
    videoCount: 40
  }
]

export const getCourseById = (id: number) => courses.find(c => c.id === id)
export const getCoursesByCategory = (categoryId: string) => {
  if (categoryId === 'all') return courses
  return courses.filter(c => c.category === categoryId)
}

export const testimonials = [
  { id: 1, name: '小米粥', avatar: userAvatars[0], rating: 5, content: '课程非常实用，老师讲解清晰易懂，跟着做了两个月，粉丝涨了3倍！推荐给大家！' },
  { id: 2, name: '豆浆小白', avatar: userAvatars[1], rating: 5, content: '从零基础开始学，一步步的视频课程，已涨粉2000+，感谢老师的细心指导！' },
  { id: 3, name: '李糖栗', avatar: userAvatars[2], rating: 5, content: '真的干货满满！课程质量高，超值，学完已经变现了。强烈推荐给想做抖音的朋友！' }
]

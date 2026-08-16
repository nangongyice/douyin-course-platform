<script setup lang="ts">
import { ref, onMounted, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { gsap } from 'gsap'
import CourseCard from '@/components/CourseCard.vue'
import TeacherCard from '@/components/TeacherCard.vue'
import { courses, teachers, categories, testimonials } from '@/data/courses'

const router = useRouter()
const hotCourses = courses.slice(0, 5)
const visibleCount = ref(4)
const showAllTeachers = ref(false)

const quickEntries = [
  { icon: '🎯', name: '新课推荐', desc: '0元学习', color: 'from-brand-purple to-brand-blue' },
  { icon: '📚', name: '免费好课', desc: '学完赠费用', color: 'from-brand-cyan to-brand-blue' },
  { icon: '💡', name: '实战干货', desc: '学完就能用', color: 'from-brand-pink to-brand-purple' },
  { icon: '🎓', name: '名师指导', desc: '大咖直播课', color: 'from-brand-yellow to-brand-pink' },
  { icon: '🗺️', name: '学习路径', desc: '系统化学习', color: 'from-brand-green to-brand-cyan' },
  { icon: '🏆', name: '证书认证', desc: '官方认证', color: 'from-brand-purple to-brand-pink' },
  { icon: '💬', name: '社区交流', desc: '加入学习圈', color: 'from-brand-blue to-brand-cyan' },
  { icon: '🛡️', name: '7天退款', desc: '放心购买', color: 'from-brand-red to-brand-pink' }
]

const scrollToCourses = () => {
  document.getElementById('courses')?.scrollIntoView({ behavior: 'smooth' })
}

onMounted(() => {
  nextTick(() => {
    const ctx = gsap.context(() => {
      gsap.from('.hero-title', {
        y: 40, opacity: 0, duration: 1, ease: 'power3.out'
      })
      gsap.from('.hero-subtitle', {
        y: 20, opacity: 0, duration: 0.8, delay: 0.3, ease: 'power3.out'
      })
      gsap.from('.hero-buttons', {
        y: 20, opacity: 0, duration: 0.8, delay: 0.5, ease: 'power3.out'
      })
      gsap.from('.hero-stats', {
        y: 20, opacity: 0, duration: 0.8, delay: 0.7, ease: 'power3.out'
      })
      gsap.from('.hero-visual', {
        x: 60, opacity: 0, duration: 1, delay: 0.3, ease: 'power3.out'
      })
      gsap.from('.quick-entry', {
        y: 30, opacity: 0, duration: 0.6, stagger: 0.1, delay: 0.8, ease: 'power3.out'
      })
    })
    return () => ctx.revert()
  })
})
</script>

<template>
  <div>
    <!-- Hero Banner -->
    <section class="relative overflow-hidden pt-24 pb-16 md:pt-32 md:pb-24">
      <div class="absolute inset-0 bg-gradient-hero"></div>
      <div class="absolute inset-0 bg-grid opacity-30"></div>
      
      <div class="absolute top-1/4 left-10 w-64 h-64 bg-brand-purple/20 rounded-full blur-3xl animate-float"></div>
      <div class="absolute bottom-1/4 right-10 w-80 h-80 bg-brand-blue/20 rounded-full blur-3xl animate-float" style="animation-delay: 2s"></div>
      <div class="absolute top-1/2 right-1/4 w-48 h-48 bg-brand-pink/15 rounded-full blur-3xl animate-float" style="animation-delay: 4s"></div>

      <div class="container-custom relative z-10">
        <div class="grid lg:grid-cols-2 gap-12 items-center">
          <div class="space-y-6">
            <div class="inline-flex items-center gap-2 bg-white/5 border border-brand-purple/30 rounded-full px-4 py-2">
              <span class="w-2 h-2 bg-brand-purple rounded-full animate-pulse"></span>
              <span class="text-sm text-brand-text-secondary">抖音生态 · 官方合作平台</span>
            </div>

            <h1 class="hero-title text-4xl md:text-5xl lg:text-6xl font-bold leading-tight">
              <span class="text-white">30天掌握</span><br/>
              <span class="text-gradient">短视频运营</span><span class="text-white">核心方法</span>
            </h1>

            <p class="hero-subtitle text-lg text-brand-text-secondary max-w-lg">
              从0开始打造爆款账号，快速涨粉变现。系统课程 + 实战指导 + 社群答疑，助你成为下一个抖音达人。
            </p>

            <div class="hero-buttons flex flex-wrap gap-4">
              <button @click="router.push('/learning/1')" class="btn-primary text-lg px-8 py-4 flex items-center gap-2">
                立即学习
                <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M5 12h14M12 5l7 7-7 7"/>
                </svg>
              </button>
              <button @click="scrollToCourses" class="btn-secondary text-lg px-8 py-4">
                了解更多
              </button>
            </div>

            <div class="hero-stats flex gap-8 pt-4">
              <div class="text-center">
                <div class="text-2xl font-bold text-gradient">10W+</div>
                <div class="text-xs text-brand-text-muted">学员学习</div>
              </div>
              <div class="text-center">
                <div class="text-2xl font-bold text-gradient">99%</div>
                <div class="text-xs text-brand-text-muted">好评率</div>
              </div>
              <div class="text-center">
                <div class="text-2xl font-bold text-gradient">30天</div>
                <div class="text-xs text-brand-text-muted">实战提升</div>
              </div>
            </div>
          </div>

          <div class="hero-visual relative">
            <div class="relative w-full aspect-[4/5] max-w-md mx-auto">
              <div class="absolute inset-0 bg-gradient-to-br from-brand-purple/30 via-brand-blue/20 to-brand-pink/20 rounded-3xl blur-2xl"></div>
              
              <div class="relative w-full h-full bg-brand-card rounded-3xl border border-brand-border overflow-hidden">
                <!-- Hero 视觉卡：本地 SVG 渐变插图（避免 ORB 拦截外部图） -->
                <svg class="w-full h-full" viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
                  <defs>
                    <linearGradient id="heroBg" x1="0" x2="1" y1="0" y2="1">
                      <stop offset="0%" stop-color="#4c1d95"/>
                      <stop offset="45%" stop-color="#8b5cf6"/>
                      <stop offset="100%" stop-color="#0ea5e9"/>
                    </linearGradient>
                    <radialGradient id="heroGlow1" cx="80%" cy="20%" r="60%">
                      <stop offset="0%" stop-color="#ec4899" stop-opacity="0.55"/>
                      <stop offset="100%" stop-color="#ec4899" stop-opacity="0"/>
                    </radialGradient>
                    <radialGradient id="heroGlow2" cx="20%" cy="80%" r="60%">
                      <stop offset="0%" stop-color="#06b6d4" stop-opacity="0.5"/>
                      <stop offset="100%" stop-color="#06b6d4" stop-opacity="0"/>
                    </radialGradient>
                  </defs>
                  <rect width="400" height="500" fill="url(#heroBg)"/>
                  <rect width="400" height="500" fill="url(#heroGlow1)"/>
                  <rect width="400" height="500" fill="url(#heroGlow2)"/>
                  <!-- 装饰圆环 -->
                  <g fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="1">
                    <circle cx="320" cy="100" r="60"/>
                    <circle cx="320" cy="100" r="90"/>
                    <circle cx="320" cy="100" r="120"/>
                  </g>
                  <!-- 播放按钮 -->
                  <g transform="translate(200, 230)">
                    <circle r="56" fill="rgba(255,255,255,0.12)" stroke="rgba(255,255,255,0.35)" stroke-width="2"/>
                    <circle r="42" fill="rgba(255,255,255,0.18)"/>
                    <polygon points="-14,-20 -14,20 18,0" fill="#fff"/>
                  </g>
                  <text x="200" y="340" font-family="sans-serif" font-size="22" font-weight="700" fill="#fff" text-anchor="middle">名师教学 · 实战为核</text>
                  <text x="200" y="370" font-family="sans-serif" font-size="14" fill="rgba(255,255,255,0.75)" text-anchor="middle">MASTERCLASS ON DOUYIN</text>
                </svg>
                
                <div class="absolute inset-0 bg-gradient-to-t from-brand-card via-transparent to-transparent"></div>
                
                <div class="absolute bottom-4 left-4 right-4">
                  <div class="glass-card p-4 rounded-xl">
                    <div class="flex items-center justify-between mb-2">
                      <div class="text-xs text-brand-text-muted">今日新增学员</div>
                      <div class="text-xs text-brand-green flex items-center gap-1">
                        <svg class="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                          <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/>
                        </svg>
                        +1278↑
                      </div>
                    </div>
                    <div class="text-2xl font-bold text-white">128,680</div>
                  </div>
                </div>

                <div class="absolute top-4 right-4 glass-card px-3 py-2 rounded-xl animate-float" style="animation-delay: 1s">
                  <div class="flex items-center gap-2">
                    <div class="w-2 h-2 bg-brand-green rounded-full animate-pulse"></div>
                    <div class="text-xs text-white">
                      <div>累计学员</div>
                      <div class="font-bold">125,000+</div>
                    </div>
                  </div>
                </div>

                <div class="absolute top-1/3 -left-4 glass-card px-3 py-2 rounded-xl animate-float" style="animation-delay: 2s">
                  <div class="text-xs text-white">
                    <div class="flex items-center gap-1">
                      <span>⭐⭐⭐⭐⭐</span>
                    </div>
                    <div>口碑好课 值得信赖</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Quick Entries -->
    <section class="container-custom py-8">
      <div class="grid grid-cols-4 md:grid-cols-8 gap-3">
        <div 
          v-for="(entry, i) in quickEntries" 
          :key="entry.name"
          class="quick-entry glass-card p-4 rounded-card text-center cursor-pointer hover:border-brand-purple/30 transition-all duration-300 hover:-translate-y-1"
          :style="{ transitionDelay: `${i * 50}ms` }"
        >
          <div class="text-3xl mb-2">{{ entry.icon }}</div>
          <div class="text-sm font-medium text-white">{{ entry.name }}</div>
          <div class="text-xs text-brand-text-muted">{{ entry.desc }}</div>
        </div>
      </div>
    </section>

    <!-- Hot Courses -->
    <section id="courses" class="container-custom py-16">
      <div class="flex items-end justify-between mb-8">
        <div>
          <h2 class="section-title">
            <span class="text-brand-red">🔥</span> 
            <span class="text-white">热门课程</span>
          </h2>
          <p class="section-subtitle">精选爆款课程，助你快速上手</p>
        </div>
        <button @click="router.push('/courses')" class="text-brand-purple text-sm hover:underline flex items-center gap-1">
          查看更多
          <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M5 12h14M12 5l7 7-7 7"/>
          </svg>
        </button>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <CourseCard 
          v-for="course in hotCourses.slice(0, visibleCount)" 
          :key="course.id" 
          :course="course" 
        />
      </div>

      <div v-if="hotCourses.length > visibleCount" class="text-center mt-8">
        <button 
          @click="visibleCount = visibleCount === 4 ? hotCourses.length : 4"
          class="btn-secondary"
        >
          {{ visibleCount === 4 ? '展开更多' : '收起' }}
        </button>
      </div>
    </section>

    <!-- Categories -->
    <section class="container-custom py-16">
      <div class="flex items-end justify-between mb-8">
        <div>
          <h2 class="section-title text-white">课程分类</h2>
          <p class="section-subtitle">选择你感兴趣的方向</p>
        </div>
        <button @click="router.push('/courses')" class="text-brand-purple text-sm hover:underline flex items-center gap-1">
          全部分类
          <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M5 12h14M12 5l7 7-7 7"/>
          </svg>
        </button>
      </div>

      <div class="grid grid-cols-4 md:grid-cols-8 gap-3">
        <div 
          v-for="cat in categories.slice(1)" 
          :key="cat.id"
          @click="router.push({ path: '/courses', query: { cat: cat.id } })"
          class="glass-card p-4 rounded-card text-center cursor-pointer hover:border-brand-purple/30 transition-all duration-300 hover:-translate-y-1 group"
        >
          <div class="text-2xl mb-2 group-hover:scale-110 transition-transform">{{ cat.icon }}</div>
          <div class="text-sm font-medium text-white group-hover:text-brand-purple transition-colors">{{ cat.name }}</div>
          <div class="text-xs text-brand-text-muted">{{ cat.count }}门</div>
        </div>
      </div>
    </section>

    <!-- Teachers -->
    <section class="container-custom py-16">
      <div class="flex items-end justify-between mb-8">
        <div>
          <h2 class="section-title text-white">大咖讲师</h2>
          <p class="section-subtitle">行业领军人物，倾囊相授</p>
        </div>
        <button class="text-brand-purple text-sm hover:underline flex items-center gap-1" @click="showAllTeachers = !showAllTeachers">
          {{ showAllTeachers ? '收起' : '查看更多' }}
          <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M5 12h14M12 5l7 7-7 7"/>
          </svg>
        </button>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <TeacherCard 
          v-for="teacher in (showAllTeachers ? teachers : teachers.slice(0, 5))" 
          :key="teacher.id" 
          :teacher="teacher" 
        />
      </div>
    </section>

    <!-- Stats / Testimonials -->
    <section class="container-custom py-16">
      <div class="glass-card p-8 md:p-12 rounded-card relative overflow-hidden">
        <div class="absolute inset-0 bg-gradient-to-r from-brand-purple/10 via-brand-blue/10 to-brand-pink/10"></div>
        
        <div class="relative z-10">
          <div class="grid grid-cols-2 md:grid-cols-4 gap-8 mb-12">
            <div class="text-center">
              <div class="text-3xl md:text-4xl font-bold text-gradient mb-2">100,000+</div>
              <div class="text-brand-text-secondary">累计学员</div>
            </div>
            <div class="text-center">
              <div class="text-3xl md:text-4xl font-bold text-gradient mb-2">2,000,000+</div>
              <div class="text-brand-text-secondary">课程学习人次</div>
            </div>
            <div class="text-center">
              <div class="text-3xl md:text-4xl font-bold text-gradient mb-2">95%</div>
              <div class="text-brand-text-secondary">学员满意度</div>
            </div>
            <div class="text-center">
              <div class="text-3xl md:text-4xl font-bold text-gradient mb-2">300,000+</div>
              <div class="text-brand-text-secondary">学员成功变现</div>
            </div>
          </div>

          <div class="grid md:grid-cols-3 gap-6">
            <div v-for="t in testimonials" :key="t.id" class="glass-card p-4 rounded-card">
              <div class="flex items-center gap-3 mb-3">
                <img :src="t.avatar" :alt="t.name" class="w-10 h-10 rounded-full object-cover" />
                <div>
                  <div class="font-medium text-white">{{ t.name }}</div>
                  <div class="text-brand-yellow text-sm">⭐⭐⭐⭐⭐</div>
                </div>
              </div>
              <p class="text-sm text-brand-text-secondary line-clamp-3">{{ t.content }}</p>
            </div>
          </div>

          <div class="text-center mt-8">
            <div class="text-brand-text-muted text-sm">他们都在泥城成长 →</div>
          </div>
        </div>
      </div>
    </section>

    <!-- CTA -->
    <section class="container-custom py-16">
      <div class="relative glass-card p-8 md:p-12 rounded-card overflow-hidden">
        <div class="absolute inset-0 bg-gradient-to-r from-brand-purple/20 via-brand-pink/20 to-brand-blue/20"></div>
        <div class="absolute top-0 right-0 w-64 h-64 bg-brand-pink/20 rounded-full blur-3xl"></div>
        
        <div class="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h2 class="text-2xl md:text-3xl font-bold text-white mb-2">加入100,000+的学习行列</h2>
            <p class="text-brand-text-secondary">开启你的短视频变现之路</p>
            <div class="flex flex-wrap gap-4 mt-4">
              <span class="text-sm text-brand-text-secondary flex items-center gap-2">
                <svg class="w-4 h-4 text-brand-purple" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
                </svg>
                系统化课程体系
              </span>
              <span class="text-sm text-brand-text-secondary flex items-center gap-2">
                <svg class="w-4 h-4 text-brand-purple" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
                </svg>
                实战实操教学
              </span>
              <span class="text-sm text-brand-text-secondary flex items-center gap-2">
                <svg class="w-4 h-4 text-brand-purple" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
                </svg>
                7天无理由退款
              </span>
              <span class="text-sm text-brand-text-secondary flex items-center gap-2">
                <svg class="w-4 h-4 text-brand-purple" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
                </svg>
                专属社群服务
              </span>
            </div>
          </div>
          <button @click="router.push('/courses')" class="btn-cta text-lg px-10 py-4">
            立即加入学习
          </button>
        </div>
      </div>
    </section>
  </div>
</template>

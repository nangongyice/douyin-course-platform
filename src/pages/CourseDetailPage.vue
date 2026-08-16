<script setup lang="ts">
import { ref, computed, onMounted, watch, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { gsap } from 'gsap'
import VideoPlayer from '@/components/VideoPlayer.vue'
import BuyButton from '@/components/BuyButton.vue'
import CourseCard from '@/components/CourseCard.vue'
import { getCourseById, courses } from '@/data/courses'

const route = useRoute()
const router = useRouter()

const course = ref(getCourseById(Number(route.params.id)) || courses[0])
const activeTab = ref('intro')
const expandedChapters = ref<number[]>([0])
const activeLesson = ref<number | null>(null)

watch(() => route.params.id, (id) => {
  course.value = getCourseById(Number(id)) || courses[0]
  expandedChapters.value = [0]
  activeLesson.value = null
})

const relatedCourses = computed(() => {
  return courses.filter(c => c.id !== course.value?.id).slice(0, 6)
})

const tabs = [
  { id: 'intro', name: '课程介绍' },
  { id: 'curriculum', name: `课程目录 (${course.value?.videoCount || 0})` },
  { id: 'reviews', name: `学员评价 (${course.value?.reviews || 0})` },
  { id: 'faq', name: '常见问题' }
]

const toggleChapter = (index: number) => {
  const i = expandedChapters.value.indexOf(index)
  if (i > -1) expandedChapters.value.splice(i, 1)
  else expandedChapters.value.push(index)
}

const playLesson = (lessonIndex: number) => {
  activeLesson.value = lessonIndex
}

onMounted(() => {
  nextTick(() => {
    const ctx = gsap.context(() => {
      gsap.from('.detail-animate', {
        y: 30, opacity: 0, duration: 0.8, stagger: 0.1, ease: 'power3.out'
      })
    })
    return () => ctx.revert()
  })
})
</script>

<template>
  <div class="pt-16">
    <div class="container-custom py-6">
      <div class="flex items-center gap-2 text-sm text-brand-text-muted mb-6">
        <router-link to="/" class="hover:text-brand-purple">首页</router-link>
        <span>/</span>
        <router-link to="/courses" class="hover:text-brand-purple">课程商城</router-link>
        <span>/</span>
        <span class="text-white line-clamp-1">{{ course?.title }}</span>
      </div>

      <div class="grid lg:grid-cols-[1fr_380px] gap-8">
        <div class="space-y-6">
          <div class="detail-animate flex items-center gap-2 mb-2">
            <span v-for="tag in course?.tags" :key="tag" 
              class="tag bg-brand-red text-white">{{ tag }}</span>
            <span class="tag bg-brand-purple text-white">实战项目</span>
            <span class="tag bg-brand-green text-white">高学习量</span>
            <span class="tag bg-brand-yellow text-black">推荐</span>
          </div>

          <h1 class="detail-animate text-3xl md:text-4xl font-bold text-white mb-3">{{ course?.title }}</h1>
          <p class="detail-animate text-lg text-brand-text-secondary mb-6">{{ course?.subtitle }}</p>

          <div class="detail-animate flex items-center gap-6 text-sm text-brand-text-secondary mb-6 flex-wrap">
            <span class="flex items-center gap-1">
              <svg class="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
              </svg>
              {{ course?.students }}
            </span>
            <span class="flex items-center gap-1">
              <svg class="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
              </svg>
              {{ course?.rating }}分
            </span>
            <span class="flex items-center gap-1">
              <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
              </svg>
              约{{ (course?.videoCount ?? 0) * 12 }}小时
            </span>
            <span>更新于 2024.03.15</span>
          </div>

          <!-- Video Player -->
          <div class="detail-animate">
            <VideoPlayer 
              :poster="course?.image" 
              :title="activeLesson !== null && course?.curriculum ? course.curriculum[Math.floor(activeLesson / 3)].lessons[activeLesson % 3]?.title : '课程预览'" 
            />
          </div>

          <!-- Thumbnails -->
          <div class="detail-animate flex gap-2 overflow-x-auto pb-2">
            <div 
              v-for="i in 5" 
              :key="i"
              class="flex-shrink-0 w-28 h-16 rounded-lg overflow-hidden cursor-pointer group relative"
            >
              <img :src="course?.image" class="w-full h-full object-cover group-hover:scale-110 transition-transform" />
              <div class="absolute inset-0 bg-black/30 flex items-center justify-center">
                <svg class="w-6 h-6 text-white" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M8 5v14l11-7z"/>
                </svg>
              </div>
            </div>
          </div>

          <!-- Teacher Info -->
          <div class="detail-animate glass-card p-6 rounded-card">
            <div class="flex items-center gap-4">
              <img :src="course?.teacherAvatar" :alt="course?.teacher" 
                class="w-16 h-16 rounded-full object-cover ring-2 ring-brand-purple/50" />
              <div class="flex-1">
                <div class="flex items-center gap-2 mb-1">
                  <h3 class="text-lg font-semibold text-white">{{ course?.teacher }}</h3>
                  <svg class="w-5 h-5 text-brand-yellow" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                  </svg>
                  <span class="text-xs text-brand-text-muted">粉丝认证 · 金V</span>
                </div>
                <p class="text-brand-text-secondary text-sm mb-2">{{ course?.teacherTitle }}</p>
                <div class="flex items-center gap-4 text-xs text-brand-text-muted">
                  <span>累计教学 <span class="text-brand-purple">{{ course?.students }}</span></span>
                  <span>好评率 <span class="text-brand-purple">98%</span></span>
                </div>
              </div>
              <div class="flex gap-2">
                <button class="px-4 py-2 text-sm text-white bg-gradient-to-r from-brand-purple to-brand-blue rounded-btn">
                  关注讲师
                </button>
                <button class="px-4 py-2 text-sm text-brand-text-secondary bg-white/5 rounded-btn">
                  <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M12 5v14M5 12h14"/>
                  </svg>
                </button>
              </div>
            </div>
          </div>

          <!-- Tabs -->
          <div class="glass-card rounded-card overflow-hidden">
            <div class="flex border-b border-brand-border">
              <button 
                v-for="tab in tabs" 
                :key="tab.id"
                @click="activeTab = tab.id"
                class="flex-1 px-6 py-4 text-sm font-medium transition-all"
                :class="activeTab === tab.id ? 'text-brand-purple border-b-2 border-brand-purple bg-white/5' : 'text-brand-text-secondary hover:text-white'"
              >
                {{ tab.name }}
              </button>
            </div>

            <div class="p-6">
              <div v-if="activeTab === 'intro'" class="space-y-6">
                <div>
                  <h3 class="text-lg font-semibold text-white mb-3">课程介绍</h3>
                  <p class="text-brand-text-secondary leading-relaxed">{{ course?.description }}</p>
                </div>

                <div>
                  <h3 class="text-lg font-semibold text-white mb-3">你将学会</h3>
                  <div class="grid grid-cols-2 md:grid-cols-3 gap-4">
                    <div v-for="highlight in (course?.highlights || ['账号定位','内容创作','拍摄剪辑','运营增长','数据分析','变现模式'])" 
                      :key="highlight"
                      class="glass-card p-4 rounded-card text-center hover:border-brand-purple/30 transition-all"
                    >
                      <div class="text-2xl mb-2">🎯</div>
                      <div class="text-sm text-white">{{ highlight }}</div>
                    </div>
                  </div>
                </div>
              </div>

              <div v-else-if="activeTab === 'curriculum'" class="space-y-4">
                <div v-if="course?.curriculum">
                  <div 
                    v-for="(chapter, ci) in course.curriculum" 
                    :key="ci"
                    class="glass-card rounded-card overflow-hidden"
                  >
                    <button 
                      @click="toggleChapter(ci)"
                      class="w-full flex items-center justify-between p-4 text-left hover:bg-white/5 transition-colors"
                    >
                      <span class="font-medium text-white">{{ chapter.title }}</span>
                      <svg 
                        class="w-5 h-5 text-brand-text-muted transition-transform"
                        :class="expandedChapters.includes(ci) ? 'rotate-180' : ''"
                        viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                      >
                        <polyline points="6 9 12 15 18 9"/>
                      </svg>
                    </button>
                    <div v-show="expandedChapters.includes(ci)" class="border-t border-brand-border">
                      <div 
                        v-for="(lesson, li) in chapter.lessons" 
                        :key="li"
                        @click="playLesson(ci * 3 + li)"
                        class="flex items-center justify-between p-3 px-4 hover:bg-white/5 cursor-pointer transition-colors"
                        :class="activeLesson === ci * 3 + li ? 'bg-brand-purple/10' : ''"
                      >
                        <div class="flex items-center gap-3">
                          <svg class="w-4 h-4 text-brand-text-muted" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M8 5v14l11-7z"/>
                          </svg>
                          <span class="text-sm text-white">{{ lesson.title }}</span>
                          <span v-if="lesson.free" class="tag bg-brand-green/20 text-brand-green">试看</span>
                        </div>
                        <span class="text-xs text-brand-text-muted">{{ lesson.duration }}</span>
                      </div>
                    </div>
                  </div>
                </div>
                <div v-else>
                  <div v-for="i in 6" :key="i" 
                    class="flex items-center justify-between p-3 glass-card rounded-card mb-2"
                  >
                    <div class="flex items-center gap-3">
                      <svg class="w-4 h-4 text-brand-text-muted" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M8 5v14l11-7z"/>
                      </svg>
                      <span class="text-sm text-white">第{{ i }}课时 视频内容 {{ i }}</span>
                    </div>
                    <div class="flex items-center gap-2">
                      <span class="text-xs text-brand-text-muted">12:3{{ i }}</span>
                      <span v-if="i === 1" class="tag bg-brand-green/20 text-brand-green">试看</span>
                    </div>
                  </div>
                </div>

                <div class="text-center pt-4">
                  <button class="btn-secondary">
                    展开更多课程
                  </button>
                </div>
              </div>

              <div v-else-if="activeTab === 'reviews'" class="space-y-4">
                <div class="flex items-center gap-6 pb-4 border-b border-brand-border">
                  <div class="text-center">
                    <div class="text-4xl font-bold text-brand-yellow">{{ course?.rating }}</div>
                    <div class="text-brand-yellow">⭐⭐⭐⭐⭐</div>
                    <div class="text-sm text-brand-text-muted">{{ course?.reviews }}评价</div>
                  </div>
                  <div class="flex-1 space-y-2">
                    <div v-for="star in [5,4,3,2,1]" :key="star" class="flex items-center gap-3">
                      <span class="text-xs text-brand-text-muted w-8">{{ star }}星</span>
                      <div class="flex-1 h-2 bg-white/10 rounded-full overflow-hidden">
                        <div class="h-full bg-brand-yellow rounded-full" :style="{ width: `${star === 5 ? 85 : star === 4 ? 10 : 3}%` }"></div>
                      </div>
                      <span class="text-xs text-brand-text-muted w-12 text-right">
                        {{ star === 5 ? Math.round(course!.reviews * 0.85) : star === 4 ? Math.round(course!.reviews * 0.1) : Math.round(course!.reviews * 0.03) }}
                      </span>
                    </div>
                  </div>
                </div>

                <div class="space-y-4">
                  <div v-for="i in 3" :key="i" class="glass-card p-4 rounded-card">
                    <div class="flex items-center gap-3 mb-2">
                      <img :src="course?.teacherAvatar" class="w-8 h-8 rounded-full" />
                      <div>
                        <div class="text-sm font-medium text-white">学员{{ i }}</div>
                        <div class="text-brand-yellow text-xs">⭐⭐⭐⭐⭐</div>
                      </div>
                    </div>
                    <p class="text-sm text-brand-text-secondary">课程非常实用，老师讲解清晰易懂，跟着做了两个月，粉丝涨了3倍！推荐给大家！</p>
                  </div>
                </div>
              </div>

              <div v-else-if="activeTab === 'faq'" class="space-y-3">
                <div v-for="(q, i) in [
                  { q: '购买后如何学习？', a: '购买成功后，课程将永久保留在您的账户中，您可以随时在学习中心进行学习。支持手机、电脑、平板多端学习。' },
                  { q: '学不会可以退款吗？', a: '我们提供7天无理由退款服务。如果在7天内觉得课程不适合您，可以申请全额退款。' },
                  { q: '课程有效期是多久？', a: '课程购买后永久有效，不限学习次数。我们会持续更新课程内容，更新内容您也可以免费学习。' },
                  { q: '需要有基础才能学习吗？', a: '我们的课程从零基础开始，循序渐进。即使您之前没有任何经验，也能轻松上手。' }
                ]" :key="i" class="glass-card rounded-card overflow-hidden">
                  <button @click="expandedChapters.includes(100 + i) ? expandedChapters.splice(expandedChapters.indexOf(100 + i), 1) : expandedChapters.push(100 + i)"
                    class="w-full flex items-center justify-between p-4 text-left hover:bg-white/5">
                    <span class="text-white font-medium">{{ q.q }}</span>
                    <svg class="w-5 h-5 text-brand-text-muted transition-transform"
                      :class="expandedChapters.includes(100 + i) ? 'rotate-180' : ''"
                      viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <polyline points="6 9 12 15 18 9"/>
                    </svg>
                  </button>
                  <div v-show="expandedChapters.includes(100 + i)" class="px-4 pb-4 text-sm text-brand-text-secondary">
                    {{ q.a }}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Related Courses -->
          <div class="mt-10">
            <h3 class="text-xl font-bold text-white mb-4">学员都在学</h3>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              <CourseCard v-for="c in relatedCourses" :key="c.id" :course="c" />
            </div>
          </div>
        </div>

        <!-- Right Sidebar -->
        <aside class="space-y-6">
          <div class="sticky top-24">
            <BuyButton :course="course!" />
          </div>

          <div class="glass-card p-6 rounded-card">
            <h3 class="font-semibold text-white mb-4 flex items-center gap-2">
              <svg class="w-5 h-5 text-brand-purple" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="4" y="4" width="16" height="16" rx="2"/><path d="M9 9h6v6H9z"/>
              </svg>
              课程资料
            </h3>
            <ul class="space-y-3">
              <li v-for="item in [
                { name: '配套讲义(PDF)', size: '8.6MB' },
                { name: '实战案例库(PDF)', size: '12.3MB' },
                { name: '工具清单(xlsx)', size: '2.1MB' },
                { name: '剪辑素材包(ZIP)', size: '48.6MB' }
              ]" :key="item.name" 
                class="flex items-center justify-between text-sm"
              >
                <span class="text-brand-text-secondary flex items-center gap-2">
                  <svg class="w-4 h-4 text-brand-purple" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/>
                  </svg>
                  {{ item.name }}
                </span>
                <span class="text-xs text-brand-text-muted">{{ item.size }}</span>
              </li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  </div>
</template>

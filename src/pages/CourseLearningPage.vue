<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { fetchCourseLearningDetail, completeLesson, addNote, addQA, defaultPoster, type CourseLearningDetail, type CourseChapter, type CourseLesson } from '@/services/mockApi'

const route = useRoute()
const router = useRouter()

const courseId = computed(() => Number(route.params.courseId))
const loading = ref(true)
const detail = ref<CourseLearningDetail | null>(null)
const currentLessonId = ref<number>(1)
const currentLessonTitle = ref('')
const videoProgress = ref(0)
const isPlaying = ref(false)

const activeTab = ref<'notes' | 'qa'>('notes')
const collapsedChapters = ref<Set<number>>(new Set())
const newNoteContent = ref('')
const newQuestion = ref('')
const showNoteInput = ref(false)
const showQAInput = ref(false)
const selectedChapterForNote = ref(1)
const noteChapterOptions = ref<{ id: number; title: string }[]>([])

function toggleChapter(chapterId: number) {
  if (collapsedChapters.value.has(chapterId)) {
    collapsedChapters.value.delete(chapterId)
  } else {
    collapsedChapters.value.add(chapterId)
  }
}

function isChapterCollapsed(chapterId: number) {
  return collapsedChapters.value.has(chapterId)
}

function selectLesson(lesson: CourseLesson, chapter: CourseChapter) {
  if (lesson.locked) return
  currentLessonId.value = lesson.id
  currentLessonTitle.value = `${chapter.title} · ${lesson.title}`
  videoProgress.value = 0
  isPlaying.value = false
}

function togglePlay() {
  isPlaying.value = !isPlaying.value
  if (isPlaying.value) {
    videoProgress.value = Math.min(100, videoProgress.value + 0.5)
  }
}

function markCurrentComplete() {
  if (!detail.value) return
  completeLesson(courseId.value, getCurrentChapterId(), currentLessonId.value)
  // Update local data
  const chapter = detail.value.chapters.find(c => c.lessons.some(l => l.id === currentLessonId.value))
  if (chapter) {
    const lesson = chapter.lessons.find(l => l.id === currentLessonId.value)
    if (lesson) {
      lesson.completed = true
      chapter.completedCount = chapter.lessons.filter(l => l.completed).length
      detail.value.completedLessons = detail.value.chapters.reduce((s, c) => s + c.lessons.filter(l => l.completed).length, 0)
      detail.value.progressPercent = Math.round((detail.value.completedLessons / detail.value.totalLessons) * 100)
    }
  }
  // Auto advance to next lesson
  goToNextLesson()
}

function getCurrentChapterId(): number {
  if (!detail.value) return 1
  for (const ch of detail.value.chapters) {
    if (ch.lessons.some(l => l.id === currentLessonId.value)) {
      return ch.id
    }
  }
  return 1
}

function goToNextLesson() {
  if (!detail.value) return
  for (const ch of detail.value.chapters) {
    for (const l of ch.lessons) {
      if (!l.completed && !l.locked) {
        selectLesson(l, ch)
        collapsedChapters.value.delete(ch.id)
        return
      }
    }
  }
}

async function submitNote() {
  if (!newNoteContent.value.trim()) return
  await addNote(courseId.value, newNoteContent.value.trim())
  if (detail.value) {
    detail.value.notes.unshift({
      id: Date.now(),
      content: newNoteContent.value.trim(),
      timestamp: new Date().toISOString().split('T')[0],
      isPublic: true,
      author: '我',
      authorAvatar: '',
      likes: 0,
      isMine: true
    })
  }
  newNoteContent.value = ''
  showNoteInput.value = false
}

async function submitQA() {
  if (!newQuestion.value.trim()) return
  await addQA(courseId.value, newQuestion.value.trim())
  if (detail.value) {
    detail.value.qas.unshift({
      id: Date.now(),
      question: newQuestion.value.trim(),
      asker: '我',
      askerAvatar: '',
      askTime: new Date().toISOString().split('T')[0],
      answers: [],
      views: 0,
      replies: 0
    })
  }
  newQuestion.value = ''
  showQAInput.value = false
}

function backToLearningCenter() {
  router.push('/learning-center')
}

onMounted(async () => {
  const res = await fetchCourseLearningDetail(courseId.value)
  if (res.code === 200 && res.data) {
    detail.value = res.data
    // Set initial lesson to the first non-completed unlocked lesson
    for (const ch of res.data.chapters) {
      for (const l of ch.lessons) {
        if (!l.completed && !l.locked) {
          currentLessonId.value = l.id
          currentLessonTitle.value = `${ch.title} · ${l.title}`
          collapsedChapters.value = new Set(res.data.chapters.filter(c => c.id !== ch.id).map(c => c.id))
          break
        }
      }
      if (currentLessonTitle.value) break
    }
    if (!currentLessonTitle.value && res.data.chapters.length > 0) {
      const first = res.data.chapters[0]
      const firstLesson = first.lessons[0]
      currentLessonId.value = firstLesson.id
      currentLessonTitle.value = `${first.title} · ${firstLesson.title}`
      collapsedChapters.value = new Set(res.data.chapters.filter(c => c.id !== first.id).map(c => c.id))
    }
    // Set note chapter options
    noteChapterOptions.value = res.data.chapters.map(c => ({ id: c.id, title: c.title }))
  }
  loading.value = false
})
</script>

<template>
  <div class="min-h-screen bg-brand-dark pt-16">
    <div v-if="loading" class="flex items-center justify-center py-32">
      <div class="text-brand-text-muted">加载中...</div>
    </div>

    <div v-else-if="detail" class="container-custom py-4 md:py-6">
      <!-- 面包屑 & 返回 -->
      <div class="flex items-center justify-between mb-4">
        <div class="flex items-center gap-2 text-sm">
          <span class="text-brand-text-muted">学习中心</span>
          <span class="text-brand-text-muted">/</span>
          <span class="text-brand-text-muted">我的课程</span>
          <span class="text-brand-text-muted">/</span>
          <span class="text-white">{{ detail.title }}</span>
        </div>
        <button
          @click="backToLearningCenter"
          class="flex items-center gap-1.5 text-sm text-brand-text-secondary hover:text-white transition-colors"
        >
          <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          返回课程列表
        </button>
      </div>

      <div class="flex flex-col xl:flex-row gap-6">
        <!-- 左侧主内容 -->
        <div class="flex-1 min-w-0 space-y-6">
          <!-- 视频播放器 -->
          <div class="glass-card overflow-hidden rounded-2xl">
            <div class="relative bg-black aspect-video flex items-center justify-center group cursor-pointer" @click="togglePlay">
              <img :src="defaultPoster" class="absolute inset-0 w-full h-full object-cover opacity-60" alt="video poster" />
              <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent"></div>
              
              <!-- 播放按钮 -->
              <div class="relative z-10 w-20 h-20 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center group-hover:bg-white/30 transition-all">
                <div v-if="!isPlaying" class="w-0 h-0 border-l-[28px] border-l-white border-y-[18px] border-y-transparent ml-2"></div>
                <div v-else class="flex gap-2">
                  <div class="w-2 h-6 bg-white rounded"></div>
                  <div class="w-2 h-6 bg-white rounded"></div>
                </div>
              </div>

              <!-- 标题覆盖 -->
              <div class="absolute bottom-0 left-0 right-0 p-4">
                <div class="text-white text-lg md:text-xl font-semibold">{{ currentLessonTitle || detail.title }}</div>
              </div>

              <!-- 设置按钮 -->
              <div class="absolute top-4 right-4 flex gap-2">
                <button class="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-white/80 hover:text-white hover:bg-white/20 transition-colors">
                  <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                </button>
                <button class="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-white/80 hover:text-white hover:bg-white/20 transition-colors">
                  <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                  </svg>
                </button>
              </div>
            </div>

            <!-- 播放控制条 -->
            <div class="px-4 py-3 bg-brand-dark/80">
              <div class="flex items-center gap-3">
                <button @click.stop="togglePlay" class="text-brand-cyan hover:text-white transition-colors">
                  <svg v-if="!isPlaying" class="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M8 5v14l11-7z"/>
                  </svg>
                  <svg v-else class="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/>
                  </svg>
                </button>
                <div class="flex-1 h-1 bg-white/10 rounded-full overflow-hidden cursor-pointer" @click.stop="videoProgress = 50">
                  <div class="h-full bg-gradient-to-r from-brand-purple to-brand-cyan rounded-full transition-all" :style="{ width: videoProgress + '%' }"></div>
                </div>
                <span class="text-xs text-brand-text-muted tabular-nums">
                  {{ Math.floor(videoProgress * 0.6) }}:{{ String(Math.floor((videoProgress * 36) % 60)).padStart(2, '0') }} / 45:00
                </span>
                <span class="text-xs text-brand-text-muted px-1.5 py-0.5 rounded bg-white/5">倍速</span>
                <span class="text-xs text-brand-text-muted px-1.5 py-0.5 rounded bg-white/5">1080P</span>
              </div>
            </div>
          </div>

          <!-- 学习进度 -->
          <div class="glass-card p-4 md:p-6">
            <div class="flex items-center justify-between mb-3">
              <div class="flex items-center gap-3">
                <span class="text-brand-text-muted text-sm">学习进度</span>
                <span class="text-brand-text-muted text-sm">{{ detail.completedLessons }} / {{ detail.totalLessons }}课时</span>
              </div>
              <div class="flex items-center gap-4">
                <span class="text-brand-text-muted text-sm">{{ detail.estimatedTime }}</span>
                <button @click="markCurrentComplete" class="btn-primary !py-1.5 !px-4 text-xs">继续学习</button>
              </div>
            </div>
            <div class="flex items-center gap-4">
              <div class="flex-1 h-3 bg-white/10 rounded-full overflow-hidden">
                <div class="h-full bg-gradient-to-r from-brand-purple via-brand-blue to-brand-cyan rounded-full transition-all duration-700" :style="{ width: detail.progressPercent + '%' }"></div>
              </div>
              <span class="text-2xl font-bold text-white">{{ detail.progressPercent }}%</span>
            </div>
          </div>

          <!-- 学习数据 -->
          <div class="glass-card p-4 md:p-6">
            <h3 class="text-white font-medium mb-4">学习数据</h3>
            <div class="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
              <div class="text-center p-3 rounded-xl bg-white/5">
                <div class="text-2xl md:text-3xl font-bold text-brand-cyan">{{ detail.learningStats.totalHours }}</div>
                <div class="text-xs text-brand-text-muted mt-1">累计学习时长（小时）</div>
                <div class="text-xs text-brand-text-muted">超过 60% 的学员</div>
              </div>
              <div class="text-center p-3 rounded-xl bg-white/5">
                <div class="text-2xl md:text-3xl font-bold text-brand-purple">{{ detail.learningStats.streakDays }}</div>
                <div class="text-xs text-brand-text-muted mt-1">连续学习天数</div>
                <div class="text-xs text-brand-text-muted">再学 2 天获得徽章</div>
              </div>
              <div class="text-center p-3 rounded-xl bg-white/5">
                <div class="text-2xl md:text-3xl font-bold text-brand-cyan">{{ detail.learningStats.completedCourses }}</div>
                <div class="text-xs text-brand-text-muted mt-1">已完成课程</div>
                <div class="text-xs text-brand-text-muted">共 128 节课</div>
              </div>
              <div class="text-center p-3 rounded-xl bg-white/5">
                <div class="text-2xl md:text-3xl font-bold text-brand-pink">{{ detail.learningStats.accuracyRate }}%</div>
                <div class="text-xs text-brand-text-muted mt-1">正确率</div>
                <div class="text-xs text-brand-text-muted">超过 75% 的学员</div>
              </div>
            </div>

            <!-- 今日成就 -->
            <div class="mt-4 flex items-center gap-3 p-3 rounded-xl bg-gradient-to-r from-brand-yellow/10 to-brand-pink/10 border border-brand-yellow/20">
              <div class="w-10 h-10 rounded-lg bg-gradient-to-br from-brand-yellow to-brand-pink flex items-center justify-center text-xl">
                🌟
              </div>
              <div class="flex-1">
                <div class="text-sm font-medium text-white">{{ detail.learningStats.todayAchievement }}</div>
                <div class="text-xs text-brand-text-muted">+{{ detail.learningStats.todayAchievementPoints }} 经验</div>
              </div>
            </div>
          </div>

          <!-- 笔记 & 问答 Tab -->
          <div class="glass-card p-4 md:p-6">
            <div class="flex items-center gap-1 border-b border-white/10 mb-4">
              <button
                @click="activeTab = 'notes'"
                class="px-4 py-2 text-sm font-medium transition-colors relative"
                :class="activeTab === 'notes' ? 'text-white' : 'text-brand-text-secondary hover:text-brand-text-muted'"
              >
                我的笔记
                <span class="absolute bottom-0 left-0 right-0 h-0.5 bg-brand-purple transition-opacity" :class="activeTab === 'notes' ? 'opacity-100' : 'opacity-0'"></span>
              </button>
              <button
                @click="activeTab = 'qa'"
                class="px-4 py-2 text-sm font-medium transition-colors relative"
                :class="activeTab === 'qa' ? 'text-white' : 'text-brand-text-secondary hover:text-brand-text-muted'"
              >
                课堂问答
                <span class="text-brand-text-muted text-xs ml-1">({{ detail.qas.length }})</span>
                <span class="absolute bottom-0 left-0 right-0 h-0.5 bg-brand-purple transition-opacity" :class="activeTab === 'qa' ? 'opacity-100' : 'opacity-0'"></span>
              </button>
            </div>

            <!-- 笔记 Tab -->
            <div v-if="activeTab === 'notes'">
              <div class="flex items-center justify-between mb-4">
                <div class="flex gap-4 text-sm text-brand-text-muted">
                  <span class="text-white">全部笔记 ({{ detail.notes.length }})</span>
                  <span class="cursor-pointer hover:text-white">本节笔记 (0)</span>
                  <span class="cursor-pointer hover:text-white">收藏笔记 (0)</span>
                </div>
                <button @click="showNoteInput = !showNoteInput" class="btn-primary !py-1.5 !px-3 text-xs">
                  + 记录笔记
                </button>
              </div>

              <!-- 笔记输入 -->
              <div v-if="showNoteInput" class="mb-4 p-3 rounded-xl bg-white/5 border border-brand-border">
                <select v-model="selectedChapterForNote" class="w-full bg-brand-dark text-white text-sm px-3 py-2 rounded-lg mb-3 border border-white/10">
                  <option v-for="opt in noteChapterOptions" :key="opt.id" :value="opt.id">{{ opt.title }}</option>
                </select>
                <textarea
                  v-model="newNoteContent"
                  rows="3"
                  placeholder="记录你的学习笔记..."
                  class="w-full bg-transparent text-sm text-white placeholder-brand-text-muted outline-none resize-none"
                ></textarea>
                <div class="flex items-center justify-between mt-2">
                  <div class="flex gap-2">
                    <button class="text-brand-text-muted hover:text-white text-xs">📎 附件</button>
                    <button class="text-brand-text-muted hover:text-white text-xs">😊 表情</button>
                  </div>
                  <div class="flex gap-2">
                    <button @click="showNoteInput = false" class="px-3 py-1 text-xs text-brand-text-muted hover:text-white">取消</button>
                    <button @click="submitNote" class="btn-primary !py-1 !px-3 text-xs">保存</button>
                  </div>
                </div>
              </div>

              <!-- 笔记列表 -->
              <div class="space-y-3">
                <div
                  v-for="note in detail.notes"
                  :key="note.id"
                  class="p-4 rounded-xl transition-colors"
                  :class="note.isMine ? 'bg-brand-purple/10 border border-brand-purple/20' : 'bg-white/5'"
                >
                  <div class="text-sm text-brand-text-secondary leading-relaxed mb-3">{{ note.content }}</div>
                  <div class="flex items-center justify-between">
                    <div class="flex items-center gap-2 text-xs text-brand-text-muted">
                      <img v-if="note.authorAvatar" :src="note.authorAvatar" class="w-5 h-5 rounded-full" alt="" />
                      <span>{{ note.author }}</span>
                      <span>·</span>
                      <span>{{ note.timestamp }}</span>
                    </div>
                    <div class="flex items-center gap-4 text-xs text-brand-text-muted">
                      <span class="flex items-center gap-1 cursor-pointer hover:text-white">💬 回复</span>
                      <span class="flex items-center gap-1 cursor-pointer hover:text-white">👍 {{ note.likes }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- 问答 Tab -->
            <div v-else>
              <div class="flex items-center justify-between mb-4">
                <div class="text-sm text-brand-text-muted">全部问答 ({{ detail.qas.length }})</div>
                <button @click="showQAInput = !showQAInput" class="btn-primary !py-1.5 !px-3 text-xs">
                  + 我要提问
                </button>
              </div>

              <!-- 提问输入 -->
              <div v-if="showQAInput" class="mb-4 p-3 rounded-xl bg-white/5 border border-brand-border">
                <textarea
                  v-model="newQuestion"
                  rows="2"
                  placeholder="输入你的问题..."
                  class="w-full bg-transparent text-sm text-white placeholder-brand-text-muted outline-none resize-none"
                ></textarea>
                <div class="flex justify-end gap-2 mt-2">
                  <button @click="showQAInput = false" class="px-3 py-1 text-xs text-brand-text-muted hover:text-white">取消</button>
                  <button @click="submitQA" class="btn-primary !py-1 !px-3 text-xs">发布</button>
                </div>
              </div>

              <!-- 问答列表 -->
              <div class="space-y-4">
                <div
                  v-for="qa in detail.qas"
                  :key="qa.id"
                  class="p-4 rounded-xl bg-white/5"
                >
                  <div class="flex items-start gap-3">
                    <img :src="qa.askerAvatar" class="w-8 h-8 rounded-full flex-shrink-0" :alt="qa.asker" />
                    <div class="flex-1 min-w-0">
                      <div class="text-sm text-white mb-1">{{ qa.question }}</div>
                      <div class="flex items-center gap-2 text-xs text-brand-text-muted mb-3">
                        <span>{{ qa.asker }}</span>
                        <span>·</span>
                        <span>{{ qa.askTime }}</span>
                        <span>·</span>
                        <span>{{ qa.views }} 浏览</span>
                        <span>·</span>
                        <span>{{ qa.replies }} 回复</span>
                      </div>

                      <!-- 回答 -->
                      <div v-for="answer in qa.answers" :key="answer.id" class="p-3 rounded-lg bg-brand-purple/10 border border-brand-purple/20 mb-2">
                        <div class="flex items-center gap-2 mb-2">
                          <img :src="answer.answererAvatar" class="w-6 h-6 rounded-full" :alt="answer.answerer" />
                          <span class="text-sm text-white">{{ answer.answerer }}</span>
                          <span v-if="answer.answererIsTeacher" class="px-1.5 py-0.5 bg-brand-purple text-xs rounded text-white">讲师</span>
                          <span class="text-xs text-brand-text-muted">{{ answer.answerTime }}</span>
                        </div>
                        <div class="text-sm text-brand-text-secondary leading-relaxed">{{ answer.content }}</div>
                        <div class="flex items-center gap-4 mt-2 text-xs text-brand-text-muted">
                          <span class="cursor-pointer hover:text-white">👍 {{ answer.likes }}</span>
                          <span class="cursor-pointer hover:text-white">💬 回复</span>
                        </div>
                      </div>

                      <button class="text-xs text-brand-purple hover:text-brand-cyan transition-colors">+ 我要回答</button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 课程资料 -->
          <div class="glass-card p-4 md:p-6">
            <div class="flex items-center justify-between mb-4">
              <h3 class="text-white font-medium">课程资料</h3>
              <button class="text-xs text-brand-text-muted hover:text-white transition-colors">全部下载</button>
            </div>
            <div class="space-y-2">
              <div
                v-for="mat in detail.materials"
                :key="mat.id"
                class="flex items-center gap-4 p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors cursor-pointer"
              >
                <div class="w-10 h-10 rounded-lg bg-brand-purple/20 flex items-center justify-center text-xs font-bold text-brand-purple">
                  {{ mat.type }}
                </div>
                <div class="flex-1">
                  <div class="text-sm text-white">{{ mat.name }}</div>
                  <div class="text-xs text-brand-text-muted">{{ mat.size }}</div>
                </div>
                <button class="text-brand-cyan hover:text-white transition-colors text-sm">下载</button>
              </div>
            </div>
          </div>

          <!-- 课程证书 -->
          <div class="glass-card p-4 md:p-6">
            <h3 class="text-white font-medium mb-4">课程证书</h3>
            <div
              class="p-4 rounded-xl text-center"
              :class="detail.certificate.unlocked ? 'bg-gradient-to-br from-brand-yellow/20 to-brand-pink/20 border border-brand-yellow/30' : 'bg-white/5 opacity-60'"
            >
              <div class="text-4xl mb-3">{{ detail.certificate.unlocked ? '🏆' : '🔒' }}</div>
              <div class="text-white font-medium mb-1">{{ detail.certificate.title }}</div>
              <div class="text-xs text-brand-text-muted mb-4">
                {{ detail.certificate.unlocked ? '完成课程学习并通过考试即可获得证书' : '完成 80% 以上课程解锁证书' }}
              </div>
              <button
                v-if="detail.certificate.unlocked"
                class="btn-primary !py-2 !px-6 text-sm"
                :class="{ 'bg-brand-green': detail.certificate.examPassed }"
              >
                {{ detail.certificate.examPassed ? '已通过考试' : '去考试' }}
              </button>
              <div v-else class="text-xs text-brand-text-muted">
                继续学习解锁证书
              </div>
            </div>
          </div>

          <!-- 为你推荐 -->
          <div class="glass-card p-4 md:p-6">
            <h3 class="text-white font-medium mb-4">为你推荐</h3>
            <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
              <div
                v-for="course in detail.recommendCourses"
                :key="course.id"
                class="rounded-xl overflow-hidden bg-white/5 hover:bg-white/10 transition-colors cursor-pointer"
                @click="$router.push(`/course/${course.id}`)"
              >
                <div class="aspect-video relative">
                  <img :src="course.image" class="w-full h-full object-cover" :alt="course.title" />
                </div>
                <div class="p-2">
                  <div class="text-sm text-white truncate">{{ course.title }}</div>
                  <div class="flex items-center justify-between mt-1">
                    <span class="text-brand-pink font-bold text-sm">¥{{ course.price }}</span>
                    <span class="text-xs text-brand-text-muted">{{ course.students }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 右侧边栏 -->
        <aside class="xl:w-80 xl:flex-shrink-0 space-y-6">
          <!-- 课程目录 -->
          <div class="glass-card p-4">
            <div class="flex items-center justify-between mb-4">
              <h3 class="text-white font-medium">课程目录</h3>
              <span class="text-xs text-brand-text-muted">{{ detail.totalLessons }}节 · {{ detail.chapterCount }}章</span>
            </div>
            <div class="max-h-[500px] overflow-y-auto space-y-2 pr-1 custom-scrollbar">
              <div
                v-for="chapter in detail.chapters"
                :key="chapter.id"
                class="rounded-lg overflow-hidden bg-white/5"
              >
                <button
                  @click="toggleChapter(chapter.id)"
                  class="w-full flex items-center justify-between p-3 text-left transition-colors hover:bg-white/10"
                >
                  <div class="flex items-center gap-2">
                    <svg
                      class="w-3 h-3 text-brand-text-muted transition-transform"
                      :class="{ 'rotate-90': !isChapterCollapsed(chapter.id) }"
                      fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"
                    >
                      <path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7" />
                    </svg>
                    <span class="text-sm text-white font-medium truncate max-w-[160px]">{{ chapter.title }}</span>
                  </div>
                  <span class="text-xs text-brand-text-muted flex-shrink-0">{{ chapter.completedCount }}/{{ chapter.lessonCount }}</span>
                </button>

                <div v-if="!isChapterCollapsed(chapter.id)" class="pb-2">
                  <div
                    v-for="lesson in chapter.lessons"
                    :key="lesson.id"
                    @click="selectLesson(lesson, chapter)"
                    class="flex items-center gap-2 px-3 py-2 cursor-pointer transition-colors"
                    :class="[
                      lesson.locked ? 'text-brand-text-muted/50 cursor-not-allowed' : 'hover:bg-white/5',
                      currentLessonId === lesson.id ? 'bg-brand-purple/20' : ''
                    ]"
                  >
                    <!-- 状态图标 -->
                    <div class="w-4 h-4 flex-shrink-0 flex items-center justify-center">
                      <svg v-if="lesson.completed" class="w-4 h-4 text-brand-green" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                      <svg v-else-if="lesson.locked" class="w-3.5 h-3.5 text-brand-text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                      </svg>
                      <div v-else-if="lesson.type === 'quiz'" class="w-3.5 h-3.5 rounded-full bg-brand-yellow/50 flex items-center justify-center">
                        <span class="text-[8px] text-white">Q</span>
                      </div>
                      <div v-else-if="lesson.type === 'material'" class="w-3.5 h-3.5 rounded-full bg-brand-pink/50 flex items-center justify-center">
                        <span class="text-[8px] text-white">M</span>
                      </div>
                      <div v-else class="w-3.5 h-3.5 rounded-full bg-brand-cyan/50 flex items-center justify-center">
                        <div class="w-0 h-0 border-l-[6px] border-l-white border-y-[4px] border-y-transparent ml-0.5"></div>
                      </div>
                    </div>
                    <span
                      class="text-xs flex-1 truncate"
                      :class="lesson.locked ? 'text-brand-text-muted/50' : currentLessonId === lesson.id ? 'text-brand-purple' : 'text-brand-text-secondary'"
                    >
                      {{ lesson.title }}
                    </span>
                    <span class="text-[10px] text-brand-text-muted flex-shrink-0">{{ lesson.duration }}</span>
                  </div>
                </div>

                <!-- 进度条 -->
                <div class="h-1 bg-white/5 rounded-full overflow-hidden mx-3 mb-2">
                  <div
                    class="h-full bg-gradient-to-r from-brand-purple to-brand-cyan rounded-full transition-all"
                    :style="{ width: (chapter.completedCount / chapter.lessonCount) * 100 + '%' }"
                  ></div>
                </div>
              </div>
            </div>
          </div>

          <!-- 课程资料 (侧边栏) -->
          <div class="glass-card p-4">
            <h3 class="text-white font-medium mb-3">课程资料</h3>
            <div class="space-y-2">
              <div
                v-for="mat in detail.materials.slice(0, 3)"
                :key="mat.id"
                class="flex items-center justify-between text-sm"
              >
                <div class="flex items-center gap-2 min-w-0">
                  <span class="text-brand-text-muted text-xs flex-shrink-0">{{ mat.type }}</span>
                  <span class="text-brand-text-secondary truncate">{{ mat.name }}</span>
                </div>
                <span class="text-xs text-brand-text-muted flex-shrink-0">{{ mat.size }}</span>
              </div>
            </div>
            <button class="w-full mt-3 text-xs text-brand-cyan hover:text-white transition-colors">查看全部资料</button>
          </div>

          <!-- 课程证书 (侧边栏) -->
          <div class="glass-card p-4">
            <h3 class="text-white font-medium mb-3">课程证书</h3>
            <div
              class="rounded-lg overflow-hidden p-4 text-center"
              :class="detail.certificate.unlocked ? 'bg-gradient-to-br from-brand-yellow/20 to-brand-pink/20' : 'bg-white/5'"
            >
              <div class="text-4xl mb-2">{{ detail.certificate.unlocked ? '🏆' : '🔒' }}</div>
              <div class="text-sm text-brand-text-secondary mb-3">{{ detail.certificate.title }}</div>
              <button
                class="w-full py-1.5 rounded-lg text-xs transition-colors"
                :class="detail.certificate.unlocked ? 'bg-brand-purple text-white hover:bg-brand-purple/80' : 'bg-white/10 text-brand-text-muted cursor-not-allowed'"
                :disabled="!detail.certificate.unlocked"
              >
                {{ detail.certificate.unlocked ? (detail.certificate.examPassed ? '已获得' : '去考试') : '未解锁' }}
              </button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  </div>
</template>

<style scoped>
.custom-scrollbar::-webkit-scrollbar {
  width: 4px;
}
.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 2px;
}
.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 255, 255, 0.2);
}
</style>

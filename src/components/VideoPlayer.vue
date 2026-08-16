<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { defaultPoster } from '@/services/mockApi'

const props = defineProps<{
  src?: string
  poster?: string
  title?: string
}>()

const isPlaying = ref(false)
const currentTime = ref(0)
const duration = ref(0)
const progress = ref(0)
const volume = ref(1)
const muted = ref(false)
const showControls = ref(true)
let hideTimer: ReturnType<typeof setTimeout> | null = null

const togglePlay = () => {
  isPlaying.value = !isPlaying.value
}

const formatTime = (t: number) => {
  const m = Math.floor(t / 60)
  const s = Math.floor(t % 60)
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
}

const seek = (e: MouseEvent) => {
  const target = e.currentTarget as HTMLElement
  if (!target) return
  const rect = target.getBoundingClientRect()
  const percent = (e.clientX - rect.left) / rect.width
  currentTime.value = percent * duration.value
  progress.value = percent * 100
}

const toggleMute = () => {
  muted.value = !muted.value
  volume.value = muted.value ? 0 : 1
}

const showControlsTemp = () => {
  showControls.value = true
  if (hideTimer) clearTimeout(hideTimer)
  hideTimer = setTimeout(() => {
    if (isPlaying.value) showControls.value = false
  }, 3000)
}

onMounted(() => showControlsTemp())
onUnmounted(() => { if (hideTimer) clearTimeout(hideTimer) })
</script>

<template>
  <div 
    class="relative w-full aspect-video bg-brand-darker rounded-card overflow-hidden group cursor-pointer"
    @mousemove="showControlsTemp"
    @click="togglePlay"
  >
    <img 
      v-if="!isPlaying"
      :src="poster || defaultPoster" 
      :alt="title || 'Video'"
      class="w-full h-full object-cover"
    />
    
    <div v-if="isPlaying" class="absolute inset-0 bg-gradient-to-br from-purple-900/40 via-blue-900/30 to-cyan-900/40 animate-pulse">
      <div class="absolute inset-0 flex items-center justify-center">
        <div class="flex items-end gap-1">
          <div v-for="i in 5" :key="i" 
            class="w-1 bg-gradient-to-t from-brand-purple to-brand-cyan rounded-full animate-pulse"
            :style="{ height: `${20 + Math.random() * 40}px`, animationDelay: `${i * 0.1}s`, animationDuration: `${0.5 + Math.random()}s` }"
          ></div>
        </div>
      </div>
    </div>

    <div v-if="!isPlaying" 
      class="absolute inset-0 flex items-center justify-center bg-black/40 transition-opacity"
    >
      <div class="w-20 h-20 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center group-hover:scale-110 transition-transform">
        <svg class="w-10 h-10 text-white ml-1" viewBox="0 0 24 24" fill="currentColor">
          <path d="M8 5v14l11-7z"/>
        </svg>
      </div>
    </div>

    <div 
      class="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/80 to-transparent transition-opacity"
      :class="showControls || !isPlaying ? 'opacity-100' : 'opacity-0'"
      @click.stop
    >
      <div class="flex items-center gap-2 mb-2">
        <span class="text-white text-xs">{{ formatTime(currentTime) }}</span>
        <div 
          class="flex-1 h-1 bg-white/20 rounded-full cursor-pointer group/bar"
          @click="seek"
        >
          <div 
            class="h-full bg-gradient-to-r from-brand-purple to-brand-blue rounded-full relative"
            :style="{ width: `${progress}%` }"
          >
            <div class="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full shadow-md opacity-0 group-hover/bar:opacity-100 transition-opacity"></div>
          </div>
        </div>
        <span class="text-white text-xs">{{ formatTime(duration || 3000) }}</span>
      </div>

      <div class="flex items-center justify-between">
        <div class="flex items-center gap-3">
          <button @click.stop="togglePlay" class="text-white hover:text-brand-purple transition-colors">
            <svg v-if="!isPlaying" class="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
              <path d="M8 5v14l11-7z"/>
            </svg>
            <svg v-else class="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
              <path d="M6 4h4v16H6zM14 4h4v16h-4z"/>
            </svg>
          </button>
          <button @click.stop="toggleMute" class="text-white hover:text-brand-purple transition-colors">
            <svg v-if="muted" class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/>
            </svg>
            <svg v-else class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M19.07 4.93a10 10 0 010 14.14M15.54 8.46a5 5 0 010 7.07"/>
            </svg>
          </button>
        </div>

        <div class="flex items-center gap-3">
          <span class="text-white text-xs opacity-75">1080P</span>
          <span class="text-white text-xs opacity-75">倍速</span>
          <button class="text-white hover:text-brand-purple transition-colors">
            <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M8 3H5a2 2 0 00-2 2v3m18 0V5a2 2 0 00-2-2h-3m0 18h3a2 2 0 002-2v-3M3 16v3a2 2 0 002 2h3"/>
            </svg>
          </button>
        </div>
      </div>
    </div>

    <div v-if="title" class="absolute top-4 left-4 bg-black/50 backdrop-blur px-3 py-1.5 rounded-lg">
      <span class="text-white text-sm font-medium">{{ title }}</span>
    </div>
  </div>
</template>

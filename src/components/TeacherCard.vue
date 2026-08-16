<script setup lang="ts">
import type { Teacher } from '@/data/courses'

defineProps<{ teacher: Teacher }>()
</script>

<template>
  <div class="glass-card glass-card-hover p-4 transition-all duration-300 hover:-translate-y-1">
    <div class="flex items-center gap-3 mb-3">
      <img :src="teacher.avatar" :alt="teacher.name" class="w-12 h-12 rounded-full object-cover ring-2 ring-brand-purple/50" />
      <div>
        <h3 class="font-semibold text-white">{{ teacher.name }}</h3>
        <p class="text-xs text-brand-text-muted">{{ teacher.title }}</p>
      </div>
    </div>

    <div class="flex items-center gap-4 text-xs text-brand-text-muted mb-3">
      <span class="flex items-center gap-1">
        <svg class="w-3 h-3" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
        </svg>
        {{ teacher.students }}
      </span>
      <span class="flex items-center gap-1">
        <svg class="w-3 h-3 text-brand-yellow" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
        </svg>
        {{ teacher.rating }}
      </span>
      <span>{{ teacher.courses }}门课</span>
    </div>

    <div class="flex flex-wrap gap-1 mb-3">
      <span v-for="tag in teacher.tags" :key="tag" class="text-xs text-brand-purple bg-brand-purple/10 px-2 py-0.5 rounded">
        {{ tag }}
      </span>
    </div>

    <div class="flex gap-2">
      <button class="flex-1 py-2 text-sm text-white bg-gradient-to-r from-brand-purple to-brand-blue rounded-btn hover:shadow-glow-purple transition-all">
        关注
      </button>
      <button class="px-3 py-2 text-sm text-brand-text-secondary bg-white/5 rounded-btn hover:bg-white/10 transition-colors">
        <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M12 5v14M5 12h14"/>
        </svg>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { gsap } from 'gsap'

const router = useRouter()
const countdown = ref(5)
let timer: ReturnType<typeof setInterval> | null = null

onMounted(() => {
  nextTick(() => {
    gsap.from('.success-animate', {
      scale: 0.5, opacity: 0, duration: 0.6, ease: 'back.out(1.5)', stagger: 0.1
    })
  })
  
  timer = setInterval(() => {
    countdown.value--
    if (countdown.value <= 0) {
      if (timer) clearInterval(timer)
      router.push('/')
    }
  }, 1000)
})
</script>

<template>
  <div class="pt-16 min-h-screen flex items-center justify-center">
    <div class="container-custom py-16 text-center">
      <div class="success-animate w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-br from-brand-green to-brand-cyan flex items-center justify-center">
        <svg class="w-12 h-12 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
          <polyline points="20 6 9 17 4 12"/>
        </svg>
      </div>
      
      <h1 class="success-animate text-3xl md:text-4xl font-bold text-white mb-4">支付成功！</h1>
      <p class="success-animate text-brand-text-secondary text-lg mb-8">
        感谢您的购买，课程已添加到您的学习中心
      </p>

      <div class="success-animate glass-card max-w-md mx-auto p-6 rounded-card mb-8">
        <div class="space-y-4">
          <div class="flex justify-between text-sm">
            <span class="text-brand-text-secondary">订单编号</span>
            <span class="text-white">DY{{ Date.now() }}</span>
          </div>
          <div class="flex justify-between text-sm">
            <span class="text-brand-text-secondary">支付金额</span>
            <span class="text-brand-pink font-bold">¥837</span>
          </div>
          <div class="flex justify-between text-sm">
            <span class="text-brand-text-secondary">支付方式</span>
            <span class="text-white">微信支付</span>
          </div>
          <div class="flex justify-between text-sm">
            <span class="text-brand-text-secondary">支付时间</span>
            <span class="text-white">{{ new Date().toLocaleString('zh-CN') }}</span>
          </div>
        </div>
      </div>

      <div class="success-animate flex flex-col sm:flex-row gap-4 justify-center">
        <button @click="router.push('/')" class="btn-primary">
          返回首页
        </button>
        <button @click="router.push('/courses')" class="btn-secondary">
          继续学习
        </button>
      </div>

      <p class="success-animate text-sm text-brand-text-muted mt-8">
        {{ countdown }}秒后自动跳转至首页...
      </p>
    </div>
  </div>
</template>

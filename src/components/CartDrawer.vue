<script setup lang="ts">
import { computed } from 'vue'
import { useCartStore } from '@/stores/cart'
import { storeToRefs } from 'pinia'
import { useRouter } from 'vue-router'

const props = defineProps<{ visible: boolean }>()
const emit = defineEmits<{ (e: 'update:visible', val: boolean): void }>()

const cartStore = useCartStore()
const router = useRouter()

const { items, total, couponApplied } = storeToRefs(cartStore)

const isVisible = computed({
  get: () => props.visible,
  set: (val) => emit('update:visible', val)
})

const updateQty = (id: number, qty: number) => cartStore.updateQuantity(id, qty)
const removeItem = (id: number) => cartStore.removeItem(id)
const applyCoupon = () => cartStore.applyCoupon()

const goCheckout = () => {
  isVisible.value = false
  router.push('/order')
}
</script>

<template>
  <Teleport to="body">
    <Transition name="drawer-fade">
      <div v-if="isVisible" class="fixed inset-0 z-[100]">
        <div class="absolute inset-0 bg-black/60 backdrop-blur-sm" @click="isVisible = false"></div>
        <div 
          class="drawer-panel absolute right-0 top-0 h-full w-full max-w-md bg-brand-card border-l border-brand-border shadow-2xl flex flex-col"
        >
          <div class="flex items-center justify-between p-4 border-b border-brand-border">
            <h3 class="text-lg font-bold text-white">
              购物车 
              <span class="text-brand-text-muted text-sm font-normal">({{ items.length }}门课程)</span>
            </h3>
            <button @click="isVisible = false" class="text-brand-text-muted hover:text-white transition-colors">
              <svg class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M18 6L6 18M6 6l12 12"/>
              </svg>
            </button>
          </div>

          <div class="flex-1 overflow-y-auto p-4 space-y-3">
            <div v-if="items.length === 0" class="flex flex-col items-center justify-center h-full text-brand-text-muted">
              <svg class="w-16 h-16 mb-4 opacity-30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 002 1.61h9.72a2 2 0 002-1.61L23 6H6"/>
              </svg>
              <p>购物车是空的</p>
              <button @click="isVisible = false; router.push('/courses')" class="mt-4 btn-primary !py-2 text-sm">
                去逛逛
              </button>
            </div>

            <div v-for="item in items" :key="item.id" class="glass-card p-3 flex gap-3">
              <img :src="item.image" :alt="item.title" class="w-20 h-14 rounded-lg object-cover" />
              <div class="flex-1 min-w-0">
                <h4 class="text-sm font-medium text-white truncate">{{ item.title }}</h4>
                <p class="text-xs text-brand-text-muted mb-1">{{ item.teacher }}</p>
                <div class="flex items-center justify-between">
                  <span class="text-brand-pink font-bold">¥{{ item.price }}</span>
                  <div class="flex items-center gap-2">
                    <button @click="updateQty(item.id, item.quantity - 1)" class="w-6 h-6 rounded bg-white/10 text-white text-sm hover:bg-white/20">-</button>
                    <span class="text-sm text-white w-6 text-center">{{ item.quantity }}</span>
                    <button @click="updateQty(item.id, item.quantity + 1)" class="w-6 h-6 rounded bg-white/10 text-white text-sm hover:bg-white/20">+</button>
                    <button @click="removeItem(item.id)" class="ml-2 text-brand-text-muted hover:text-brand-red transition-colors">
                      <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/>
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div v-if="items.length > 0" class="border-t border-brand-border p-4 space-y-3">
            <div class="flex items-center justify-between">
              <span class="text-brand-text-secondary text-sm">满600减60 优惠券</span>
              <button 
                v-if="!couponApplied"
                @click="applyCoupon"
                class="text-xs bg-brand-purple/20 text-brand-purple px-3 py-1 rounded-full hover:bg-brand-purple/30 transition-colors"
              >
                领取
              </button>
              <span v-else class="text-xs text-brand-green">已使用</span>
            </div>

            <div class="flex items-center justify-between">
              <span class="text-brand-text-secondary">合计</span>
              <div class="text-right">
                <span v-if="couponApplied" class="text-brand-text-muted line-through text-sm mr-2">-¥60</span>
                <span class="text-xl font-bold text-gradient">¥{{ total }}</span>
              </div>
            </div>

            <button @click="goCheckout" class="w-full btn-cta py-3 text-center text-base">
              去结算
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style>
.drawer-fade-enter-active,
.drawer-fade-leave-active {
  transition: opacity 0.3s ease;
}
.drawer-fade-enter-from,
.drawer-fade-leave-to {
  opacity: 0;
}
.drawer-fade-enter-active .drawer-panel,
.drawer-fade-leave-active .drawer-panel {
  transition: transform 0.35s cubic-bezier(0.16, 1, 0.3, 1);
}
.drawer-fade-enter-from .drawer-panel,
.drawer-fade-leave-to .drawer-panel {
  transform: translateX(100%);
}
</style>

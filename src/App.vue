<script setup lang="ts">
import { RouterView } from 'vue-router'
import Header from '@/components/Header.vue'
import Footer from '@/components/Footer.vue'
import CartDrawer from '@/components/CartDrawer.vue'
import { useCartStore } from '@/stores/cart'
import { storeToRefs } from 'pinia'
import { computed } from 'vue'

const cartStore = useCartStore()
const { cartCount } = storeToRefs(cartStore)

const showCart = computed({
  get: () => cartStore.showCart,
  set: (val) => cartStore.toggleCart(val)
})
</script>

<template>
  <div class="min-h-screen bg-brand-dark bg-radial-glow">
    <Header :cart-count="cartCount" @toggle-cart="showCart = !showCart" />
    <main>
      <RouterView />
    </main>
    <Footer />
    <CartDrawer v-model:visible="showCart" />
  </div>
</template>

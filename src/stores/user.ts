import { defineStore } from 'pinia'
import { ref } from 'vue'
import { fetchUserInfo, type MockUser } from '@/services/mockApi'

export const useUserStore = defineStore('user', () => {
  const user = ref<MockUser | null>(null)
  const loading = ref(false)

  async function loadUser() {
    loading.value = true
    try {
      const res = await fetchUserInfo()
      if (res.code === 200) {
        user.value = res.data
      }
    } finally {
      loading.value = false
    }
  }

  function logout() {
    user.value = null
  }

  // 初始化加载
  loadUser()

  return { user, loading, loadUser, logout }
})

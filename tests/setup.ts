import { config } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { createRouter, createMemoryHistory } from 'vue-router'

// 全局设置 Pinia
setActivePinia(createPinia())

// 全局注册路由
const router = createRouter({
  history: createMemoryHistory(),
  routes: [
    { path: '/', name: 'Home', component: { template: '<div />' } },
    { path: '/courses', name: 'Courses', component: { template: '<div />' } },
    { path: '/course/:id', name: 'CourseDetail', component: { template: '<div />' } },
    { path: '/learning-center', name: 'LearningCenter', component: { template: '<div />' } },
    { path: '/learning/:courseId', name: 'CourseLearning', component: { template: '<div />' } }
  ]
})

config.global.plugins = [router]

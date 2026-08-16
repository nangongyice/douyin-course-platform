import { createRouter, createWebHashHistory } from 'vue-router'

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    {
      path: '/',
      name: 'Home',
      component: () => import('@/pages/HomePage.vue')
    },
    {
      path: '/courses',
      name: 'Courses',
      component: () => import('@/pages/CoursesPage.vue')
    },
    {
      path: '/course/:id',
      name: 'CourseDetail',
      component: () => import('@/pages/CourseDetailPage.vue')
    },
    {
      path: '/order',
      name: 'Order',
      component: () => import('@/pages/OrderPage.vue')
    },
    {
      path: '/checkout',
      name: 'Checkout',
      component: () => import('@/pages/CheckoutPage.vue')
    },
    {
      path: '/checkout-success',
      name: 'CheckoutSuccess',
      component: () => import('@/pages/CheckoutSuccessPage.vue')
    },
    {
      path: '/learning-center',
      name: 'LearningCenter',
      component: () => import('@/pages/LearningCenterPage.vue')
    },
    {
      path: '/learning/:courseId',
      name: 'CourseLearning',
      component: () => import('@/pages/CourseLearningPage.vue')
    }
  ],
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) {
      return savedPosition
    }
    return { top: 0 }
  }
})

export default router

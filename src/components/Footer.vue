<template>
  <footer class="bg-brand-darker border-t border-brand-border mt-16">
    <div class="container-custom py-12">
      <div class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8">
        <div class="col-span-2 lg:col-span-2">
          <div class="flex items-center gap-2 mb-4">
            <div class="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-purple to-brand-blue flex items-center justify-center">
              <svg class="w-5 h-5 text-white" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
              </svg>
            </div>
            <span class="font-bold text-white">抖音课程交易平台</span>
          </div>
          <p class="text-brand-text-secondary text-sm mb-4 max-w-xs">
            让学习更简单，让成长看得见。抖音生态下的高端知识付费平台。
          </p>
          <div class="flex gap-3">
            <div v-for="social in ['抖音', '微信', '小红书']" :key="social"
              class="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-brand-text-muted hover:text-brand-purple transition-colors cursor-pointer">
              <svg v-if="social === '抖音'" class="w-5 h-5" viewBox="0 0 24 24" fill="currentColor"><path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-5.2 1.74 2.89 2.89 0 012.31-4.64 2.93 2.93 0 01.88.13V9.4a6.84 6.84 0 00-1-.05A6.33 6.33 0 005 20.1a6.34 6.34 0 0010.86-4.43v-7a8.16 8.16 0 004.77 1.52v-3.4a4.85 4.85 0 01-1-.1z"/></svg>
              <svg v-else-if="social === '微信'" class="w-5 h-5" viewBox="0 0 24 24" fill="currentColor"><path d="M9.5 14.25c-3.04 0-5.5-2.02-5.5-4.5S6.46 5.25 9.5 5.25s5.5 2.02 5.5 4.5-2.46 4.5-5.5 4.5zm-2.25-3a.75.75 0 110-1.5.75.75 0 010 1.5zm4.5 0a.75.75 0 110-1.5.75.75 0 010 1.5z"/></svg>
              <svg v-else class="w-5 h-5" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>
            </div>
          </div>
        </div>

        <div>
          <h4 class="text-white font-semibold mb-4">新手指南</h4>
          <ul class="space-y-2">
            <li v-for="item in ['如何购买课程', '如何学习课程', '常见问题']" :key="item">
              <a href="#" class="text-brand-text-secondary text-sm hover:text-brand-purple transition-colors">{{ item }}</a>
            </li>
          </ul>
        </div>

        <div>
          <h4 class="text-white font-semibold mb-4">服务支持</h4>
          <ul class="space-y-2">
            <li v-for="item in ['帮助中心', '售后服务', '联系客服', '意见反馈']" :key="item">
              <a href="#" class="text-brand-text-secondary text-sm hover:text-brand-purple transition-colors">{{ item }}</a>
            </li>
          </ul>
        </div>

        <div>
          <h4 class="text-white font-semibold mb-4">关于我们</h4>
          <ul class="space-y-2">
            <li v-for="item in ['关于平台','加入我们','合作伙伴','隐私政策']" :key="item">
              <a href="#" class="text-brand-text-secondary text-sm hover:text-brand-purple transition-colors">{{ item }}</a>
            </li>
          </ul>
        </div>
      </div>

      <div class="border-t border-brand-border mt-8 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
        <p class="text-brand-text-muted text-sm">© 2024 抖音课程交易平台 All Rights Reserved | 浙ICP备2024045678号-1 | 浙公网安备3301020212345号</p>
        <div class="flex items-center gap-4">
          <div class="text-brand-text-muted text-sm">下载APP 随时随地学习</div>
          <div class="w-12 h-12 bg-white/10 rounded-lg flex items-center justify-center">
            <svg class="w-6 h-6 text-brand-text-secondary" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="5" y="5" width="14" height="14" rx="2"/><path d="M12 1v4M12 19v4M4.22 4.22l2.83 2.83M16.95 16.95l2.83 2.83M1 12h4M19 12h4M4.22 19.78l2.83-2.83M16.95 7.05l2.83-2.83"/>
            </svg>
          </div>
        </div>
      </div>
    </div>
  </footer>
</template>

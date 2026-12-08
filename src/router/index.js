import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '@/stores/user'

const routes = [
  { path: '/login', name: 'Login', component: () => import('@/views/Login.vue'), meta: { title: '登录' } },
  { path: '/register', name: 'Register', component: () => import('@/views/Register.vue'), meta: { title: '注册' } },
  { path: '/forgot-password', name: 'ForgotPassword', component: () => import('@/views/ForgotPassword.vue'), meta: { title: '忘记密码' } },
  {
    path: '/',
    component: () => import('@/layout/MainLayout.vue'),
    redirect: '/home',
    children: [
      { path: 'home', name: 'Home', component: () => import('@/views/Home.vue'), meta: { title: '首页' } },
      { path: 'mail/template', name: 'MailTemplate', component: () => import('@/views/mail/TemplateManage.vue'), meta: { title: '邮件模板' } },
      { path: 'mail/log', name: 'MailLog', component: () => import('@/views/mail/LogManage.vue'), meta: { title: '发送记录' } },
      { path: 'mail/send', name: 'MailSend', component: () => import('@/views/mail/MailSend.vue'), meta: { title: '发送邮件' } }
    ]
  },
  { path: '/:pathMatch(.*)*', redirect: '/home' }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// 路由守卫：未登录跳转登录页
router.beforeEach((to) => {
  const userStore = useUserStore()
  const whiteList = ['/login', '/register', '/forgot-password']
  if (!userStore.token && !whiteList.includes(to.path)) {
    return { path: '/login', query: { redirect: to.fullPath } }
  }
  // 已登录访问登录/注册页，直接进首页
  if (userStore.token && whiteList.includes(to.path)) {
    return '/home'
  }
  // 设置页面标题
  if (to.meta?.title) {
    document.title = `${to.meta.title} - Base 管理系统`
  }
})

export default router

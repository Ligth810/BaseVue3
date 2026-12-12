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
      // AI 对话：所有登录用户可访问
      { path: 'chat', name: 'AiChat', component: () => import('@/views/chat/AiChat.vue'), meta: { title: 'AI 对话' } },
      { path: 'mail/template', name: 'MailTemplate', component: () => import('@/views/mail/TemplateManage.vue'), meta: { title: '邮件模板' } },
      { path: 'mail/log', name: 'MailLog', component: () => import('@/views/mail/LogManage.vue'), meta: { title: '发送记录' } },
      { path: 'mail/send', name: 'MailSend', component: () => import('@/views/mail/MailSend.vue'), meta: { title: '发送邮件' } },
      // 日志管理：所有人可访问
      { path: 'log/event', name: 'EventLog', component: () => import('@/views/log/EventLog.vue'), meta: { title: '操作日志' } },
      { path: 'log/system', name: 'SystemLog', component: () => import('@/views/log/SystemLog.vue'), meta: { title: '系统日志' } },
      // 基本资料：所有登录用户（个人信息 / 账号安全 / 账号注销），与日志管理同级
      { path: 'profile', name: 'Profile', component: () => import('@/views/profile/Profile.vue'), meta: { title: '基本资料' } },
      // 系统管理：系统管理员和超级管理员可访问
      { path: 'system/user', name: 'SystemUser', component: () => import('@/views/system/UserManage.vue'), meta: { title: '用户管理', roles: [2, 3] } },
      // 在线用户：系统管理员和超级管理员可访问
      { path: 'system/online', name: 'SystemOnline', component: () => import('@/views/system/OnlineUser.vue'), meta: { title: '在线用户', roles: [2, 3] } },
      // 通知公告：仅超级管理员
      { path: 'system/notice', name: 'SystemNotice', component: () => import('@/views/system/NoticeManage.vue'), meta: { title: '通知公告', roles: [3] } },
      // 用户回收站：仅超级管理员
      { path: 'system/recycle', name: 'SystemRecycle', component: () => import('@/views/system/UserRecycle.vue'), meta: { title: '用户回收站', roles: [3] } },
      // 数据库信息：仅超级管理员
      { path: 'db/info', name: 'DbInfo', component: () => import('@/views/db/DbInfo.vue'), meta: { title: '数据库信息', roles: [3] } },
    ]
  },
  { path: '/:pathMatch(.*)*', redirect: '/home' }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// 路由守卫：未登录跳转登录页；有角色要求的路由校验用户角色
router.beforeEach(async (to) => {
  const userStore = useUserStore()
  const whiteList = ['/login', '/register', '/forgot-password']
  if (!userStore.token && !whiteList.includes(to.path)) {
    return { path: '/login', query: { redirect: to.fullPath } }
  }
  // 已登录访问登录/注册页，直接进首页
  if (userStore.token && whiteList.includes(to.path)) {
    return '/home'
  }
  // 用户信息为空时先拉取（用于角色校验）
  if (!userStore.userInfo) {
    try {
      await userStore.loadUserInfo()
    } catch (e) {
      // 拉取失败不阻断跳转，按普通用户处理
    }
  }
  // 角色权限校验：meta.roles 声明允许访问的角色代码（userTypeDm）
  const allowedRoles = to.meta?.roles
  if (allowedRoles && !allowedRoles.includes(userStore.role)) {
    return '/home'
  }
  // 设置页面标题
  if (to.meta?.title) {
    document.title = `${to.meta.title} - Base 管理系统`
  }
})

export default router

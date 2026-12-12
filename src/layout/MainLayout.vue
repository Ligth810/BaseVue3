<template>
  <el-container class="layout-container">
    <!-- 侧边栏 -->
    <el-aside :width="isCollapse ? '64px' : '200px'">
      <div class="logo">
        <el-icon :size="22"><Message /></el-icon>
        <span v-if="!isCollapse">Base 管理系统</span>
      </div>
      <el-menu
        :default-active="route.path"
        :collapse="isCollapse"
        :collapse-transition="false"
        router
        background-color="#001529"
        text-color="#a6adb4"
        active-text-color="#ffffff"
      >
        <el-menu-item index="/home">
          <el-icon><HomeFilled /></el-icon>
          <template #title>首页</template>
        </el-menu-item>
        <el-menu-item index="/chat">
          <el-icon><ChatDotRound /></el-icon>
          <template #title>AI 对话</template>
        </el-menu-item>
        <el-sub-menu index="mail">
          <template #title>
            <el-icon><Message /></el-icon>
            <span>邮箱管理</span>
          </template>
          <el-menu-item index="/mail/template">邮件模板</el-menu-item>
          <el-menu-item index="/mail/log">发送记录</el-menu-item>
          <el-menu-item index="/mail/send">发送邮件</el-menu-item>
        </el-sub-menu>
        <el-sub-menu v-if="userStore.isAdmin" index="system">
          <template #title>
            <el-icon><Setting /></el-icon>
            <span>系统管理</span>
          </template>
          <el-menu-item index="/system/user">用户管理</el-menu-item>
          <el-menu-item index="/system/online">在线用户</el-menu-item>
          <el-menu-item v-if="userStore.isSuperAdmin" index="/system/notice">通知公告</el-menu-item>
          <el-menu-item v-if="userStore.isSuperAdmin" index="/system/recycle">用户回收站</el-menu-item>
        </el-sub-menu>
        <el-menu-item v-if="userStore.isSuperAdmin" index="/db/info">
          <el-icon><Coin /></el-icon>
          <template #title>数据库信息</template>
        </el-menu-item>
        <el-sub-menu index="log">
          <template #title>
            <el-icon><Document /></el-icon>
            <span>日志管理</span>
          </template>
          <el-menu-item index="/log/event">操作日志</el-menu-item>
          <el-menu-item index="/log/system">系统日志</el-menu-item>
        </el-sub-menu>
        <el-menu-item index="/profile">
          <el-icon><User /></el-icon>
          <template #title>基本资料</template>
        </el-menu-item>
        <!-- 外部链接菜单项：route 传当前路由避免 router 模式 push 外链报错，实际跳转在点击事件中处理 -->
        <el-menu-item index="projectCode" :route="route" @click="openProjectCode">
          <el-icon><Link /></el-icon>
          <template #title>项目代码</template>
        </el-menu-item>
      </el-menu>
    </el-aside>

    <el-container>
      <!-- 顶栏 -->
      <el-header class="layout-header">
        <div class="header-left">
          <el-icon class="collapse-btn" @click="isCollapse = !isCollapse">
            <Expand v-if="isCollapse" />
            <Fold v-else />
          </el-icon>
          <el-breadcrumb separator="/">
            <el-breadcrumb-item :to="{ path: '/home' }">首页</el-breadcrumb-item>
            <el-breadcrumb-item v-if="route.meta?.title && route.path !== '/home'">{{ route.meta.title }}</el-breadcrumb-item>
          </el-breadcrumb>
        </div>
        <div class="header-right">
          <!-- 消息盒子入口 -->
          <el-popover placement="bottom" :width="360" trigger="click" popper-class="notice-popover">
            <template #reference>
              <span class="message-entry">
                <el-badge :value="noticeStore.unreadCount" :hidden="noticeStore.unreadCount === 0" :max="99">
                  <el-icon :size="20"><ChatLineRound /></el-icon>
                </el-badge>
              </span>
            </template>
            <NoticeBox />
          </el-popover>
          <!-- GitHub 项目地址入口 -->
          <a class="header-link" href="https://github.com/Ligth810/BaseSpringBoot3" target="_blank" rel="noopener" title="GitHub 项目地址">
            <svg viewBox="0 0 16 16" width="20" height="20" fill="currentColor" aria-hidden="true">
              <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z" />
            </svg>
          </a>
          <el-dropdown @command="handleCommand">
            <span class="user-info">
              <el-avatar :size="30" :src="userStore.userInfo?.userPic || ''">
                <el-icon :size="16"><UserFilled /></el-icon>
              </el-avatar>
              <span class="user-name">{{ userStore.userInfo?.name || userStore.userInfo?.username || '用户' }}</span>
              <el-icon><ArrowDown /></el-icon>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="profile">基本资料</el-dropdown-item>
                <el-dropdown-item command="logout">退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-header>

      <!-- 内容区 -->
      <el-main class="layout-main">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessageBox, ElMessage, ElNotification } from 'element-plus'
import { useUserStore } from '@/stores/user'
import { useNoticeStore } from '@/stores/notice'
import api from '@/api/api.auth'
import { initMessagePush, closeMessagePush } from '@/utils/push'
import { parsePushMessage, shouldAppendNotice, resolveNoticeGroup, resolveNoticeTitle } from '@/utils/push-message'
import { isMessageRead } from '@/utils/message-read'
import { formatTime } from '@/utils/format'
import NoticeBox from '@/layout/components/NoticeBox.vue'
const route = useRoute()
const router = useRouter()
const userStore = useUserStore()
const noticeStore = useNoticeStore()
const isCollapse = ref(false)

// 顶栏下拉命令
const handleCommand = (command) => {
  if (command === 'profile') {
    router.push('/profile')
  } else if (command === 'logout') {
    handleLogout()
  }
}

// 侧边栏：新标签页打开项目代码仓库
const openProjectCode = () => {
  window.open('https://gitee.com/codinghuang4106/SaTokenModules', '_blank')
}

// 退出登录
const handleLogout = () => {
  ElMessageBox.confirm('确定要退出登录吗？', '提示', { type: 'warning' })
    .then(async () => {
      try {
        await api.logout()
      } finally {
        userStore.clearLogin()
        noticeStore.clearNotice()
        ElMessage.success('已退出登录')
        router.push('/login')
      }
    })
    .catch(() => {})
}

// ========== 消息推送（SSE） ==========
// 建立推送连接：登录成功消息、系统通知等都通过该连接下发
const connectPush = () => {
  if (!userStore.token) return
  initMessagePush(handlePushMessage, handlePushKicked)
}

// 收到推送消息：写入消息盒子（message/notice 类型入盒）并弹通知
const handlePushMessage = (payload) => {
  if (!payload?.message) return
  // 被管理员踢下线：立即清除登录态并返回登录页（不等待下一次请求的 401）
  if (payload.message.includes('已被管理员踢下线')) {
    userStore.clearLogin()
    ElMessage.warning(payload.message)
    router.push('/login')
    return
  }
  // 解析推送体并写入消息盒子（LLM/CUSTOM 等类型不入盒）
  const parsed = parsePushMessage(payload)
  if (shouldAppendNotice(parsed)) {
    noticeStore.addNotice({
      messageId: parsed.messageId,
      title: resolveNoticeTitle(parsed),
      category: resolveNoticeGroup(parsed),
      type: parsed.type,
      source: parsed.source,
      message: parsed.message,
      content: parsed.data?.noticeContent,
      data: parsed.data,
      path: parsed.path,
      read: isMessageRead(userStore.userInfo?.id, parsed.messageId),
      timestamp: parsed.timestamp,
      time: formatTime(parsed.timestamp)
    })
  }
  ElNotification({
    title: parsed.messageId ? resolveNoticeTitle(parsed) : '消息通知',
    message: parsed.message,
    type: 'success',
    duration: 4500
  })
}

// 同一账号在其他窗口登录，当前连接被顶掉（连接已在 push.js 内主动关闭）
const handlePushKicked = () => {
  ElMessage.warning('当前账号已在其他窗口登录')
}

onMounted(() => {
  connectPush()
  initMessageBox()
})

onBeforeUnmount(() => {
  closeMessagePush()
})

// 初始化消息盒子：登录后拉取后端最近消息（30天内，分三类返回）
const initMessageBox = async () => {
  if (!userStore.token) return
  try {
    await noticeStore.loadMessageBox(userStore.userInfo?.id)
  } catch {
    // 消息盒子加载失败不阻塞页面，推送消息仍可实时进入盒子
  }
}
</script>

<style scoped>
.layout-container {
  height: 100%;
}

.el-aside {
  background-color: #001529;
  transition: width 0.2s;
}

.logo {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 56px;
  color: #fff;
  font-size: 16px;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
}

.el-menu {
  border-right: none;
}

.layout-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 56px;
  padding: 0 16px;
  background-color: #fff;
  border-bottom: 1px solid #e6e6e6;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.collapse-btn {
  font-size: 20px;
  cursor: pointer;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

.message-entry {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  /* 与 30px 头像同高，保证铃铛与头像上下居中 */
  height: 30px;
  width: 30px;
  cursor: pointer;
  color: #333;
  border-radius: 4px;
  outline: none;
}

.message-entry:hover {
  background: #f0f2f5;
}

.header-link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  /* 与铃铛入口同规格，保持顶栏图标视觉一致 */
  height: 30px;
  width: 30px;
  color: #333;
  border-radius: 4px;
  outline: none;
}

.header-link:hover {
  background: #f0f2f5;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  color: #333;
  outline: none;
}

.user-name {
  font-size: 14px;
}

.layout-main {
  background-color: #f0f2f5;
  padding: 0;
}
</style>

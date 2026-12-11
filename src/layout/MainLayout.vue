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
import api from '@/api/api.auth'
import { initMessagePush, closeMessagePush } from '@/utils/push'
const route = useRoute()
const router = useRouter()
const userStore = useUserStore()
const isCollapse = ref(false)

// 顶栏下拉命令
const handleCommand = (command) => {
  if (command === 'profile') {
    router.push('/profile')
  } else if (command === 'logout') {
    handleLogout()
  }
}

// 退出登录
const handleLogout = () => {
  ElMessageBox.confirm('确定要退出登录吗？', '提示', { type: 'warning' })
    .then(async () => {
      try {
        await api.logout()
      } finally {
        userStore.clearLogin()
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

// 收到推送消息：弹通知，payload.path 存在时可跳转
const handlePushMessage = (payload) => {
  if (!payload?.message) return
  // 被管理员踢下线：立即清除登录态并返回登录页（不等待下一次请求的 401）
  if (payload.message.includes('已被管理员踢下线')) {
    userStore.clearLogin()
    ElMessage.warning(payload.message)
    router.push('/login')
    return
  }
  ElNotification({
    title: '消息通知',
    message: payload.message,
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
})

onBeforeUnmount(() => {
  closeMessagePush()
})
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

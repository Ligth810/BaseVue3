<template>
  <div class="page-container">
    <el-card shadow="never">
      <template #header>
        <span>欢迎使用 Base 管理系统</span>
      </template>
      <el-descriptions :column="2" border>
        <el-descriptions-item label="用户名">{{ userStore.userInfo?.username || '-' }}</el-descriptions-item>
        <el-descriptions-item label="昵称">{{ userStore.userInfo?.name || '-' }}</el-descriptions-item>
        <el-descriptions-item label="邮箱">{{ userStore.userInfo?.email || '-' }}</el-descriptions-item>
        <el-descriptions-item label="最后登录时间">{{ userStore.userInfo?.lastLoginTime || '-' }}</el-descriptions-item>
      </el-descriptions>
      <h3 style="margin: 20px 0 10px">快捷入口</h3>
      <el-row :gutter="12">
        <el-col :span="8" v-for="item in entries" :key="item.path">
          <el-card class="entry-card" shadow="hover" @click="router.push(item.path)">
            <el-icon :size="24"><component :is="item.icon" /></el-icon>
            <div>{{ item.title }}</div>
          </el-card>
        </el-col>
      </el-row>
    </el-card>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'

const router = useRouter()
const userStore = useUserStore()

// 快捷入口
const entries = [
  { title: '邮件模板', path: '/mail/template', icon: 'Document' },
  { title: '发送记录', path: '/mail/log', icon: 'List' },
  { title: '发送邮件', path: '/mail/send', icon: 'Promotion' }
]

// 首次进入刷新用户信息
onMounted(() => {
  userStore.loadUserInfo().catch(() => {})
})
</script>

<style scoped>
.entry-card {
  text-align: center;
  cursor: pointer;
  color: #409eff;
}

.entry-card div {
  margin-top: 8px;
  font-size: 14px;
}
</style>

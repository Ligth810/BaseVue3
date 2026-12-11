<template>
  <div class="notice-box">
    <div class="head-box">
      <div class="head-box-title">消息盒子</div>
      <div class="head-box-btn" @click="readAll">全部已读</div>
    </div>
    <el-tabs v-model="activeTab" class="message-tabs" stretch>
      <el-tab-pane :label="`系统 ${tabCount.system}`" name="system" />
      <el-tab-pane :label="`通知 ${tabCount.notice}`" name="notice" />
      <el-tab-pane :label="`工作 ${tabCount.workflow}`" name="workflow" />
    </el-tabs>
    <div v-loading="loading" class="content-box">
      <template v-if="currentNewsList.length > 0">
        <div v-for="(v, k) in currentNewsList" :key="k" class="content-box-item" @click="onNewsClick(k)">
          <div class="item-content">
            <div class="content-box-title">{{ v.title || '消息' }}</div>
            <div class="content-box-message">{{ v.message }}</div>
            <div v-if="v.content" class="content-box-msg">{{ v.content }}</div>
            <div class="content-box-time">{{ v.time }}</div>
          </div>
          <!-- 已读/未读 -->
          <span v-if="v.read" class="el-tag el-tag--success el-tag--mini read">已读</span>
          <span v-else class="el-tag el-tag--danger el-tag--mini read">未读</span>
        </div>
      </template>
      <el-empty v-else :description="emptyDescription" :image-size="80" />
    </div>
  </div>
</template>

<script setup>
// 消息盒子组件（参考 RuoYi-Vue-Plus plus-ui 的 layout/components/notice/index.vue）
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useNoticeStore } from '@/stores/notice'
import { useUserStore } from '@/stores/user'
import { markMessageRead, markMessageReadBatch } from '@/utils/message-read'
import { NOTICE_GROUP } from '@/utils/push-message'

const router = useRouter()
const noticeStore = useNoticeStore()
const userStore = useUserStore()

const loading = ref(false)
const activeTab = ref(NOTICE_GROUP.SYSTEM)

const newsList = computed(() => noticeStore.notices)

// 各分组消息数量
const tabCount = computed(() => ({
  system: newsList.value.filter(item => (item.category || NOTICE_GROUP.SYSTEM) === NOTICE_GROUP.SYSTEM).length,
  notice: newsList.value.filter(item => item.category === NOTICE_GROUP.NOTICE).length,
  workflow: newsList.value.filter(item => item.category === NOTICE_GROUP.WORKFLOW).length
}))

// 当前分组的消息列表
const currentNewsList = computed(() => {
  return newsList.value.filter(item => (item.category || NOTICE_GROUP.SYSTEM) === activeTab.value)
})

const emptyDescription = computed(() => {
  if (activeTab.value === NOTICE_GROUP.NOTICE) return '暂无通知公告消息'
  if (activeTab.value === NOTICE_GROUP.WORKFLOW) return '暂无工作流消息'
  return '暂无系统消息'
})

// 点击消息：写入已读（本地缓存 + store），有跳转路径则跳转
const onNewsClick = async (index) => {
  const current = currentNewsList.value[index]
  if (current?.messageId !== undefined && current?.messageId !== null) {
    markMessageRead(userStore.userInfo?.id, current.messageId)
    noticeStore.markRead(current.messageId)
  }
  if (current?.path) {
    await router.push(current.path)
  }
}

// 全部已读
const readAll = () => {
  const ids = newsList.value
    .map(item => item.messageId)
    .filter(item => item !== undefined && item !== null)
  markMessageReadBatch(userStore.userInfo?.id, ids)
  noticeStore.markReadBatch(ids)
}
</script>

<style scoped>
.notice-box {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.head-box {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 40px;
  padding: 0 2px 10px;
  border-bottom: 1px solid #e6e6e6;
  box-sizing: border-box;
  color: #303133;
}

.head-box-title {
  font-size: 14px;
  font-weight: 600;
}

.head-box-btn {
  color: #409eff;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  opacity: 0.8;
}

.head-box-btn:hover {
  opacity: 1;
}

.message-tabs {
  padding-top: 6px;
}

.message-tabs :deep(.el-tabs__header) {
  margin-bottom: 0;
}

.message-tabs :deep(.el-tabs__nav-wrap::after) {
  background: #e6e6e6;
}

.message-tabs :deep(.el-tabs__item) {
  font-size: 12px;
  height: 34px;
  color: #909399;
}

.message-tabs :deep(.el-tabs__item.is-active) {
  color: #409eff;
  font-weight: 600;
}

.content-box {
  height: 300px;
  overflow: auto;
  font-size: 13px;
  padding: 8px 0 0;
}

.content-box-item {
  display: flex;
  gap: 10px;
  align-items: flex-start;
  padding: 12px;
  margin: 4px 0;
  border-radius: 8px;
  cursor: pointer;
  transition: background-color 0.2s ease, transform 0.2s ease;
}

.content-box-item:hover {
  background: #ecf5ff;
  transform: translateY(-1px);
}

.item-content {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 6px;
  color: #303133;
  line-height: 1.6;
}

.content-box-title {
  font-size: 12px;
  font-weight: 600;
  color: #409eff;
}

.content-box-msg {
  color: #909399;
  margin: 2px 0 0;
  display: -webkit-box;
  overflow: hidden;
  text-overflow: ellipsis;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.content-box-time {
  color: #909399;
  font-size: 12px;
}

.read {
  flex-shrink: 0;
  margin-top: 2px;
}

.content-box :deep(.el-empty__description p) {
  font-size: 13px;
}
</style>

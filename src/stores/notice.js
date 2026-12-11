import { defineStore } from 'pinia'
import api from '@/api/api.message'
import { formatTime } from '@/utils/format'
import { getMessageReadIds } from '@/utils/message-read'

// 消息通知状态管理（消息盒子），参考 RuoYi-Vue-Plus plus-ui 的 store/modules/notice.ts
export const useNoticeStore = defineStore('notice', {
  state: () => ({
    notices: []
  }),
  getters: {
    // 未读消息数量
    unreadCount: (state) => state.notices.filter(item => !item.read).length
  },
  actions: {
    // 消息去重 key：有 messageId 用 messageId，否则按消息特征拼接生成
    buildNoticeKey(notice) {
      if (notice.messageId !== undefined && notice.messageId !== null) {
        return String(notice.messageId)
      }
      return [notice.type, notice.source, notice.timestamp, notice.message].join(':')
    },
    // 按时间倒序排序
    sortNotices() {
      this.notices.sort((a, b) => Number(b.timestamp || 0) - Number(a.timestamp || 0))
    },
    // 整体替换消息列表
    setNotices(notices) {
      this.notices = [...notices]
      this.sortNotices()
    },
    // 新增/合并一条消息（key 相同则合并更新）
    addNotice(notice) {
      const key = this.buildNoticeKey(notice)
      const index = this.notices.findIndex(item => this.buildNoticeKey(item) === key)
      if (index > -1) {
        this.notices[index] = { ...this.notices[index], ...notice }
      } else {
        this.notices.unshift(notice)
      }
      this.sortNotices()
    },
    // 标记单条消息已读
    markRead(messageId) {
      if (messageId === undefined || messageId === null) return
      const target = this.notices.find(item => String(item.messageId) === String(messageId))
      if (target) target.read = true
    },
    // 批量标记消息已读
    markReadBatch(messageIds) {
      const idSet = new Set(messageIds.map(item => String(item)))
      this.notices.forEach(item => {
        if (item.messageId !== undefined && item.messageId !== null && idSet.has(String(item.messageId))) {
          item.read = true
        }
      })
    },
    // 后端消息记录转换为消息盒子条目（已读状态从本地缓存计算）
    toNoticeItem(item) {
      // 后端 createTime 为 yyyy-MM-dd HH:mm:ss 字符串，统一转毫秒时间戳
      const timestamp = item.createTime ? new Date(String(item.createTime).replace(/-/g, '/')).getTime() : Date.now()
      return {
        messageId: item.messageId,
        title: item.title,
        category: item.category,
        type: item.type,
        source: item.source,
        message: item.message ?? '',
        content: item.content,
        data: item.data ?? null,
        path: item.path,
        timestamp,
        time: formatTime(timestamp)
      }
    },
    // 拉取后端消息盒子数据（30天内、每类最多100条，分系统/通知/工作流三类返回）
    async loadMessageBox(userId) {
      const res = await api.getMessageBox()
      const data = res.data || {}
      const notices = [
        ...(data.systemList ?? []),
        ...(data.noticeList ?? []),
        ...(data.workflowList ?? [])
      ].map(item => this.toNoticeItem(item))
      // 已读状态从本地缓存计算（后端不存已读标记）
      const readIdSet = new Set(getMessageReadIds(userId).map(item => String(item)))
      notices.forEach(item => {
        if (item.messageId !== undefined && item.messageId !== null) {
          item.read = readIdSet.has(String(item.messageId))
        }
      })
      this.setNotices(notices)
      return notices
    },
    // 清空消息列表（退出登录时调用）
    clearNotice() {
      this.notices = []
    }
  }
})

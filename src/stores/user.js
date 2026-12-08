import { defineStore } from 'pinia'
import api from '@/api/api.auth'

// 用户登录状态管理
export const useUserStore = defineStore('user', {
  state: () => ({
    token: localStorage.getItem('token') || '',
    userInfo: JSON.parse(localStorage.getItem('userInfo') || 'null')
  }),
  actions: {
    // 保存登录 token（后端返回 SaTokenInfo，tokenValue 为令牌值）
    setToken(tokenInfo) {
      this.token = tokenInfo.tokenValue || tokenInfo
      localStorage.setItem('token', this.token)
    },
    // 保存用户信息
    setUserInfo(info) {
      this.userInfo = info
      localStorage.setItem('userInfo', JSON.stringify(info))
    },
    // 获取并缓存用户信息
    async loadUserInfo() {
      const res = await api.getUserInfo()
      this.setUserInfo(res.data)
      return res.data
    },
    // 清除登录状态
    clearLogin() {
      this.token = ''
      this.userInfo = null
      localStorage.removeItem('token')
      localStorage.removeItem('userInfo')
    }
  }
})

import { defineStore } from 'pinia'
import api from '@/api/api.auth'

// 角色代码（user_type 表）：1 普通用户 / 2 系统管理员 / 3 超级管理员
export const ROLE_USER = 1
export const ROLE_SYSTEM_ADMIN = 2
export const ROLE_SUPER_ADMIN = 3

// 用户登录状态管理
export const useUserStore = defineStore('user', {
  state: () => ({
    token: localStorage.getItem('token') || '',
    userInfo: JSON.parse(localStorage.getItem('userInfo') || 'null')
  }),
  getters: {
    // 当前用户角色代码
    role: (state) => state.userInfo?.userTypeDm ?? ROLE_USER,
    // 系统管理员及以上（可访问系统管理模块）
    isAdmin() {
      return this.role >= ROLE_SYSTEM_ADMIN
    },
    // 超级管理员（可使用回收站、设置管理员等超管操作）
    isSuperAdmin() {
      return this.role === ROLE_SUPER_ADMIN
    }
  },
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

import axios from 'axios'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/stores/user'
import router from '@/router'

// 创建 axios 实例
const request = axios.create({
  baseURL: '/api',
  timeout: 30000
})

// 请求拦截器：统一携带 satoken
request.interceptors.request.use((config) => {
  const userStore = useUserStore()
  if (userStore.token) {
    config.headers['satoken'] = userStore.token
  }
  return config
})

// 响应拦截器：统一处理后端 R{code,msg,data} 结构
request.interceptors.response.use(
  (response) => {
    // 文件流等非标准结构直接返回
    if (response.config.responseType === 'blob' || response.data instanceof Blob) {
      return response
    }
    const res = response.data
    // 部分后端接口直接返回裸数据（Page 分页对象、数组等），无 R{code,msg,data} 包装
    if (res === null || res.code === undefined) {
      return res
    }
    // 成功码 200
    if (res.code === 200) {
      return res
    }
    // 401 未登录，跳转登录页
    if (res.code === 401) {
      userStore.clearLogin()
      router.push('/login')
      ElMessage.error(res.msg || '登录已失效，请重新登录')
      return Promise.reject(new Error(res.msg || '未登录'))
    }
    ElMessage.error(res.msg || '请求失败')
    return Promise.reject(new Error(res.msg || '请求失败'))
  },
  (error) => {
    const status = error.response?.status
    if (status === 401) {
      const userStore = useUserStore()
      userStore.clearLogin()
      router.push('/login')
      ElMessage.error('登录已失效，请重新登录')
    } else {
      ElMessage.error(error.response?.data?.msg || error.message || '网络请求异常')
    }
    return Promise.reject(error)
  }
)

export default request

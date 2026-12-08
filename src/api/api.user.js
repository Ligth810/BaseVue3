import request from '@/utils/request'

// 用户管理相关接口
const api = {
  // 分页查询用户列表：POST /user/getUserList
  getUserList(data) {
    return request.post('/user/getUserList', data)
  },
  // 根据 id 获取用户信息：POST /user/getUserById
  getUserById(id) {
    return request.post('/user/getUserById', null, { params: { id } })
  },
  // 更新个人信息：POST /user/updateInfo
  updateInfo(data) {
    return request.post('/user/updateInfo', data)
  },
  // 更新密码：POST /user/updatePassword
  updatePassword(data) {
    return request.post('/user/updatePassword', null, { params: data })
  }
}

export default api

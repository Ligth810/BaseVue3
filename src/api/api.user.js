import request from '@/utils/request'

// 用户管理相关接口（后端 UserController /user/**）
const api = {
  // ========== 管理端 ==========

  // 分页查询用户列表：POST /user/getUserList
  getUserList(data) {
    return request.post('/user/getUserList', data)
  },
  // 导出用户列表 CSV（文件流）：POST /user/exportUserList
  exportUserList(data) {
    return request.post('/user/exportUserList', data, { responseType: 'blob' })
  },
  // 用户回收站列表：POST /user/getUserRecycleList
  getUserRecycleList(data) {
    return request.post('/user/getUserRecycleList', data)
  },
  // 添加用户：POST /user/addUser
  addUser(data) {
    return request.post('/user/addUser', data)
  },
  // 管理员删除用户（移入回收站）：POST /user/deleteUser?id=
  deleteUser(id) {
    return request.post('/user/deleteUser', null, { params: { id } })
  },
  // 管理员批量删除用户：POST /user/deleteUsers
  deleteUsers(ids) {
    return request.post('/user/deleteUsers', ids)
  },
  // 禁用用户：POST /user/disableUser?id=
  disableUser(id) {
    return request.post('/user/disableUser', null, { params: { id } })
  },
  // 取消禁用用户：POST /user/cancelDisableUser?id=
  cancelDisableUser(id) {
    return request.post('/user/cancelDisableUser', null, { params: { id } })
  },
  // 清除登录失败限制：POST /user/reset-login-failure?username=
  resetLoginFailure(username) {
    return request.post('/user/reset-login-failure', null, { params: { username } })
  },
  // 重置用户密码：POST /user/resetUserPassword?username=
  resetUserPassword(username) {
    return request.post('/user/resetUserPassword', null, { params: { username } })
  },
  // 踢用户下线：POST /user/kickoutUser?username=
  kickoutUser(username) {
    return request.post('/user/kickoutUser', null, { params: { username } })
  },
  // 在线用户列表（按 token 会话维度）：GET /user/getOnlineUserList
  getOnlineUserList() {
    return request.get('/user/getOnlineUserList')
  },
  // 根据 token 会话踢人下线：POST /user/kickoutByToken?tokenValue=
  kickoutByToken(tokenValue) {
    return request.post('/user/kickoutByToken', null, { params: { tokenValue } })
  },

  // ========== 仅超级管理员 ==========

  // 超级管理员删除用户（彻底删除）：POST /user/deleteUserByAdmin?id=
  deleteUserByAdmin(id) {
    return request.post('/user/deleteUserByAdmin', null, { params: { id } })
  },
  // 超级管理员恢复用户：POST /user/recoverUserByAdmin?id=
  recoverUserByAdmin(id) {
    return request.post('/user/recoverUserByAdmin', null, { params: { id } })
  },
  // 超级管理员批量删除用户：POST /user/deleteUsersByAdmin
  deleteUsersByAdmin(ids) {
    return request.post('/user/deleteUsersByAdmin', ids)
  },
  // 超级管理员批量恢复用户：POST /user/recoverUsersByAdmin
  recoverUsersByAdmin(ids) {
    return request.post('/user/recoverUsersByAdmin', ids)
  },
  // 超级管理员设置系统管理员：POST /user/addSystemAdmin?id=
  addSystemAdmin(id) {
    return request.post('/user/addSystemAdmin', null, { params: { id } })
  },
  // 超级管理员撤销系统管理员：POST /user/removeSystemAdmin?id=
  removeSystemAdmin(id) {
    return request.post('/user/removeSystemAdmin', null, { params: { id } })
  },

  // ========== 个人信息 ==========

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
  },
  // 更新头像：POST /user/updateAvatar?avatarUrl=
  updateAvatar(avatarUrl) {
    return request.post('/user/updateAvatar', null, { params: { avatarUrl } })
  },
  // 发送短信验证码：POST /smsLogin/sendCode
  sendSmsCode(phone) {
    return request.post('/smsLogin/sendCode', { phone })
  },
  // 绑定手机号：POST /user/bindPhone
  bindPhone(data) {
    return request.post('/user/bindPhone', data)
  },
  // 解绑手机号：POST /user/unbindPhone
  unbindPhone(data) {
    return request.post('/user/unbindPhone', data)
  },
  // 绑定/修改邮箱：POST /user/changeEmail?email=&code=
  changeEmail(data) {
    return request.post('/user/changeEmail', null, { params: data })
  },
  // 解绑邮箱：POST /user/deleteEmail?email=&code=
  deleteEmail(data) {
    return request.post('/user/deleteEmail', null, { params: data })
  },
  // 密码注销账号（需图形验证码 + Authorization）：POST /user/deleteByPassword
  deleteByPassword(data, token) {
    return request.post('/user/deleteByPassword', null, {
      params: { password: data.password, captcha: data.captcha, captchaKey: data.captchaKey },
      headers: { Authorization: token }
    })
  },
  // 手机注销账号：POST /user/deleteByPhone
  deleteByPhone(data, token) {
    return request.post('/user/deleteByPhone', null, {
      params: { phone: data.phone, captcha: data.captcha },
      headers: { Authorization: token }
    })
  }
}

export default api

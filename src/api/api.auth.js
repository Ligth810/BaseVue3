import request from '@/utils/request'

// 登录相关接口
const api = {
  // 账密登录：POST /passwordLogin/login
  passwordLogin(data) {
    return request.post('/passwordLogin/login', data)
  },
  // 发送短信验证码：POST /smsLogin/sendCode
  sendSmsCode(phone) {
    return request.post('/smsLogin/sendCode', { phone })
  },
  // 手机号验证码登录：POST /smsLogin/login
  smsLogin(data) {
    return request.post('/smsLogin/login', data)
  },
  // 用户注册：POST /user/register
  register(data) {
    return request.post('/user/register', data)
  },
  // 发送邮箱验证码：GET /captchaPlus/email/code
  sendEmailCode(email) {
    return request.get('/captchaPlus/email/code', { params: { email } })
  },
  // 邮箱重置密码：POST /user/emailResetPassword
  emailResetPassword(data) {
    return request.post('/user/emailResetPassword', data)
  },
  // 手机号重置密码：POST /user/phoneResetPassword
  phoneResetPassword(data) {
    return request.post('/user/phoneResetPassword', data)
  },
  // 用户登出：POST /user/logout
  logout() {
    return request.post('/user/logout')
  },
  // 获取当前用户信息：POST /user/info
  getUserInfo() {
    return request.post('/user/info')
  }
}

export default api

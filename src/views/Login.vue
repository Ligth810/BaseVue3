<template>
  <div class="login-page">
    <div class="login-card">
      <h2 class="login-title">Base 管理系统</h2>
      <el-tabs v-model="activeTab" stretch>
        <!-- 账密登录 -->
        <el-tab-pane label="账密登录" name="password">
          <el-form ref="pwdFormRef" :model="pwdForm" :rules="pwdRules" size="large">
            <el-form-item prop="username">
              <el-input v-model="pwdForm.username" placeholder="请输入用户名" :prefix-icon="User" clearable />
            </el-form-item>
            <el-form-item prop="password">
              <el-input v-model="pwdForm.password" type="password" placeholder="请输入密码" :prefix-icon="Lock" show-password @keyup.enter="handlePwdLogin" />
            </el-form-item>
            <el-form-item prop="captcha">
              <div class="captcha-row">
                <el-input v-model="pwdForm.captcha" placeholder="请输入验证码" :prefix-icon="Key" @keyup.enter="handlePwdLogin" />
                <img :src="captcha.url" class="captcha-img" title="点击刷新验证码" @click="refreshCaptcha" />
              </div>
            </el-form-item>
            <el-form-item>
              <el-button class="submit-btn" type="primary" :loading="pwdLoading" @click="handlePwdLogin">登 录</el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>

        <!-- 短信登录 -->
        <el-tab-pane label="短信登录" name="sms">
          <el-form ref="smsFormRef" :model="smsForm" :rules="smsRules" size="large">
            <el-form-item prop="phone">
              <el-input v-model="smsForm.phone" placeholder="请输入手机号" :prefix-icon="Iphone" clearable />
            </el-form-item>
            <el-form-item prop="code">
              <div class="code-row">
                <el-input v-model="smsForm.code" placeholder="请输入短信验证码" :prefix-icon="Message" @keyup.enter="handleSmsLogin" />
                <el-button class="code-btn" :disabled="countdown > 0" @click="handleSendSmsCode">
                  {{ countdown > 0 ? `${countdown}s后重试` : '获取验证码' }}
                </el-button>
              </div>
            </el-form-item>
            <el-form-item>
              <el-button class="submit-btn" type="primary" :loading="smsLoading" @click="handleSmsLogin">登 录</el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>
      </el-tabs>

      <div class="login-links">
        <router-link to="/forgot-password">忘记密码？</router-link>
        <router-link to="/register">没有账号？立即注册</router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref, onMounted, onBeforeUnmount } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { User, Lock, Key, Iphone, Message } from '@element-plus/icons-vue'
import api from '@/api/api.auth'
import { fetchPicCode } from '@/api/api.captcha'
import { useUserStore } from '@/stores/user'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

const activeTab = ref('password')
const pwdFormRef = ref()
const smsFormRef = ref()
const pwdLoading = ref(false)
const smsLoading = ref(false)

// 图形验证码状态
const captcha = ref({ url: '', captchaKey: '' })
let captchaTimer = null

// 账密登录表单
const pwdForm = reactive({ username: '', password: '', captcha: '' })
const pwdRules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
  captcha: [{ required: true, message: '请输入验证码', trigger: 'blur' }]
}

// 短信登录表单
const smsForm = reactive({ phone: '', code: '' })
const smsRules = {
  phone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '手机号格式不正确', trigger: 'blur' }
  ],
  code: [{ required: true, message: '请输入短信验证码', trigger: 'blur' }]
}

// 刷新图形验证码
const refreshCaptcha = async () => {
  try {
    const oldUrl = captcha.value.url
    captcha.value = await fetchPicCode()
    if (oldUrl) URL.revokeObjectURL(oldUrl)
  } catch {
    ElMessage.error('获取验证码失败')
  }
}

// 发送短信验证码（60 秒倒计时）
const countdown = ref(0)
let countdownTimer = null
const handleSendSmsCode = async () => {
  try {
    await smsFormRef.value.validateField('phone')
  } catch {
    return
  }
  await api.sendSmsCode(smsForm.phone)
  ElMessage.success('短信验证码已发送')
  countdown.value = 60
  countdownTimer = setInterval(() => {
    countdown.value--
    if (countdown.value <= 0) clearInterval(countdownTimer)
  }, 1000)
}

// 账密登录
const handlePwdLogin = async () => {
  try {
    await pwdFormRef.value.validate()
  } catch {
    return
  }
  pwdLoading.value = true
  try {
    const res = await api.passwordLogin({
      username: pwdForm.username,
      password: pwdForm.password,
      captcha: pwdForm.captcha,
      captchaKey: captcha.value.captchaKey
    })
    userStore.setToken(res.data)
    ElMessage.success('登录成功')
    router.push(route.query.redirect || '/home')
  } catch {
    // 登录失败刷新验证码
    pwdForm.captcha = ''
    await refreshCaptcha()
  } finally {
    pwdLoading.value = false
  }
}

// 短信登录
const handleSmsLogin = async () => {
  try {
    await smsFormRef.value.validate()
  } catch {
    return
  }
  smsLoading.value = true
  try {
    const res = await api.smsLogin({ phone: smsForm.phone, code: smsForm.code })
    userStore.setToken(res.data)
    ElMessage.success('登录成功')
    router.push(route.query.redirect || '/home')
  } finally {
    smsLoading.value = false
  }
}

// 切换登录方式时暂停/恢复验证码自动刷新（防止过期使用）
const startCaptchaTimer = () => {
  captchaTimer = setInterval(() => {
    if (activeTab.value === 'password') refreshCaptcha()
  }, 60 * 1000)
}

onMounted(() => {
  refreshCaptcha()
  startCaptchaTimer()
})

onBeforeUnmount(() => {
  clearInterval(captchaTimer)
  clearInterval(countdownTimer)
  if (captcha.value.url) URL.revokeObjectURL(captcha.value.url)
})
</script>

<style scoped>
.login-page {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  background: linear-gradient(135deg, #1c3faa 0%, #4a6fd4 50%, #6e8ef0 100%);
}

.login-card {
  width: 400px;
  padding: 30px 32px 20px;
  background: #fff;
  border-radius: 10px;
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.2);
}

.login-title {
  margin-bottom: 20px;
  text-align: center;
  color: #303133;
}

.captcha-row {
  display: flex;
  width: 100%;
  gap: 10px;
}

.captcha-img {
  flex-shrink: 0;
  width: 110px;
  height: 40px;
  border-radius: 4px;
  cursor: pointer;
  border: 1px solid #dcdfe6;
}

.code-row {
  display: flex;
  width: 100%;
  gap: 10px;
}

.code-btn {
  flex-shrink: 0;
  width: 110px;
}

.submit-btn {
  width: 100%;
}

.login-links {
  display: flex;
  justify-content: space-between;
  margin-top: 4px;
  font-size: 13px;
}

.login-links a {
  color: #4a6fd4;
  text-decoration: none;
}
</style>

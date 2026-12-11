<template>
  <div class="login-page">
    <div class="login-shell">
      <!-- 左侧品牌展示区 -->
      <aside class="brand-panel">
        <div class="brand-decorate brand-decorate-1"></div>
        <div class="brand-decorate brand-decorate-2"></div>

        <div class="brand-top">
          <div class="brand-badge">
            <el-icon><TrendCharts /></el-icon>
          </div>
          <span class="brand-name">Base 管理系统</span>
        </div>

        <div class="brand-hero">
          <h2>高效管理<br />洞悉数据价值</h2>
          <p>集成用户管理、数据统计与邮件服务，简洁高效的统一工作台，让日常管理事半功倍</p>
        </div>

        <!-- 走势装饰图形 -->
        <div class="trend-wrap">
          <svg class="trend-svg" viewBox="0 0 300 120" preserveAspectRatio="none">
            <defs>
              <linearGradient id="trendArea" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#ffffff" stop-opacity="0.35" />
                <stop offset="100%" stop-color="#ffffff" stop-opacity="0" />
              </linearGradient>
            </defs>
            <path class="trend-area"
              d="M0,96 L42,82 L88,90 L132,56 L176,64 L222,32 L262,20 L300,8 L300,120 L0,120 Z"
              fill="url(#trendArea)" />
            <path class="trend-line"
              d="M0,96 L42,82 L88,90 L132,56 L176,64 L222,32 L262,20 L300,8"
              fill="none" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round"
              stroke-linejoin="round" />
            <circle class="trend-dot dot-1" cx="132" cy="56" r="4" fill="#fff" />
            <circle class="trend-dot dot-2" cx="222" cy="32" r="4" fill="#fff" />
            <circle class="trend-dot dot-3" cx="300" cy="8" r="4.5" fill="#fff" />
          </svg>
        </div>

        <ul class="feature-list">
          <li><span class="feature-icon"><el-icon><Check /></el-icon></span>统一管理 · 用户与数据一站式</li>
          <li><span class="feature-icon"><el-icon><Check /></el-icon></span>灵活邮件 · 模板化自动落库</li>
          <li><span class="feature-icon"><el-icon><Check /></el-icon></span>安全可靠 · 多种验证方式登录</li>
        </ul>
      </aside>

      <!-- 右侧登录表单区 -->
      <main class="form-panel">
        <el-form class="login-form">
          <!-- 小屏品牌标识（大屏由左侧展示） -->
          <div class="brand-mobile">
            <div class="brand-badge">
              <el-icon><TrendCharts /></el-icon>
            </div>
          </div>

          <h1 class="form-title">欢迎登录</h1>
          <p class="form-subtitle">请选择登录方式进入系统</p>

          <!-- 登录方式切换 -->
          <div class="login-tabs">
            <div class="tab-item" :class="{ active: activeTab === 'password' }" @click="activeTab = 'password'">
              密码登录
            </div>
            <div class="tab-item" :class="{ active: activeTab === 'sms' }" @click="activeTab = 'sms'">
              短信登录
            </div>
          </div>

          <!-- 账密登录表单 -->
          <div v-if="activeTab === 'password'" class="form-container">
            <el-form ref="pwdFormRef" :model="pwdForm" :rules="pwdRules" @submit.prevent>
              <el-form-item prop="username">
                <el-input v-model="pwdForm.username" placeholder="请输入用户名" :prefix-icon="User" clearable size="large" />
              </el-form-item>
              <el-form-item prop="password">
                <el-input v-model="pwdForm.password" type="password" placeholder="请输入密码" :prefix-icon="Lock"
                  show-password clearable size="large" @keyup.enter="handlePwdLogin" />
              </el-form-item>
              <el-form-item prop="captcha">
                <div class="captcha-container">
                  <el-input v-model="pwdForm.captcha" placeholder="请输入验证码" :prefix-icon="Key" clearable
                    size="large" class="captcha-input" @keyup.enter="handlePwdLogin" />
                  <div class="captcha-image" title="点击刷新验证码" @click="refreshCaptcha">
                    <img v-if="captcha.url" :src="captcha.url" alt="验证码" />
                    <span v-else>获取验证码</span>
                  </div>
                </div>
              </el-form-item>
              <el-form-item>
                <el-button type="primary" :loading="pwdLoading" size="large" class="login-button" @click="handlePwdLogin">
                  登 录
                </el-button>
              </el-form-item>
            </el-form>
          </div>

          <!-- 短信登录表单 -->
          <div v-if="activeTab === 'sms'" class="form-container">
            <el-form ref="smsFormRef" :model="smsForm" :rules="smsRules" @submit.prevent>
              <el-form-item prop="phone">
                <el-input v-model="smsForm.phone" placeholder="请输入手机号" :prefix-icon="Iphone" clearable size="large" />
              </el-form-item>
              <el-form-item prop="code">
                <div class="code-container">
                  <el-input v-model="smsForm.code" placeholder="请输入短信验证码" :prefix-icon="Message" clearable
                    size="large" class="code-input" @keyup.enter="handleSmsLogin" />
                  <el-button :disabled="countdown > 0" size="large" class="code-button" @click="handleSendSmsCode">
                    {{ countdown > 0 ? `${countdown}s后重试` : '获取验证码' }}
                  </el-button>
                </div>
              </el-form-item>
              <el-form-item>
                <el-button type="primary" :loading="smsLoading" size="large" class="login-button" @click="handleSmsLogin">
                  登 录
                </el-button>
              </el-form-item>
            </el-form>
          </div>

          <!-- 找回密码和注册链接 -->
          <div class="form-links">
            <router-link to="/forgot-password" class="link">忘记密码？</router-link>
            <div class="register-text">
              <span>还没有账号？</span>
              <router-link to="/register" class="link">立即注册</router-link>
            </div>
          </div>
        </el-form>
      </main>
    </div>

    <div class="page-footer">Base 管理系统 ©2026 Created by HJL</div>

    <!-- 拼图滑块验证码弹窗（发送短信验证码前校验） -->
    <Vcode :show="slideVerifyVisible" :canvas-width="310" :canvas-height="155"
      slider-text="拖动滑块完成拼图" @success="onSlideSuccess" @close="slideVerifyVisible = false" />
  </div>
</template>

<script setup>
import { reactive, ref, onMounted, onBeforeUnmount } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { User, Lock, Key, Iphone, Message, TrendCharts, Check } from '@element-plus/icons-vue'
import api from '@/api/api.auth'
import { fetchPicCode } from '@/api/api.captcha'
import { useUserStore } from '@/stores/user'
import Vcode from 'vue3-puzzle-vcode'
import 'vue3-puzzle-vcode/css'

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

// 发送短信验证码（60 秒倒计时）：先校验手机号，再弹出滑块验证
const countdown = ref(0)
let countdownTimer = null
const slideVerifyVisible = ref(false)
const codeSending = ref(false)

const handleSendSmsCode = async () => {
  try {
    await smsFormRef.value.validateField('phone')
  } catch {
    return
  }
  slideVerifyVisible.value = true
}

// 滑块验证通过后发送短信验证码
const onSlideSuccess = async () => {
  slideVerifyVisible.value = false
  if (codeSending.value) return
  codeSending.value = true
  try {
    await api.sendSmsCode(smsForm.phone)
    ElMessage.success('短信验证码已发送')
    countdown.value = 60
    countdownTimer = setInterval(() => {
      countdown.value--
      if (countdown.value <= 0) clearInterval(countdownTimer)
    }, 1000)
  } finally {
    codeSending.value = false
  }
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
  position: fixed;
  inset: 0;
  background: url('@/assets/login.jpg') no-repeat center center;
  background-size: cover;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

/* 分栏主卡片 */
.login-shell {
  position: relative;
  z-index: 2;
  display: flex;
  width: 920px;
  max-width: 94vw;
  height: 580px;
  max-height: 92vh;
  border-radius: 24px;
  overflow: hidden;
  background: transparent; /* 外壳透明，让表单区的半透明直接透出背景图 */
  box-shadow: 0 30px 80px rgba(7, 20, 52, 0.45), 0 6px 20px rgba(7, 20, 52, 0.18);
  animation: shellEnter 0.5s cubic-bezier(0.22, 1, 0.36, 1) both;
}

@keyframes shellEnter {
  from { opacity: 0; transform: translateY(22px) scale(0.985); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}

/* 左侧品牌区 */
.brand-panel {
  position: relative;
  width: 46%;
  flex-shrink: 0;
  padding: 42px 40px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  color: #fff;
  overflow: hidden;
  /* 深蓝夜色渐变，呼应背景光流的深蓝底色 */
  background: linear-gradient(155deg, #050e26 0%, #0b2258 48%, #123a8f 100%);
}

/* 品牌区装饰圆环 */
.brand-decorate {
  position: absolute;
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.12);
  pointer-events: none;
}

.brand-decorate-1 {
  width: 300px;
  height: 300px;
  top: -130px;
  right: -110px;
}

.brand-decorate-2 {
  width: 200px;
  height: 200px;
  bottom: -90px;
  left: -70px;
  border-color: rgba(255, 255, 255, 0.08);
}

.brand-top {
  position: relative;
  display: flex;
  align-items: center;
  gap: 12px;
}

.brand-badge {
  width: 44px;
  height: 44px;
  border-radius: 13px;
  background: rgba(255, 255, 255, 0.16);
  border: 1px solid rgba(255, 255, 255, 0.28);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  backdrop-filter: blur(6px);
}

.brand-name {
  font-size: 17px;
  font-weight: 600;
  letter-spacing: 2px;
}

.brand-hero {
  position: relative;
}

.brand-hero h2 {
  margin: 0 0 14px;
  font-size: 28px;
  font-weight: 700;
  line-height: 1.45;
  letter-spacing: 1px;
}

.brand-hero p {
  margin: 0;
  font-size: 13.5px;
  line-height: 1.85;
  color: rgba(255, 255, 255, 0.75);
}

/* 走势线装饰 */
.trend-wrap {
  position: relative;
  height: 96px;
  margin: 6px 0;
}

.trend-svg {
  width: 100%;
  height: 100%;
  overflow: visible;
}

.trend-line {
  stroke-dasharray: 460;
  stroke-dashoffset: 460;
  animation: drawLine 2.2s ease 0.35s forwards;
  filter: drop-shadow(0 2px 6px rgba(255, 255, 255, 0.35));
}

@keyframes drawLine {
  to { stroke-dashoffset: 0; }
}

.trend-dot {
  opacity: 0;
  animation: dotIn 0.4s ease forwards;
}

.dot-1 { animation-delay: 1.5s; }
.dot-2 { animation-delay: 1.9s; }
.dot-3 { animation-delay: 2.25s; }

@keyframes dotIn {
  from { opacity: 0; transform: scale(0); }
  to { opacity: 1; transform: scale(1); }
}

.feature-list {
  position: relative;
  list-style: none;
  margin: 0;
  padding: 0;
}

.feature-list li {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 13.5px;
  color: rgba(255, 255, 255, 0.88);
  margin-bottom: 13px;
  opacity: 0;
  animation: featureIn 0.5s ease forwards;
}

.feature-list li:nth-child(1) { animation-delay: 0.7s; }
.feature-list li:nth-child(2) { animation-delay: 0.9s; }
.feature-list li:nth-child(3) { animation-delay: 1.1s; margin-bottom: 0; }

@keyframes featureIn {
  from { opacity: 0; transform: translateX(-10px); }
  to { opacity: 1; transform: translateX(0); }
}

.feature-icon {
  flex-shrink: 0;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.18);
  border: 1px solid rgba(255, 255, 255, 0.3);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
}

/* 右侧表单区（半透明毛玻璃，微微透出背景图） */
.form-panel {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px 48px;
  background: rgba(255, 255, 255, 0.68);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
}

.login-form {
  width: 100%;
  max-width: 350px;
}

.login-form .el-form-item {
  width: 100%;
  margin-bottom: 18px;
}

.login-form :deep(.el-form-item__content) {
  width: 100%;
}

/* 小屏品牌标识（大屏隐藏） */
.brand-mobile {
  display: none;
  justify-content: center;
  margin-bottom: 18px;
}

.brand-mobile .brand-badge {
  background: linear-gradient(135deg, #4f94f7 0%, #2563eb 100%);
  border: none;
  width: 52px;
  height: 52px;
  border-radius: 15px;
  font-size: 27px;
  box-shadow: 0 8px 20px rgba(59, 130, 246, 0.38);
}

.form-title {
  margin: 0 0 8px;
  font-size: 25px;
  font-weight: 700;
  color: #16233b;
  letter-spacing: 2px;
}

.form-subtitle {
  margin: 0 0 24px;
  font-size: 13px;
  color: #4f637d;
}

/* 分段式登录切换 */
.login-tabs {
  display: flex;
  width: 100%;
  padding: 4px;
  margin-bottom: 24px;
  background: #eef2f9;
  border-radius: 11px;
}

.tab-item {
  flex: 1;
  text-align: center;
  padding: 9px 0;
  font-size: 14px;
  color: #76839a;
  cursor: pointer;
  border-radius: 8px;
  font-weight: 500;
  transition: all 0.25s ease;
}

.tab-item.active {
  background: #fff;
  color: #2563eb;
  font-weight: 600;
  box-shadow: 0 2px 10px rgba(30, 64, 175, 0.14);
}

.tab-item:hover:not(.active) {
  color: #2563eb;
}

.form-container {
  width: 100%;
}

/* 输入框精修 */
.login-form :deep(.el-input__wrapper) {
  border-radius: 10px;
  background: #f5f7fb;
  box-shadow: none !important;
  border: 1.5px solid transparent;
  padding: 1px 13px;
  transition: all 0.2s ease;
}

.login-form :deep(.el-input__wrapper:hover) {
  background: #eef3fb;
}

.login-form :deep(.el-input__wrapper.is-focus) {
  background: #fff;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.12) !important;
}

.login-form :deep(.el-input__prefix-inner) {
  color: #9aa6bd;
  margin-right: 3px;
}

.login-form :deep(.el-input__inner) {
  color: #2c3a52;
}

.login-form :deep(.el-input__inner::placeholder) {
  color: #a4aec0;
}

/* 图形验证码 */
.captcha-container {
  display: flex;
  width: 100%;
  gap: 10px;
}

.captcha-container .captcha-input {
  flex: 1;
}

.captcha-image {
  flex-shrink: 0;
  width: 118px;
  height: 40px;
  border: 1.5px solid #e4e9f2;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  background-color: #f5f7fb;
  overflow: hidden;
  transition: all 0.25s;
}

.captcha-image:hover {
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.captcha-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.captcha-image span {
  font-size: 12px;
  color: #909399;
}

/* 短信验证码 */
.code-container {
  display: flex;
  width: 100%;
  gap: 10px;
}

.code-container .code-input {
  flex: 1;
}

.code-button {
  flex-shrink: 0;
  width: 118px;
  height: 40px;
  border-radius: 10px;
  font-size: 13px;
  color: #2563eb;
  background: #fff;
  border: 1.5px solid #bfd5fb;
  transition: all 0.2s ease;
}

.code-button:hover:not(:disabled) {
  background: #2563eb;
  border-color: #2563eb;
  color: #fff;
}

.code-button:disabled {
  background: #f1f4f9;
  border-color: #e4e9f2;
  color: #a4aec0;
  cursor: not-allowed;
}

/* 登录按钮（亮蓝渐变，呼应背景光流的高光蓝） */
.login-button {
  width: 100%;
  height: 45px;
  font-size: 15.5px;
  font-weight: 600;
  letter-spacing: 6px;
  border-radius: 10px;
  border: none;
  background: linear-gradient(135deg, #1e6ef0 0%, #38bdf8 100%);
  box-shadow: 0 8px 20px rgba(56, 189, 248, 0.35);
  transition: transform 0.15s ease, box-shadow 0.2s ease, filter 0.2s ease;
}

.login-button:hover {
  filter: brightness(1.05);
  transform: translateY(-1px);
  box-shadow: 0 12px 26px rgba(56, 189, 248, 0.45);
}

.login-button:active {
  transform: translateY(0);
}

/* 底部链接 */
.form-links {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  margin-top: 4px;
  font-size: 13px;
  color: #76839a;
}

.form-links .link {
  color: #2563eb;
  text-decoration: none;
  font-weight: 500;
  transition: color 0.2s;
}

.form-links .link:hover {
  color: #4f94f7;
}

.form-links .register-text span {
  color: #93a0b5;
  margin-right: 4px;
}

/* 页脚（背景为深色，白色文字加轻阴影保证可读） */
.page-footer {
  position: relative;
  z-index: 2;
  margin-top: 22px;
  font-size: 12.5px;
  color: rgba(255, 255, 255, 0.85);
  text-shadow: 0 1px 4px rgba(2, 8, 26, 0.6);
  letter-spacing: 1px;
}

/* 响应式：小屏单栏 */
@media (max-width: 800px) {
  .login-shell {
    width: min(440px, 92vw);
    height: auto;
    max-height: none;
  }

  .brand-panel {
    display: none;
  }

  .form-panel {
    padding: 36px 32px;
    border-radius: 24px;
    background: rgba(255, 255, 255, 0.95);
    backdrop-filter: blur(20px);
    -webkit-backdrop-filter: blur(20px);
  }

  .brand-mobile {
    display: flex;
  }

  .form-title,
  .form-subtitle {
    text-align: center;
  }
}

@media (max-width: 480px) {
  .form-panel {
    padding: 30px 24px;
  }

  .captcha-image,
  .code-button {
    width: 104px;
  }
}
</style>

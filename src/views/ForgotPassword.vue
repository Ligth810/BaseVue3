<template>
  <div class="forgot-page">
    <div class="forgot-shell">
      <!-- 左侧品牌展示区 -->
      <aside class="brand-panel">
        <div class="brand-decorate brand-decorate-1"></div>
        <div class="brand-decorate brand-decorate-2"></div>

        <div class="brand-top">
          <div class="brand-badge">
            <el-icon><Lock /></el-icon>
          </div>
          <span class="brand-name">Base 管理系统</span>
        </div>

        <div class="brand-hero">
          <h2>找回账号<br />重获访问权限</h2>
          <p>通过绑定邮箱或手机号验证身份，即可安全重置密码。整个过程不会泄露任何账号信息</p>
        </div>

        <!-- 安全提示列表 -->
        <ul class="tip-list">
          <li>
            <span class="tip-icon"><el-icon><Message /></el-icon></span>
            <div class="tip-text">
              <strong>邮箱重置</strong>
              <em>验证码将发送到绑定的邮箱</em>
            </div>
          </li>
          <li>
            <span class="tip-icon"><el-icon><Iphone /></el-icon></span>
            <div class="tip-text">
              <strong>短信重置</strong>
              <em>验证码将发送到绑定的手机号</em>
            </div>
          </li>
          <li>
            <span class="tip-icon"><el-icon><Warning /></el-icon></span>
            <div class="tip-text">
              <strong>收不到验证码？</strong>
              <em>请检查垃圾箱或联系管理员处理</em>
            </div>
          </li>
        </ul>
      </aside>

      <!-- 右侧表单区 -->
      <main class="form-panel">
        <el-form class="forgot-form">
          <!-- 小屏品牌标识（大屏由左侧展示） -->
          <div class="brand-mobile">
            <div class="brand-badge">
              <el-icon><Lock /></el-icon>
            </div>
          </div>

          <h1 class="form-title">忘记密码</h1>
          <p class="form-subtitle">选择一种方式验证身份并重置密码</p>

          <!-- 重置方式切换 -->
          <div class="reset-tabs">
            <div class="tab-item" :class="{ active: activeTab === 'email' }" @click="activeTab = 'email'">
              邮箱重置
            </div>
            <div class="tab-item" :class="{ active: activeTab === 'phone' }" @click="activeTab = 'phone'">
              手机号重置
            </div>
          </div>

          <!-- 邮箱重置表单 -->
          <div v-if="activeTab === 'email'" class="form-container">
            <el-form ref="emailFormRef" :model="emailForm" :rules="emailRules" @submit.prevent>
              <el-form-item prop="email">
                <el-input v-model="emailForm.email" placeholder="请输入绑定邮箱" :prefix-icon="Message"
                  clearable size="large" />
              </el-form-item>
              <el-form-item prop="code">
                <div class="code-container">
                  <el-input v-model="emailForm.code" placeholder="请输入邮箱验证码" :prefix-icon="Key" clearable
                    size="large" class="code-input" />
                  <el-button :disabled="emailCountdown > 0" size="large" class="code-button" @click="handleSendEmailCode">
                    {{ emailCountdown > 0 ? `${emailCountdown}s后重试` : '获取验证码' }}
                  </el-button>
                </div>
              </el-form-item>
              <el-form-item prop="newPassword">
                <el-input v-model="emailForm.newPassword" type="password" placeholder="新密码（含大小写字母、数字和特殊字符）"
                  :prefix-icon="Lock" show-password size="large" />
              </el-form-item>
              <el-form-item prop="confirmPassword">
                <el-input v-model="emailForm.confirmPassword" type="password" placeholder="确认新密码"
                  :prefix-icon="Lock" show-password size="large" @keyup.enter="handleEmailReset" />
              </el-form-item>
              <el-form-item>
                <el-button type="primary" :loading="emailLoading" size="large" class="reset-button" @click="handleEmailReset">
                  重置密码
                </el-button>
              </el-form-item>
            </el-form>
          </div>

          <!-- 手机号重置表单 -->
          <div v-if="activeTab === 'phone'" class="form-container">
            <el-form ref="phoneFormRef" :model="phoneForm" :rules="phoneRules" @submit.prevent>
              <el-form-item prop="phone">
                <el-input v-model="phoneForm.phone" placeholder="请输入绑定手机号" :prefix-icon="Iphone"
                  clearable size="large" />
              </el-form-item>
              <el-form-item prop="code">
                <div class="code-container">
                  <el-input v-model="phoneForm.code" placeholder="请输入短信验证码" :prefix-icon="Key" clearable
                    size="large" class="code-input" />
                  <el-button :disabled="phoneCountdown > 0" size="large" class="code-button" @click="handleSendPhoneCode">
                    {{ phoneCountdown > 0 ? `${phoneCountdown}s后重试` : '获取验证码' }}
                  </el-button>
                </div>
              </el-form-item>
              <el-form-item prop="newPassword">
                <el-input v-model="phoneForm.newPassword" type="password" placeholder="新密码（含大小写字母、数字和特殊字符）"
                  :prefix-icon="Lock" show-password size="large" />
              </el-form-item>
              <el-form-item prop="confirmPassword">
                <el-input v-model="phoneForm.confirmPassword" type="password" placeholder="确认新密码"
                  :prefix-icon="Lock" show-password size="large" @keyup.enter="handlePhoneReset" />
              </el-form-item>
              <el-form-item>
                <el-button type="primary" :loading="phoneLoading" size="large" class="reset-button" @click="handlePhoneReset">
                  重置密码
                </el-button>
              </el-form-item>
            </el-form>
          </div>

          <div class="form-links">
            <router-link to="/login" class="link">返回登录</router-link>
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
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Message, Key, Lock, Iphone, Warning } from '@element-plus/icons-vue'
import api from '@/api/api.auth'
import Vcode from 'vue3-puzzle-vcode'
import 'vue3-puzzle-vcode/css'

const router = useRouter()
const activeTab = ref('email')
const emailFormRef = ref()
const phoneFormRef = ref()
const emailLoading = ref(false)
const phoneLoading = ref(false)

const passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,20}$/

// 邮箱重置表单
const emailForm = reactive({ email: '', code: '', newPassword: '', confirmPassword: '' })
const emailRules = {
  email: [
    { required: true, message: '请输入邮箱', trigger: 'blur' },
    { type: 'email', message: '邮箱格式不正确', trigger: 'blur' }
  ],
  code: [{ required: true, message: '请输入邮箱验证码', trigger: 'blur' }],
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { pattern: passwordPattern, message: '新密码必须包含大写字母、小写字母、数字和特殊字符(@$!%*?&)，且长度不少于8位', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请确认新密码', trigger: 'blur' },
    {
      validator: (rule, value, callback) => {
        value !== emailForm.newPassword ? callback(new Error('两次输入的密码不一致')) : callback()
      },
      trigger: 'blur'
    }
  ]
}

// 手机号重置表单
const phoneForm = reactive({ phone: '', code: '', newPassword: '', confirmPassword: '' })
const phoneRules = {
  phone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '手机号格式不正确', trigger: 'blur' }
  ],
  code: [{ required: true, message: '请输入短信验证码', trigger: 'blur' }],
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { pattern: passwordPattern, message: '新密码必须包含大写字母、小写字母、数字和特殊字符(@$!%*?&)，且长度不少于8位', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请确认新密码', trigger: 'blur' },
    {
      validator: (rule, value, callback) => {
        value !== phoneForm.newPassword ? callback(new Error('两次输入的密码不一致')) : callback()
      },
      trigger: 'blur'
    }
  ]
}

// 发送邮箱验证码
const emailCountdown = ref(0)
let emailTimer = null
const handleSendEmailCode = async () => {
  try {
    await emailFormRef.value.validateField('email')
  } catch {
    return
  }
  await api.sendEmailCode(emailForm.email)
  ElMessage.success('邮箱验证码已发送，请注意查收')
  emailCountdown.value = 60
  emailTimer = setInterval(() => {
    emailCountdown.value--
    if (emailCountdown.value <= 0) clearInterval(emailTimer)
  }, 1000)
}

// 发送短信验证码：先校验手机号，再弹出滑块验证
const phoneCountdown = ref(0)
let phoneTimer = null
const slideVerifyVisible = ref(false)
const codeSending = ref(false)

const handleSendPhoneCode = async () => {
  try {
    await phoneFormRef.value.validateField('phone')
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
    await api.sendSmsCode(phoneForm.phone)
    ElMessage.success('短信验证码已发送')
    phoneCountdown.value = 60
    phoneTimer = setInterval(() => {
      phoneCountdown.value--
      if (phoneCountdown.value <= 0) clearInterval(phoneTimer)
    }, 1000)
  } finally {
    codeSending.value = false
  }
}

// 邮箱重置密码
const handleEmailReset = async () => {
  try {
    await emailFormRef.value.validate()
  } catch {
    return
  }
  emailLoading.value = true
  try {
    await api.emailResetPassword({
      email: emailForm.email,
      code: emailForm.code,
      newPassword: emailForm.newPassword,
      confirmPassword: emailForm.confirmPassword
    })
    ElMessage.success('密码重置成功，请使用新密码登录')
    router.push('/login')
  } finally {
    emailLoading.value = false
  }
}

// 手机号重置密码
const handlePhoneReset = async () => {
  try {
    await phoneFormRef.value.validate()
  } catch {
    return
  }
  phoneLoading.value = true
  try {
    await api.phoneResetPassword({
      phone: phoneForm.phone,
      code: phoneForm.code,
      newPassword: phoneForm.newPassword,
      confirmPassword: phoneForm.confirmPassword
    })
    ElMessage.success('密码重置成功，请使用新密码登录')
    router.push('/login')
  } finally {
    phoneLoading.value = false
  }
}
</script>

<style scoped>
.forgot-page {
  position: fixed;
  inset: 0;
  background: url('@/assets/password.jpg') no-repeat center center;
  background-size: cover;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

/* 分栏主卡片 */
.forgot-shell {
  position: relative;
  z-index: 2;
  display: flex;
  width: 920px;
  max-width: 94vw;
  height: 580px;
  max-height: 92vh;
  border-radius: 24px;
  overflow: hidden;
  background: #fff;
  box-shadow: 0 30px 80px rgba(15, 23, 42, 0.5), 0 6px 20px rgba(15, 23, 42, 0.2);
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
  /* 蓝色渐变，呼应背景的安全盾牌插画 */
  background: linear-gradient(155deg, #12327c 0%, #1d4fc0 48%, #3b82f6 100%);
}

.brand-decorate {
  position: absolute;
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.1);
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
  border-color: rgba(255, 255, 255, 0.07);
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
  background: rgba(255, 255, 255, 0.14);
  border: 1px solid rgba(255, 255, 255, 0.24);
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
  color: rgba(255, 255, 255, 0.72);
}

/* 安全提示列表 */
.tip-list {
  position: relative;
  list-style: none;
  margin: 0;
  padding: 0;
}

.tip-list li {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 11px 14px;
  margin-bottom: 11px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.07);
  border: 1px solid rgba(255, 255, 255, 0.1);
  opacity: 0;
  animation: tipIn 0.5s ease forwards;
}

.tip-list li:nth-child(1) { animation-delay: 0.7s; }
.tip-list li:nth-child(2) { animation-delay: 0.9s; }
.tip-list li:nth-child(3) { animation-delay: 1.1s; margin-bottom: 0; }

@keyframes tipIn {
  from { opacity: 0; transform: translateX(-10px); }
  to { opacity: 1; transform: translateX(0); }
}

.tip-icon {
  flex-shrink: 0;
  width: 34px;
  height: 34px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.12);
  border: 1px solid rgba(255, 255, 255, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
}

.tip-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.tip-text strong {
  font-size: 13.5px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.92);
}

.tip-text em {
  font-style: normal;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.6);
}

/* 右侧表单区（半透明毛玻璃，微微透出背景图） */
.form-panel {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px 48px;
  background: rgba(255, 255, 255, 0.85);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
}

.forgot-form {
  width: 100%;
  max-width: 350px;
}

.forgot-form .el-form-item {
  width: 100%;
  margin-bottom: 16px;
}

.forgot-form :deep(.el-form-item__content) {
  width: 100%;
}

.brand-mobile {
  display: none;
  justify-content: center;
  margin-bottom: 18px;
}

.brand-mobile .brand-badge {
  background: linear-gradient(135deg, #60a5fa 0%, #1d4ed8 100%);
  border: none;
  width: 52px;
  height: 52px;
  border-radius: 15px;
  font-size: 27px;
  box-shadow: 0 8px 20px rgba(29, 78, 216, 0.38);
}

.form-title {
  margin: 0 0 8px;
  font-size: 25px;
  font-weight: 700;
  color: #1e293b;
  letter-spacing: 2px;
}

.form-subtitle {
  margin: 0 0 24px;
  font-size: 13px;
  color: #94a3b8;
}

/* 分段式重置方式切换 */
.reset-tabs {
  display: flex;
  width: 100%;
  padding: 4px;
  margin-bottom: 24px;
  background: #f1f5f9;
  border-radius: 11px;
}

.tab-item {
  flex: 1;
  text-align: center;
  padding: 9px 0;
  font-size: 14px;
  color: #64748b;
  cursor: pointer;
  border-radius: 8px;
  font-weight: 500;
  transition: all 0.25s ease;
}

.tab-item.active {
  background: #fff;
  color: #1d4ed8;
  font-weight: 600;
  box-shadow: 0 2px 10px rgba(29, 78, 216, 0.16);
}

.tab-item:hover:not(.active) {
  color: #1d4ed8;
}

.form-container {
  width: 100%;
}

/* 输入框精修 */
.forgot-form :deep(.el-input__wrapper) {
  border-radius: 10px;
  background: #f6f8fb;
  box-shadow: none !important;
  border: 1.5px solid transparent;
  padding: 1px 13px;
  transition: all 0.2s ease;
}

.forgot-form :deep(.el-input__wrapper:hover) {
  background: #eef2f7;
}

.forgot-form :deep(.el-input__wrapper.is-focus) {
  background: #fff;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.12) !important;
}

.forgot-form :deep(.el-input__prefix-inner) {
  color: #9aa8ba;
  margin-right: 3px;
}

.forgot-form :deep(.el-input__inner) {
  color: #2d3a4f;
}

.forgot-form :deep(.el-input__inner::placeholder) {
  color: #a5b0c0;
}

/* 验证码 */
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
  color: #1d4ed8;
  background: #fff;
  border: 1.5px solid #bfd3fb;
  transition: all 0.2s ease;
}

.code-button:hover:not(:disabled) {
  background: #1d4ed8;
  border-color: #1d4ed8;
  color: #fff;
}

.code-button:disabled {
  background: #f1f5f9;
  border-color: #e2e8f0;
  color: #a5b0c0;
  cursor: not-allowed;
}

/* 重置按钮（蓝色渐变，呼应背景的安全盾牌插画） */
.reset-button {
  width: 100%;
  height: 45px;
  font-size: 15.5px;
  font-weight: 600;
  letter-spacing: 4px;
  border-radius: 10px;
  border: none;
  background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
  box-shadow: 0 8px 20px rgba(29, 78, 216, 0.32);
  transition: transform 0.15s ease, box-shadow 0.2s ease, filter 0.2s ease;
}

.reset-button:hover {
  filter: brightness(1.05);
  transform: translateY(-1px);
  box-shadow: 0 12px 26px rgba(29, 78, 216, 0.42);
}

.reset-button:active {
  transform: translateY(0);
}

/* 底部链接 */
.form-links {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  margin-top: 4px;
  font-size: 13px;
}

.form-links .link {
  color: #1d4ed8;
  text-decoration: none;
  font-weight: 500;
  transition: color 0.2s;
}

.form-links .link:hover {
  color: #3b82f6;
}

/* 页脚（背景为浅色插画，深色文字保证可读） */
.page-footer {
  position: relative;
  z-index: 2;
  margin-top: 22px;
  font-size: 12.5px;
  color: rgba(30, 41, 59, 0.78);
  letter-spacing: 1px;
}

/* 响应式：小屏单栏 */
@media (max-width: 800px) {
  .forgot-shell {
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

  .code-button {
    width: 104px;
  }
}
</style>

<template>
  <div class="register-page">
    <div class="register-shell">
      <!-- 左侧品牌展示区 -->
      <aside class="brand-panel">
        <div class="brand-decorate brand-decorate-1"></div>
        <div class="brand-decorate brand-decorate-2"></div>

        <div class="brand-top">
          <div class="brand-badge">
            <el-icon><UserFilled /></el-icon>
          </div>
          <span class="brand-name">Base 管理系统</span>
        </div>

        <div class="brand-hero">
          <h2>三步开启<br />你的旅程</h2>
          <p>只需简单几步即可创建专属账号，全程无需复杂配置，注册完成即刻登录使用</p>
        </div>

        <!-- 注册步骤引导 -->
        <ul class="step-list">
          <li>
            <span class="step-num">1</span>
            <div class="step-text">
              <strong>填写账号信息</strong>
              <em>设置用户名与高强度密码</em>
            </div>
          </li>
          <li>
            <span class="step-num">2</span>
            <div class="step-text">
              <strong>创建账号</strong>
              <em>点击注册，系统即时校验信息</em>
            </div>
          </li>
          <li>
            <span class="step-num">3</span>
            <div class="step-text">
              <strong>登录体验</strong>
              <em>使用新账号进入系统开始使用</em>
            </div>
          </li>
        </ul>
      </aside>

      <!-- 左侧注册表单区 -->
      <main class="form-panel">
        <el-form class="register-form">
          <!-- 小屏品牌标识（大屏由右侧展示） -->
          <div class="brand-mobile">
            <div class="brand-badge">
              <el-icon><UserFilled /></el-icon>
            </div>
          </div>

          <h1 class="form-title">创建账号</h1>
          <p class="form-subtitle">注册一个新账号，开始使用系统</p>

          <el-form ref="formRef" :model="form" :rules="rules" label-width="0" @submit.prevent>
            <el-form-item prop="username">
              <el-input v-model="form.username" placeholder="用户名（6-10位字母、数字或特殊字符）"
                :prefix-icon="User" clearable size="large" />
            </el-form-item>
            <el-form-item prop="password">
              <el-input v-model="form.password" type="password" placeholder="密码（8-20位，含大小写字母、数字和特殊字符）"
                :prefix-icon="Lock" show-password size="large" />
            </el-form-item>
            <!-- 密码强度指示条 -->
            <div class="strength-bar" :class="{ show: form.password }">
              <div class="strength-track">
                <div class="strength-fill" :class="strength.level"></div>
              </div>
              <span class="strength-label" :class="strength.level">{{ strength.text }}</span>
            </div>
            <el-form-item prop="confirmPassword">
              <el-input v-model="form.confirmPassword" type="password" placeholder="请再次输入密码"
                :prefix-icon="Lock" show-password size="large" @keyup.enter="handleRegister" />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" :loading="loading" size="large" class="register-button" @click="handleRegister">
                注 册
              </el-button>
            </el-form-item>
          </el-form>

          <div class="form-links">
            <div class="register-text">
              <span>已有账号？</span>
              <router-link to="/login" class="link">返回登录</router-link>
            </div>
          </div>
        </el-form>
      </main>
    </div>

    <div class="page-footer">Base 管理系统 ©2026 Created by HJL</div>
  </div>
</template>

<script setup>
import { reactive, ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { User, Lock, UserFilled } from '@element-plus/icons-vue'
import api from '@/api/api.auth'

const router = useRouter()
const formRef = ref()
const loading = ref(false)

const form = reactive({ username: '', password: '', confirmPassword: '' })

// 密码规则：与后端 RegexConstants.PASSWORD 一致
const passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,20}$/

// 密码强度评估：按满足的字符类型数量分级
const strength = computed(() => {
  const pwd = form.password
  if (!pwd) return { level: '', text: '' }
  let score = 0
  if (/[a-z]/.test(pwd)) score++
  if (/[A-Z]/.test(pwd)) score++
  if (/\d/.test(pwd)) score++
  if (/[@$!%*?&]/.test(pwd)) score++
  if (pwd.length >= 12) score++
  if (!passwordPattern.test(pwd) || pwd.length < 8) return { level: 'weak', text: '强度不足' }
  if (score <= 3) return { level: 'medium', text: '中等强度' }
  return { level: 'strong', text: '强' }
})

const validateConfirm = (rule, value, callback) => {
  if (value !== form.password) {
    callback(new Error('两次输入的密码不一致'))
  } else {
    callback()
  }
}

const rules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { pattern: /^[a-zA-Z0-9@#$%^&+=*]{6,10}$/, message: '用户名只能包含字母、数字或特殊字符，长度为6-10个字符', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { pattern: passwordPattern, message: '密码必须包含大写字母、小写字母、数字和特殊字符(@$!%*?&)，长度8-20位', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请再次输入密码', trigger: 'blur' },
    { validator: validateConfirm, trigger: 'blur' }
  ]
}

// 提交注册
const handleRegister = async () => {
  try {
    await formRef.value.validate()
  } catch {
    return
  }
  loading.value = true
  try {
    await api.register({
      username: form.username,
      password: form.password,
      confirmPassword: form.confirmPassword
    })
    ElMessage.success('注册成功，请登录')
    router.push('/login')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.register-page {
  position: fixed;
  inset: 0;
  background: url('@/assets/Register.jpg') no-repeat center center;
  background-size: cover;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

/* 分栏主卡片（品牌区在左，表单区在右） */
.register-shell {
  position: relative;
  z-index: 2;
  display: flex;
  width: 920px;
  max-width: 94vw;
  height: 600px;
  max-height: 92vh;
  border-radius: 24px;
  overflow: hidden;
  background: transparent; /* 外壳透明，让表单区的半透明直接透出背景图 */
  box-shadow: 0 30px 80px rgba(8, 38, 82, 0.45), 0 6px 20px rgba(8, 38, 82, 0.18);
  animation: shellEnter 0.5s cubic-bezier(0.22, 1, 0.36, 1) both;
}

@keyframes shellEnter {
  from { opacity: 0; transform: translateY(22px) scale(0.985); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}

/* 品牌区（左侧） */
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
  /* 明亮天蓝渐变，呼应背景的城市蓝天 */
  background: linear-gradient(155deg, #0c4da2 0%, #1e78cf 48%, #4aa3e8 100%);
}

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

/* 注册步骤引导 */
.step-list {
  position: relative;
  list-style: none;
  margin: 0;
  padding: 0;
}

.step-list li {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 13px 14px;
  margin-bottom: 12px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.12);
  opacity: 0;
  animation: stepIn 0.5s ease forwards;
}

.step-list li:nth-child(1) { animation-delay: 0.7s; }
.step-list li:nth-child(2) { animation-delay: 0.9s; }
.step-list li:nth-child(3) { animation-delay: 1.1s; margin-bottom: 0; }

@keyframes stepIn {
  from { opacity: 0; transform: translateX(-14px); }
  to { opacity: 1; transform: translateX(0); }
}

.step-num {
  flex-shrink: 0;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.22);
  border: 1px solid rgba(255, 255, 255, 0.55);
  color: #eaf4ff;
  font-size: 14px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
}

.step-text {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.step-text strong {
  font-size: 14px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.94);
}

.step-text em {
  font-style: normal;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.62);
}

/* 表单区（左侧，半透明毛玻璃，微微透出背景图） */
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

.register-form {
  width: 100%;
  max-width: 360px;
}

.register-form .el-form-item {
  width: 100%;
  margin-bottom: 16px;
}

.register-form :deep(.el-form-item__content) {
  width: 100%;
}

.brand-mobile {
  display: none;
  justify-content: center;
  margin-bottom: 18px;
}

.brand-mobile .brand-badge {
  background: linear-gradient(135deg, #4aa3e8 0%, #1e6ac9 100%);
  border: none;
  width: 52px;
  height: 52px;
  border-radius: 15px;
  font-size: 27px;
  box-shadow: 0 8px 20px rgba(30, 120, 207, 0.38);
}

.form-title {
  margin: 0 0 8px;
  font-size: 25px;
  font-weight: 700;
  color: #0e2a52;
  letter-spacing: 2px;
}

.form-subtitle {
  margin: 0 0 22px;
  font-size: 13px;
  color: #3f6285;
}

/* 输入框精修 */
.register-form :deep(.el-input__wrapper) {
  border-radius: 10px;
  background: #f2f7fc;
  box-shadow: none !important;
  border: 1.5px solid transparent;
  padding: 1px 13px;
  transition: all 0.2s ease;
}

.register-form :deep(.el-input__wrapper:hover) {
  background: #eaf2fa;
}

.register-form :deep(.el-input__wrapper.is-focus) {
  background: #fff;
  border-color: #1e78cf;
  box-shadow: 0 0 0 3px rgba(30, 120, 207, 0.12) !important;
}

.register-form :deep(.el-input__prefix-inner) {
  color: #93a9c0;
  margin-right: 3px;
}

.register-form :deep(.el-input__inner) {
  color: #1f2d3d;
}

.register-form :deep(.el-input__inner::placeholder) {
  color: #a3b3c2;
}

/* 密码强度指示条 */
.strength-bar {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  margin: -8px 0 16px;
  padding: 0 2px;
  opacity: 0;
  transition: opacity 0.25s ease;
}

.strength-bar.show {
  opacity: 1;
}

.strength-track {
  flex: 1;
  height: 5px;
  border-radius: 3px;
  background: #e8f0ed;
  overflow: hidden;
}

.strength-fill {
  height: 100%;
  border-radius: 3px;
  transition: width 0.3s ease, background 0.3s ease;
  width: 0;
}

.strength-fill.weak {
  width: 33%;
  background: #f59e0b;
}

.strength-fill.medium {
  width: 66%;
  background: #3b82f6;
}

.strength-fill.strong {
  width: 100%;
  background: #1e78cf;
}

.strength-label {
  flex-shrink: 0;
  font-size: 12px;
  color: #8ba3ba;
}

.strength-label.weak { color: #d97706; }
.strength-label.medium { color: #2563eb; }
.strength-label.strong { color: #1e6ac9; }

/* 注册按钮（天蓝渐变，呼应背景的城市蓝天） */
.register-button {
  width: 100%;
  height: 45px;
  font-size: 15.5px;
  font-weight: 600;
  letter-spacing: 6px;
  border-radius: 10px;
  border: none;
  background: linear-gradient(135deg, #3b8fe0 0%, #1e6ac9 100%);
  box-shadow: 0 8px 20px rgba(30, 106, 201, 0.35);
  transition: transform 0.15s ease, box-shadow 0.2s ease, filter 0.2s ease;
}

.register-button:hover {
  filter: brightness(1.05);
  transform: translateY(-1px);
  box-shadow: 0 12px 26px rgba(30, 106, 201, 0.45);
}

.register-button:active {
  transform: translateY(0);
}

/* 底部链接 */
.form-links {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  width: 100%;
  margin-top: 4px;
  font-size: 13px;
  color: #76839a;
}

.form-links .link {
  color: #1e6ac9;
  text-decoration: none;
  font-weight: 500;
  transition: color 0.2s;
}

.form-links .link:hover {
  color: #3b8fe0;
}

.form-links .register-text span {
  color: #93a0b5;
  margin-right: 4px;
}

/* 页脚（背景下部为明亮水面，白色文字加阴影保证可读） */
.page-footer {
  position: relative;
  z-index: 2;
  margin-top: 22px;
  font-size: 12.5px;
  color: rgba(255, 255, 255, 0.95);
  text-shadow: 0 1px 4px rgba(13, 51, 96, 0.55);
  letter-spacing: 1px;
}

/* 响应式：小屏单栏 */
@media (max-width: 800px) {
  .register-shell {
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

  .form-links {
    justify-content: center;
  }
}

@media (max-width: 480px) {
  .form-panel {
    padding: 30px 24px;
  }
}
</style>

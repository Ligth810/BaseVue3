<template>
  <div class="forgot-page">
    <div class="forgot-card">
      <h2 class="forgot-title">忘记密码</h2>
      <el-tabs v-model="activeTab" stretch>
        <!-- 邮箱重置 -->
        <el-tab-pane label="邮箱重置" name="email">
          <el-form ref="emailFormRef" :model="emailForm" :rules="emailRules" size="large">
            <el-form-item prop="email">
              <el-input v-model="emailForm.email" placeholder="请输入绑定邮箱" :prefix-icon="Message" clearable />
            </el-form-item>
            <el-form-item prop="code">
              <div class="code-row">
                <el-input v-model="emailForm.code" placeholder="请输入邮箱验证码" :prefix-icon="Key" />
                <el-button class="code-btn" :disabled="emailCountdown > 0" @click="handleSendEmailCode">
                  {{ emailCountdown > 0 ? `${emailCountdown}s后重试` : '获取验证码' }}
                </el-button>
              </div>
            </el-form-item>
            <el-form-item prop="newPassword">
              <el-input v-model="emailForm.newPassword" type="password" placeholder="新密码（含大小写字母、数字和特殊字符）" :prefix-icon="Lock" show-password />
            </el-form-item>
            <el-form-item prop="confirmPassword">
              <el-input v-model="emailForm.confirmPassword" type="password" placeholder="确认新密码" :prefix-icon="Lock" show-password />
            </el-form-item>
            <el-form-item>
              <el-button class="submit-btn" type="primary" :loading="emailLoading" @click="handleEmailReset">重置密码</el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>

        <!-- 手机号重置 -->
        <el-tab-pane label="手机号重置" name="phone">
          <el-form ref="phoneFormRef" :model="phoneForm" :rules="phoneRules" size="large">
            <el-form-item prop="phone">
              <el-input v-model="phoneForm.phone" placeholder="请输入绑定手机号" :prefix-icon="Iphone" clearable />
            </el-form-item>
            <el-form-item prop="code">
              <div class="code-row">
                <el-input v-model="phoneForm.code" placeholder="请输入短信验证码" :prefix-icon="Key" />
                <el-button class="code-btn" :disabled="phoneCountdown > 0" @click="handleSendPhoneCode">
                  {{ phoneCountdown > 0 ? `${phoneCountdown}s后重试` : '获取验证码' }}
                </el-button>
              </div>
            </el-form-item>
            <el-form-item prop="newPassword">
              <el-input v-model="phoneForm.newPassword" type="password" placeholder="新密码（含大小写字母、数字和特殊字符）" :prefix-icon="Lock" show-password />
            </el-form-item>
            <el-form-item prop="confirmPassword">
              <el-input v-model="phoneForm.confirmPassword" type="password" placeholder="确认新密码" :prefix-icon="Lock" show-password />
            </el-form-item>
            <el-form-item>
              <el-button class="submit-btn" type="primary" :loading="phoneLoading" @click="handlePhoneReset">重置密码</el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>
      </el-tabs>

      <div class="forgot-links">
        <router-link to="/login">返回登录</router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Message, Key, Lock, Iphone } from '@element-plus/icons-vue'
import api from '@/api/api.auth'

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

// 发送短信验证码
const phoneCountdown = ref(0)
let phoneTimer = null
const handleSendPhoneCode = async () => {
  try {
    await phoneFormRef.value.validateField('phone')
  } catch {
    return
  }
  await api.sendSmsCode(phoneForm.phone)
  ElMessage.success('短信验证码已发送')
  phoneCountdown.value = 60
  phoneTimer = setInterval(() => {
    phoneCountdown.value--
    if (phoneCountdown.value <= 0) clearInterval(phoneTimer)
  }, 1000)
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
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  background: linear-gradient(135deg, #37474f 0%, #546e7a 50%, #90a4ae 100%);
}

.forgot-card {
  width: 420px;
  padding: 30px 32px 20px;
  background: #fff;
  border-radius: 10px;
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.2);
}

.forgot-title {
  margin-bottom: 20px;
  text-align: center;
  color: #303133;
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

.forgot-links {
  text-align: center;
  font-size: 13px;
}

.forgot-links a {
  color: #546e7a;
  text-decoration: none;
}
</style>

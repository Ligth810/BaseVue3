<template>
  <div class="page-container">
    <el-row :gutter="16">
      <!-- 左侧：头像与账号信息 -->
      <el-col :span="7">
        <el-card shadow="never" class="profile-card">
          <div class="avatar-block">
            <el-avatar :size="96" :src="userInfo.userPic || ''" class="avatar">
              <el-icon :size="40"><UserFilled /></el-icon>
            </el-avatar>
            <div class="username">{{ userInfo.username }}</div>
            <el-tag :type="role === 3 ? 'danger' : role === 2 ? 'warning' : 'info'" size="small">
              {{ userInfo.userTypeName || '普通用户' }}
            </el-tag>
          </div>
          <el-divider />
          <el-descriptions :column="1" size="small" class="info-list">
            <el-descriptions-item label="昵称">{{ userInfo.name || '-' }}</el-descriptions-item>
            <el-descriptions-item label="手机号">{{ userInfo.phone || '未绑定' }}</el-descriptions-item>
            <el-descriptions-item label="邮箱">{{ userInfo.email || '未绑定' }}</el-descriptions-item>
            <el-descriptions-item label="最后登录">{{ formatTime(userInfo.lastLoginTime) }}</el-descriptions-item>
          </el-descriptions>
          <el-divider />
          <div class="avatar-edit">
            <div class="avatar-edit-title">设置头像</div>
            <el-input v-model="avatarUrl" placeholder="输入头像图片URL" clearable size="small">
              <template #append>
                <el-button :loading="avatarLoading" @click="handleUpdateAvatar">保存</el-button>
              </template>
            </el-input>
          </div>
        </el-card>
      </el-col>

      <!-- 右侧：资料编辑与安全设置 -->
      <el-col :span="17">
        <el-card shadow="never">
          <el-tabs v-model="activeTab">
            <!-- 基本资料 -->
            <el-tab-pane label="基本资料" name="info">
              <el-form ref="infoFormRef" :model="infoForm" :rules="infoRules" label-width="90px" class="profile-form">
                <el-form-item label="昵称" prop="name">
                  <el-input v-model="infoForm.name" placeholder="2-10个字符" />
                </el-form-item>
                <el-form-item label="性别">
                  <el-radio-group v-model="infoForm.sex">
                    <el-radio :value="1">男</el-radio>
                    <el-radio :value="0">女</el-radio>
                    <el-radio :value="2">保密</el-radio>
                  </el-radio-group>
                </el-form-item>
                <el-form-item label="生日">
                  <el-date-picker v-model="infoForm.birthday" type="date" value-format="YYYY-MM-DD" placeholder="选择生日" />
                </el-form-item>
                <el-form-item label="地址">
                  <el-input v-model="infoForm.address" placeholder="请输入地址" />
                </el-form-item>
                <el-form-item label="个人介绍">
                  <el-input v-model="infoForm.presentation" type="textarea" :rows="4" placeholder="介绍一下自己吧" />
                </el-form-item>
                <el-form-item>
                  <el-button type="primary" :loading="infoLoading" @click="handleSaveInfo">保存修改</el-button>
                </el-form-item>
              </el-form>
            </el-tab-pane>

            <!-- 安全设置 -->
            <el-tab-pane label="安全设置" name="security">
              <!-- 修改密码 -->
              <div class="security-section">
                <div class="section-title">修改密码</div>
                <el-form ref="pwdFormRef" :model="pwdForm" :rules="pwdRules" label-width="90px" class="profile-form">
                  <el-form-item label="旧密码" prop="oldPassword">
                    <el-input v-model="pwdForm.oldPassword" type="password" show-password placeholder="请输入旧密码" />
                  </el-form-item>
                  <el-form-item label="新密码" prop="newPassword">
                    <el-input v-model="pwdForm.newPassword" type="password" show-password placeholder="8-20位含大小写字母、数字和特殊字符(@$!%*?&)" />
                  </el-form-item>
                  <el-form-item label="确认密码" prop="confirmPassword">
                    <el-input v-model="pwdForm.confirmPassword" type="password" show-password placeholder="请再次输入新密码" />
                  </el-form-item>
                  <el-form-item>
                    <el-button type="primary" :loading="pwdLoading" @click="handleChangePassword">修改密码</el-button>
                  </el-form-item>
                </el-form>
              </div>

              <el-divider />

              <!-- 手机绑定/解绑 -->
              <div class="security-section">
                <div class="section-title">手机绑定</div>
                <div class="phone-current">
                  当前手机号：
                  <span class="phone-value">{{ userInfo.phone || '未绑定' }}</span>
                </div>
                <el-form :model="phoneForm" label-width="90px" class="profile-form">
                  <el-form-item label="手机号">
                    <el-input v-model="phoneForm.phone" placeholder="请输入手机号" class="phone-input" />
                  </el-form-item>
                  <el-form-item label="验证码">
                    <div class="code-row">
                      <el-input v-model="phoneForm.code" placeholder="短信验证码" />
                      <el-button :disabled="codeCountdown > 0" @click="handleSendCode">
                        {{ codeCountdown > 0 ? `${codeCountdown}s 后重发` : '发送验证码' }}
                      </el-button>
                    </div>
                  </el-form-item>
                  <el-form-item>
                    <el-button type="primary" :loading="phoneLoading" @click="handleBindPhone">
                      {{ userInfo.phone ? '解绑手机号' : '绑定手机号' }}
                    </el-button>
                  </el-form-item>
                </el-form>
              </div>

              <el-divider />

              <!-- 账号注销 -->
              <div class="security-section">
                <div class="section-title danger-title">账号注销</div>
                <el-alert
                  title="注销后账号将被删除且不可恢复，请谨慎操作"
                  type="error"
                  show-icon
                  :closable="false"
                  class="danger-alert"
                />
                <el-form :model="deleteForm" label-width="90px" class="profile-form">
                  <el-form-item label="登录密码">
                    <el-input v-model="deleteForm.password" type="password" show-password placeholder="请输入登录密码" />
                  </el-form-item>
                  <el-form-item label="验证码">
                    <div class="code-row">
                      <el-input v-model="deleteForm.captcha" placeholder="图形验证码" />
                      <img v-if="picCode.url" :src="picCode.url" class="pic-code" title="点击刷新" @click="loadPicCode" />
                      <el-button v-else :loading="picCodeLoading" @click="loadPicCode">获取验证码</el-button>
                    </div>
                  </el-form-item>
                  <el-form-item>
                    <el-button type="danger" :loading="deleteLoading" @click="handleDeleteAccount">注销账号</el-button>
                  </el-form-item>
                </el-form>
              </div>
            </el-tab-pane>
          </el-tabs>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { UserFilled } from '@element-plus/icons-vue'
import api from '@/api/api.user'
import { fetchPicCode } from '@/api/api.captcha'
import { useUserStore, ROLE_SYSTEM_ADMIN, ROLE_SUPER_ADMIN } from '@/stores/user'

const router = useRouter()
const userStore = useUserStore()
const userInfo = ref({ ...userStore.userInfo })
const role = ref(userStore.role)

const activeTab = ref('info')

// 时间格式化
const formatTime = (time) => {
  if (!time) return '-'
  return new Date(time).toLocaleString('zh-CN', { hour12: false })
}

// ========== 头像 ==========
const avatarUrl = ref('')
const avatarLoading = ref(false)
const handleUpdateAvatar = async () => {
  const url = avatarUrl.value.trim()
  if (!url) {
    ElMessage.warning('请输入头像图片URL')
    return
  }
  avatarLoading.value = true
  try {
    await api.updateAvatar(url)
    ElMessage.success('头像更新成功')
    await refreshUserInfo()
    avatarUrl.value = ''
  } finally {
    avatarLoading.value = false
  }
}

// ========== 基本资料 ==========
const infoFormRef = ref(null)
const infoLoading = ref(false)
const infoForm = ref({
  name: '',
  sex: 1,
  birthday: null,
  address: '',
  presentation: ''
})
const infoRules = {
  name: [
    { required: true, message: '请输入昵称', trigger: 'blur' },
    { min: 2, max: 10, message: '昵称长度为2-10字符', trigger: 'blur' }
  ]
}

const handleSaveInfo = async () => {
  await infoFormRef.value.validate()
  infoLoading.value = true
  try {
    const res = await api.updateInfo(infoForm.value)
    ElMessage.success(res.msg || '保存成功')
    await refreshUserInfo()
  } finally {
    infoLoading.value = false
  }
}

// 回填资料表单
const fillInfoForm = () => {
  infoForm.value = {
    name: userInfo.value.name || '',
    sex: userInfo.value.sex ?? 1,
    birthday: userInfo.value.birthday || null,
    address: userInfo.value.address || '',
    presentation: userInfo.value.presentation || ''
  }
}

// 刷新用户信息（store + 页面）
const refreshUserInfo = async () => {
  const info = await userStore.loadUserInfo()
  userInfo.value = { ...info }
  role.value = userStore.role
  fillInfoForm()
}

// ========== 修改密码 ==========
const pwdFormRef = ref(null)
const pwdLoading = ref(false)
const pwdForm = ref({ oldPassword: '', newPassword: '', confirmPassword: '' })
const pwdRules = {
  oldPassword: [{ required: true, message: '请输入旧密码', trigger: 'blur' }],
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,20}$/, message: '8-20位，需包含大写字母、小写字母、数字和特殊字符(@$!%*?&)', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请再次输入新密码', trigger: 'blur' },
    {
      validator: (rule, value, callback) => {
        if (value !== pwdForm.value.newPassword) {
          callback(new Error('两次输入的密码不一致'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ]
}

const handleChangePassword = async () => {
  await pwdFormRef.value.validate()
  await ElMessageBox.confirm('修改密码后其他登录将被强制下线，确定修改吗？', '提示', { type: 'warning' })
  pwdLoading.value = true
  try {
    const res = await api.updatePassword(pwdForm.value)
    ElMessage.success(res.msg || '密码修改成功')
    pwdForm.value = { oldPassword: '', newPassword: '', confirmPassword: '' }
  } finally {
    pwdLoading.value = false
  }
}

// ========== 手机绑定/解绑 ==========
const phoneForm = ref({ phone: '', code: '' })
const phoneLoading = ref(false)
const codeCountdown = ref(0)
let codeTimer = null

// 发送短信验证码
const handleSendCode = async () => {
  const phone = phoneForm.value.phone.trim()
  if (!/^1[3-9]\d{9}$/.test(phone)) {
    ElMessage.warning('请输入正确的手机号')
    return
  }
  await api.sendSmsCode(phone)
  ElMessage.success('验证码已发送')
  codeCountdown.value = 60
  codeTimer = setInterval(() => {
    codeCountdown.value--
    if (codeCountdown.value <= 0) {
      clearInterval(codeTimer)
      codeTimer = null
    }
  }, 1000)
}

// 绑定/解绑手机号
const handleBindPhone = async () => {
  const isUnbind = !!userInfo.value.phone
  const phone = phoneForm.value.phone.trim()
  if (!phone) {
    ElMessage.warning('请输入手机号')
    return
  }
  if (!phoneForm.value.code.trim()) {
    ElMessage.warning('请输入验证码')
    return
  }
  await ElMessageBox.confirm(
    isUnbind ? `确定要解绑手机号「${userInfo.value.phone}」吗？解绑后无法使用短信登录。` : `确定要绑定手机号「${phone}」吗？`,
    '提示',
    { type: 'warning' }
  )
  phoneLoading.value = true
  try {
    const data = { phone, code: phoneForm.value.code.trim() }
    const res = isUnbind ? await api.unbindPhone(data) : await api.bindPhone(data)
    ElMessage.success(res.msg || '操作成功')
    phoneForm.value = { phone: '', code: '' }
    await refreshUserInfo()
  } finally {
    phoneLoading.value = false
  }
}

// ========== 账号注销 ==========
const picCode = ref({ url: '', captchaKey: '' })
const picCodeLoading = ref(false)
const deleteForm = ref({ password: '', captcha: '' })
const deleteLoading = ref(false)

// 加载图形验证码
const loadPicCode = async () => {
  picCodeLoading.value = true
  try {
    picCode.value = await fetchPicCode()
  } finally {
    picCodeLoading.value = false
  }
}

// 注销账号
const handleDeleteAccount = async () => {
  if (!deleteForm.value.password) {
    ElMessage.warning('请输入登录密码')
    return
  }
  if (!deleteForm.value.captcha) {
    ElMessage.warning('请输入图形验证码')
    return
  }
  await ElMessageBox.confirm(
    '注销后账号将被删除且不可恢复，确定要注销账号吗？',
    '账号注销警告',
    { type: 'error', confirmButtonText: '确认注销', confirmButtonClass: 'el-button--danger' }
  )
  deleteLoading.value = true
  try {
    const res = await api.deleteByPassword(
      { password: deleteForm.value.password, captcha: deleteForm.value.captcha, captchaKey: picCode.value.captchaKey },
      userStore.token
    )
    ElMessage.success(res.msg || '账号已注销')
    userStore.clearLogin()
    router.push('/login')
  } finally {
    deleteLoading.value = false
  }
}

onMounted(async () => {
  await refreshUserInfo()
  loadPicCode()
})

onUnmounted(() => {
  if (codeTimer) clearInterval(codeTimer)
})
</script>

<style scoped>
.page-container {
  padding: 16px;
}

.profile-card {
  text-align: center;
}

.avatar-block {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding: 8px 0;
}

.username {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.info-list {
  text-align: left;
}

.avatar-edit {
  text-align: left;
}

.avatar-edit-title {
  font-size: 13px;
  color: #909399;
  margin-bottom: 8px;
}

.profile-form {
  max-width: 460px;
}

.security-section {
  padding-top: 4px;
}

.section-title {
  font-size: 15px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 14px;
}

.danger-title {
  color: #f56c6c;
}

.danger-alert {
  margin-bottom: 16px;
  max-width: 460px;
}

.phone-current {
  font-size: 13px;
  color: #909399;
  margin-bottom: 14px;
}

.phone-value {
  color: #303133;
  font-weight: 500;
}

.code-row {
  display: flex;
  gap: 10px;
  width: 100%;
}

.code-row .el-input {
  flex: 1;
}

.pic-code {
  height: 32px;
  cursor: pointer;
  border-radius: 4px;
}

.phone-input {
  max-width: 360px;
}
</style>

<template>
  <div class="page-container">
    <el-row :gutter="16">
      <!-- 左侧：头像与账号信息 -->
      <el-col :span="7">
        <el-card shadow="never" class="profile-card">
          <div class="avatar-block">
            <el-upload
              class="avatar-uploader"
              accept="image/*"
              :show-file-list="false"
              :http-request="handleAvatarUpload"
            >
              <div class="avatar-wrap">
                <el-avatar :size="96" :src="userInfo.userPic || ''" class="avatar">
                  <el-icon :size="40"><UserFilled /></el-icon>
                </el-avatar>
                <div class="avatar-mask">
                  <el-icon :size="18"><Camera /></el-icon>
                  <span>更换头像</span>
                </div>
              </div>
            </el-upload>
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
        </el-card>
      </el-col>

      <!-- 右侧：个人信息 / 重置密码 / 账号注销 -->
      <el-col :span="17">
        <el-card shadow="never">
          <el-tabs v-model="activeTab">
            <!-- 个人信息 -->
            <el-tab-pane label="个人信息" name="info">
              <el-form ref="infoFormRef" :model="infoForm" :rules="infoRules" label-width="90px" class="profile-form">
                <el-form-item label="用户名">
                  <el-input :value="userInfo.username" disabled />
                </el-form-item>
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

            <!-- 账号安全：邮箱 / 手机号 / 重置密码 -->
            <el-tab-pane label="账号安全" name="security">
              <!-- 邮箱绑定/解绑 -->
              <div class="security-section">
                <div class="section-title">邮箱</div>
                <div class="account-row">
                  <span class="account-label">当前邮箱：</span>
                  <span class="account-value">{{ userInfo.email || '未绑定' }}</span>
                  <el-button type="primary" size="small" class="account-btn" @click="openBindDialog('email')">
                    {{ userInfo.email ? '解绑邮箱' : '绑定邮箱' }}
                  </el-button>
                </div>
              </div>

              <el-divider />

              <!-- 手机绑定/解绑 -->
              <div class="security-section">
                <div class="section-title">手机号</div>
                <div class="account-row">
                  <span class="account-label">当前手机号：</span>
                  <span class="account-value">{{ userInfo.phone || '未绑定' }}</span>
                  <el-button type="primary" size="small" class="account-btn" @click="openBindDialog('phone')">
                    {{ userInfo.phone ? '解绑手机号' : '绑定手机号' }}
                  </el-button>
                </div>
              </div>

              <el-divider />

              <!-- 重置密码 -->
              <div class="security-section">
                <div class="section-title">重置密码</div>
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
            </el-tab-pane>

            <!-- 账号注销 -->
            <el-tab-pane label="账号注销" name="delete">
              <el-alert
                title="账号注销为高危操作，注销后您的所有个人数据将被永久删除且无法恢复，请谨慎操作！"
                type="error"
                show-icon
                :closable="false"
                class="danger-alert"
              />
              <el-tabs v-model="deleteTab" type="card" class="delete-tabs">
                <!-- 密码注销：登录密码 + 图形验证码 -->
                <el-tab-pane label="密码注销" name="byPassword">
                  <el-form ref="pwdDeleteFormRef" :model="pwdDeleteForm" :rules="pwdDeleteRules" label-width="100px" class="profile-form">
                    <el-form-item label="用户名">
                      <el-input :value="userInfo.username" disabled />
                    </el-form-item>
                    <el-form-item label="登录密码" prop="password">
                      <el-input v-model="pwdDeleteForm.password" type="password" show-password placeholder="请输入登录密码" />
                    </el-form-item>
                    <el-form-item label="图形验证码" prop="captcha">
                      <div class="code-row">
                        <el-input v-model="pwdDeleteForm.captcha" placeholder="请输入验证码" />
                        <img v-if="picCode.url" :src="picCode.url" class="pic-code" title="点击刷新" @click="loadPicCode" />
                        <el-button v-else :loading="picCodeLoading" @click="loadPicCode">获取验证码</el-button>
                      </div>
                    </el-form-item>
                    <el-form-item>
                      <el-button type="danger" :loading="pwdDeleteLoading" @click="handleDeleteByPassword">注销账号</el-button>
                    </el-form-item>
                  </el-form>
                </el-tab-pane>

                <!-- 手机号注销：短信验证码 -->
                <el-tab-pane label="手机号注销" name="byPhone">
                  <el-form ref="phoneDeleteFormRef" :model="phoneDeleteForm" :rules="phoneDeleteRules" label-width="100px" class="profile-form">
                    <el-form-item label="手机号" prop="phone">
                      <div class="code-row">
                        <el-input v-model="phoneDeleteForm.phone" placeholder="请输入绑定手机号" />
                        <el-button :disabled="deleteCodeCountdown > 0" @click="handleSendDeleteCode">
                          {{ deleteCodeCountdown > 0 ? `${deleteCodeCountdown}s 后重发` : '获取验证码' }}
                        </el-button>
                      </div>
                    </el-form-item>
                    <el-form-item label="短信验证码" prop="captcha">
                      <el-input v-model="phoneDeleteForm.captcha" placeholder="请输入短信验证码" />
                    </el-form-item>
                    <el-form-item>
                      <el-button type="danger" :loading="phoneDeleteLoading" @click="handleDeleteByPhone">注销账号</el-button>
                    </el-form-item>
                  </el-form>
                </el-tab-pane>
              </el-tabs>
            </el-tab-pane>
          </el-tabs>
        </el-card>
      </el-col>
    </el-row>

    <!-- 邮箱/手机号 绑定/解绑弹窗 -->
    <el-dialog v-model="bindDialogVisible" :title="bindDialogTitle" width="440px" destroy-on-close @closed="resetBindDialog">
      <el-form label-width="80px" @submit.prevent>
        <!-- 仅绑定时需要输入邮箱/手机号，解绑直接发送到当前绑定账号 -->
        <el-form-item v-if="!isUnbindMode" :label="bindDialogType === 'email' ? '邮箱' : '手机号'">
          <el-input
            v-model="bindForm.account"
            :placeholder="bindDialogType === 'email' ? '请输入要绑定的邮箱' : '请输入要绑定的手机号'"
            clearable
          />
        </el-form-item>
        <el-form-item label="验证码">
          <div class="code-row">
            <el-input v-model="bindForm.code" placeholder="请输入验证码" clearable />
            <el-button :disabled="bindCodeCountdown > 0" @click="handleSendBindCode">
              {{ bindCodeCountdown > 0 ? `${bindCodeCountdown}s 后重发` : '发送验证码' }}
            </el-button>
          </div>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="bindDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="bindSubmitting" @click="handleBindConfirm">{{ bindDialogTitle }}</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { UserFilled, Camera } from '@element-plus/icons-vue'
import api from '@/api/api.user'
import authApi from '@/api/api.auth'
import { uploadFile } from '@/api/api.upload'
import { fetchPicCode } from '@/api/api.captcha'
import { useUserStore, ROLE_SYSTEM_ADMIN, ROLE_SUPER_ADMIN } from '@/stores/user'

const router = useRouter()
const userStore = useUserStore()
const userInfo = ref({ ...userStore.userInfo })
const role = ref(userStore.role)

const activeTab = ref('info')
const deleteTab = ref('byPassword')

// 时间格式化
const formatTime = (time) => {
  if (!time) return '-'
  return new Date(time).toLocaleString('zh-CN', { hour12: false })
}

// ========== 头像上传（FileUploadController /upload/upload） ==========
const avatarUploading = ref(false)
const handleAvatarUpload = async ({ file }) => {
  if (!file.type.startsWith('image/')) {
    ElMessage.warning('请选择图片文件')
    return
  }
  if (file.size > 5 * 1024 * 1024) {
    ElMessage.warning('图片大小不能超过 5MB')
    return
  }
  avatarUploading.value = true
  try {
    const res = await uploadFile(file)
    // 后端上传接口把文件地址放在 msg 字段（data 为 null）
    const url = res.msg
    if (!url) {
      ElMessage.error('上传失败，未返回图片地址')
      return
    }
    // 上传成功先本地预览，不等入库
    userInfo.value.userPic = url
    try {
      // /user/updateAvatar 仅负责把头像地址入库（落库）
      await api.updateAvatar(url)
      ElMessage.success('头像更新成功')
      await refreshUserInfo()
    } catch (e) {
      // 入库失败时回退为服务端数据
      await refreshUserInfo()
      throw e
    }
  } finally {
    avatarUploading.value = false
  }
}

// ========== 个人信息 ==========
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

// ========== 邮箱/手机号 绑定/解绑弹窗 ==========
const bindDialogVisible = ref(false)
const bindDialogType = ref('email') // 'email' | 'phone'
const bindForm = ref({ account: '', code: '' })
const bindSubmitting = ref(false)
const bindCodeCountdown = ref(0)
let bindCodeTimer = null

// 是否为解绑模式：按当前绑定情况动态决定
const isUnbindMode = computed(() =>
  bindDialogType.value === 'email' ? !!userInfo.value.email : !!userInfo.value.phone
)

// 弹窗标题/确定按钮文案：绑定邮箱 / 解绑邮箱 / 绑定手机号 / 解绑手机号
const bindDialogTitle = computed(() => {
  const noun = bindDialogType.value === 'email' ? '邮箱' : '手机号'
  return `${isUnbindMode.value ? '解绑' : '绑定'}${noun}`
})

const openBindDialog = (type) => {
  bindDialogType.value = type
  bindForm.value = { account: '', code: '' }
  bindDialogVisible.value = true
}

const resetBindDialog = () => {
  if (bindCodeTimer) {
    clearInterval(bindCodeTimer)
    bindCodeTimer = null
  }
  bindCodeCountdown.value = 0
  bindSubmitting.value = false
}

// 弹窗内发送验证码：解绑时发送到当前绑定账号，绑定时发送到输入的账号
const handleSendBindCode = async () => {
  const type = bindDialogType.value
  const isUnbind = isUnbindMode.value
  const account = isUnbind
    ? (type === 'email' ? userInfo.value.email : userInfo.value.phone)
    : bindForm.value.account.trim()
  if (type === 'email') {
    if (!isUnbind) {
      if (!account) {
        ElMessage.warning('请输入要绑定的邮箱')
        return
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(account)) {
        ElMessage.warning('邮箱格式不正确')
        return
      }
    }
    await authApi.sendEmailCode(account)
  } else {
    if (!isUnbind) {
      if (!account) {
        ElMessage.warning('请输入要绑定的手机号')
        return
      }
      if (!/^1[3-9]\d{9}$/.test(account)) {
        ElMessage.warning('手机号格式不正确')
        return
      }
    }
    await api.sendSmsCode(account)
  }
  ElMessage.success('验证码已发送，请注意查收')
  bindCodeCountdown.value = 60
  bindCodeTimer = setInterval(() => {
    bindCodeCountdown.value--
    if (bindCodeCountdown.value <= 0) {
      clearInterval(bindCodeTimer)
      bindCodeTimer = null
    }
  }, 1000)
}

// 弹窗确定：绑定/解绑
const handleBindConfirm = async () => {
  const type = bindDialogType.value
  const isUnbind = isUnbindMode.value
  const code = bindForm.value.code.trim()
  if (!isUnbind && !bindForm.value.account.trim()) {
    ElMessage.warning(type === 'email' ? '请输入要绑定的邮箱' : '请输入要绑定的手机号')
    return
  }
  if (!code) {
    ElMessage.warning('请输入验证码')
    return
  }
  const account = isUnbind
    ? (type === 'email' ? userInfo.value.email : userInfo.value.phone)
    : bindForm.value.account.trim()
  await ElMessageBox.confirm(
    `确定要${bindDialogTitle.value}「${account}」吗？`,
    '提示',
    { type: 'warning' }
  )
  bindSubmitting.value = true
  try {
    const data = type === 'email' ? { email: account, code } : { phone: account, code }
    const res = type === 'email'
      ? (isUnbind ? await api.deleteEmail(data) : await api.changeEmail(data))
      : (isUnbind ? await api.unbindPhone(data) : await api.bindPhone(data))
    ElMessage.success(res.msg || '操作成功')
    bindDialogVisible.value = false
    await refreshUserInfo()
  } finally {
    bindSubmitting.value = false
  }
}

// ========== 重置密码 ==========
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
    ElMessage.success(res.msg || '密码修改成功，请重新登录')
    // 密码修改成功后强制返回登录页重新登录
    userStore.clearLogin()
    router.push('/login')
  } finally {
    pwdLoading.value = false
  }
}

// ========== 账号注销 ==========
// 密码注销：登录密码 + 图形验证码（captchaKey）
const picCode = ref({ url: '', captchaKey: '' })
const picCodeLoading = ref(false)
const pwdDeleteFormRef = ref(null)
const pwdDeleteForm = ref({ password: '', captcha: '' })
const pwdDeleteRules = {
  password: [{ required: true, message: '请输入登录密码', trigger: 'blur' }],
  captcha: [{ required: true, message: '请输入图形验证码', trigger: 'blur' }]
}
const pwdDeleteLoading = ref(false)

// 加载图形验证码
const loadPicCode = async () => {
  picCodeLoading.value = true
  try {
    picCode.value = await fetchPicCode()
  } finally {
    picCodeLoading.value = false
  }
}

// 手机号注销：短信验证码
const phoneDeleteFormRef = ref(null)
const phoneDeleteForm = ref({ phone: '', captcha: '' })
const phoneDeleteRules = {
  phone: [
    { required: true, message: '请输入绑定手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '手机号格式不正确', trigger: 'blur' }
  ],
  captcha: [{ required: true, message: '请输入短信验证码', trigger: 'blur' }]
}
const phoneDeleteLoading = ref(false)
const deleteCodeCountdown = ref(0)
let deleteCodeTimer = null

// 发送注销短信验证码
const handleSendDeleteCode = async () => {
  try {
    await phoneDeleteFormRef.value.validateField('phone')
  } catch {
    return
  }
  await api.sendSmsCode(phoneDeleteForm.value.phone.trim())
  ElMessage.success('短信验证码已发送')
  deleteCodeCountdown.value = 60
  deleteCodeTimer = setInterval(() => {
    deleteCodeCountdown.value--
    if (deleteCodeCountdown.value <= 0) {
      clearInterval(deleteCodeTimer)
      deleteCodeTimer = null
    }
  }, 1000)
}

// 注销后清理登录状态并跳转登录页
const afterDelete = (msg) => {
  userStore.clearLogin()
  ElMessage.success(msg || '账号已注销')
  router.push('/login')
}

// 密码注销提交
const handleDeleteByPassword = async () => {
  await pwdDeleteFormRef.value.validate()
  await ElMessageBox.confirm(
    '注销账号后所有数据将不可恢复，确定要注销吗？',
    '高危操作提醒',
    { type: 'error', confirmButtonText: '确认注销', confirmButtonClass: 'el-button--danger' }
  )
  pwdDeleteLoading.value = true
  try {
    const res = await api.deleteByPassword(
      {
        password: pwdDeleteForm.value.password,
        captcha: pwdDeleteForm.value.captcha,
        captchaKey: picCode.value.captchaKey
      },
      userStore.token
    )
    afterDelete(res.msg)
  } catch (e) {
    // 注销失败刷新图形验证码并清空输入
    loadPicCode()
    pwdDeleteForm.value.captcha = ''
    throw e
  } finally {
    pwdDeleteLoading.value = false
  }
}

// 手机号注销提交
const handleDeleteByPhone = async () => {
  await phoneDeleteFormRef.value.validate()
  await ElMessageBox.confirm(
    '注销账号后所有数据将不可恢复，确定要注销吗？',
    '高危操作提醒',
    { type: 'error', confirmButtonText: '确认注销', confirmButtonClass: 'el-button--danger' }
  )
  phoneDeleteLoading.value = true
  try {
    const res = await api.deleteByPhone(
      { phone: phoneDeleteForm.value.phone.trim(), captcha: phoneDeleteForm.value.captcha },
      userStore.token
    )
    afterDelete(res.msg)
  } finally {
    phoneDeleteLoading.value = false
  }
}

onMounted(async () => {
  await refreshUserInfo()
  loadPicCode()
})

onUnmounted(() => {
  if (bindCodeTimer) clearInterval(bindCodeTimer)
  if (deleteCodeTimer) clearInterval(deleteCodeTimer)
})
</script>

<style scoped>
.page-container {
  padding: 16px;
}

.profile-card {
  text-align: center;
}

.avatar-uploader {
  display: inline-block;
}

.avatar-wrap {
  position: relative;
  width: 96px;
  height: 96px;
  border-radius: 50%;
  overflow: hidden;
  cursor: pointer;
}

.avatar-mask {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  font-size: 12px;
  color: #fff;
  background: rgba(0, 0, 0, 0.45);
  opacity: 0;
  transition: opacity 0.2s;
}

.avatar-wrap:hover .avatar-mask {
  opacity: 1;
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

.danger-alert {
  margin-bottom: 16px;
  max-width: 460px;
}

.delete-tabs :deep(.el-tabs__nav) {
  margin-bottom: 16px;
}

.account-row {
  display: flex;
  align-items: center;
  gap: 10px;
}

.account-label {
  font-size: 13px;
  color: #909399;
}

.account-value {
  font-size: 13px;
  color: #303133;
  font-weight: 500;
}

.account-btn {
  margin-left: 4px;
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
</style>

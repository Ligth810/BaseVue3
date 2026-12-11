<template>
  <div class="page-container">
    <el-card shadow="never">
      <!-- 搜索区 -->
      <div class="toolbar">
        <el-input
          v-model="searchForm.keyword"
          placeholder="用户名 / 昵称 / 手机号 / 邮箱"
          clearable
          class="keyword-input"
          @keyup.enter="handleSearch"
        />
        <el-select v-model="searchForm.sex" placeholder="性别" clearable class="sex-select">
          <el-option label="男" :value="1" />
          <el-option label="女" :value="0" />
          <el-option label="保密" :value="2" />
        </el-select>
        <el-button type="primary" :icon="Search" @click="handleSearch">搜索</el-button>
        <el-button :icon="Refresh" @click="handleReset">重置</el-button>
        <div class="toolbar-right">
          <el-button type="success" :icon="Plus" @click="openAddDialog">新增用户</el-button>
          <el-button type="warning" :icon="Download" :loading="exportLoading" @click="handleExport">导出</el-button>
          <el-button type="danger" :icon="Delete" :disabled="selectedIds.length === 0" @click="handleBatchDelete">批量删除</el-button>
        </div>
      </div>

      <!-- 用户表格 -->
      <el-table
        ref="tableRef"
        v-loading="loading"
        :data="userList"
        stripe
        border
        :fit="false"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="45" fixed="left" :resizable="false" />
        <el-table-column prop="id" label="ID" :width="cw.id" fixed="left" :resizable="false" />
        <el-table-column prop="username" label="用户名" :width="cw.username" show-overflow-tooltip fixed="left" :resizable="false" />
        <el-table-column prop="name" label="昵称" :width="cw.name" show-overflow-tooltip :resizable="false" />
        <el-table-column prop="userTypeName" label="用户类型" :width="cw.userTypeName" :resizable="false">
          <template #default="{ row }">
            <el-tag :type="typeTagColor(row.userTypeDm)" size="small">{{ row.userTypeName || '普通用户' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="性别" :width="cw.sex" :resizable="false">
          <template #default="{ row }">{{ formatSex(row.sex) }}</template>
        </el-table-column>
        <el-table-column prop="phone" label="手机号" :width="cw.phone" :resizable="false" />
        <el-table-column prop="email" label="邮箱" :width="cw.email" show-overflow-tooltip :resizable="false" />
        <el-table-column label="状态" :width="cw.disable" :resizable="false">
          <template #default="{ row }">
            <el-tag :type="row.disable === 1 ? 'danger' : 'success'" size="small">
              {{ row.disable === 1 ? '已禁用' : '正常' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="lastLoginTime" label="最后登录时间" :width="cw.lastLoginTime" :resizable="false" />
        <el-table-column label="操作" :width="cw.operate" :resizable="false">
          <template #default="{ row }">
            <template v-if="canOperate(row)">
              <el-button link type="warning" size="small" @click="handleKickout(row)">踢下线</el-button>
              <el-button
                link
                :type="row.disable === 1 ? 'success' : 'warning'"
                size="small"
                @click="handleToggleStatus(row)"
              >{{ row.disable === 1 ? '启用' : '禁用' }}</el-button>
              <el-button link type="danger" size="small" @click="handleDelete(row)">删除</el-button>
            </template>
          </template>
        </el-table-column>
        <el-table-column label="密码操作" :width="cw.password" :resizable="false">
          <template #default="{ row }">
            <template v-if="canOperate(row)">
              <el-button link type="primary" size="small" @click="handleResetLoginFailure(row)">清除限制</el-button>
              <el-button v-if="isSuperAdmin" link type="primary" size="small" @click="handleResetPassword(row)">重置密码</el-button>
            </template>
          </template>
        </el-table-column>
        <el-table-column v-if="isSuperAdmin" label="管理员" :width="cw.admin" :resizable="false">
          <template #default="{ row }">
            <el-button
              v-if="isSuperAdmin && canOperate(row)"
              link
              :type="row.userTypeDm === 2 ? 'info' : 'success'"
              size="small"
              @click="handleToggleAdmin(row)"
            >{{ row.userTypeDm === 2 ? '撤销管理员' : '设为管理员' }}</el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-wrap">
        <el-pagination
          v-model:current-page="pageNum"
          v-model:page-size="pageSize"
          :total="total"
          :page-sizes="[10, 20, 50]"
          layout="total, sizes, prev, pager, next, jumper"
          @change="fetchUserList"
        />
      </div>
    </el-card>

    <!-- 新增用户弹窗 -->
    <el-dialog v-model="addVisible" title="新增用户" width="520px" destroy-on-close>
      <el-form ref="addFormRef" :model="addForm" :rules="addRules" label-width="90px">
        <el-form-item label="用户名" prop="username">
          <el-input v-model="addForm.username" placeholder="6-10位字母、数字或特殊字符" />
        </el-form-item>
        <el-form-item label="昵称" prop="name">
          <el-input v-model="addForm.name" placeholder="2-10个字符" />
        </el-form-item>
        <el-form-item label="密码" prop="password">
          <el-input v-model="addForm.password" type="password" show-password placeholder="8-20位含大小写字母、数字和特殊字符(@$!%*?&)" />
        </el-form-item>
        <el-form-item label="性别">
          <el-radio-group v-model="addForm.sex">
            <el-radio :value="1">男</el-radio>
            <el-radio :value="0">女</el-radio>
            <el-radio :value="2">保密</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="生日">
          <el-date-picker v-model="addForm.birthday" type="date" value-format="YYYY-MM-DD" placeholder="选择生日" class="full-width" />
        </el-form-item>
        <el-form-item label="地址">
          <el-input v-model="addForm.address" placeholder="请输入地址" />
        </el-form-item>
        <el-form-item label="个人介绍">
          <el-input v-model="addForm.presentation" type="textarea" :rows="2" placeholder="请输入个人介绍" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="addVisible = false">取消</el-button>
        <el-button type="primary" :loading="addLoading" @click="handleAdd">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onBeforeUnmount } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, Plus, Delete, Download } from '@element-plus/icons-vue'
import api from '@/api/api.user'
import { useUserStore, ROLE_SYSTEM_ADMIN, ROLE_SUPER_ADMIN } from '@/stores/user'

const userStore = useUserStore()
const isSuperAdmin = computed(() => userStore.role === ROLE_SUPER_ADMIN)

const userList = ref([])
const selectedIds = ref([])
const loading = ref(false)
const total = ref(0)
const pageNum = ref(1)
const pageSize = ref(10)

const searchForm = ref({ keyword: '', sex: null })

// ========== 列宽实时拖拽 ==========
// 响应式列宽，拖动时逐像素更新，单元格内容（含省略号截断的文本）实时跟随展开
const tableRef = ref(null)
const cw = reactive({
  id: 200,
  username: 120,
  name: 110,
  userTypeName: 110,
  sex: 70,
  phone: 130,
  email: 170,
  disable: 90,
  lastLoginTime: 170,
  operate: 200,
  password: 180,
  admin: 150
})

// 表头文本 → 列宽 key 映射（仅选择框列不可拖）
const colKeyMap = {
  'ID': 'id',
  '用户名': 'username',
  '昵称': 'name',
  '用户类型': 'userTypeName',
  '性别': 'sex',
  '手机号': 'phone',
  '邮箱': 'email',
  '状态': 'disable',
  '最后登录时间': 'lastLoginTime',
  '操作': 'operate',
  '密码操作': 'password',
  '管理员': 'admin'
}

const MIN_COL_WIDTH = 60

// 拖拽状态（mousedown 时创建，mouseup 时清理）
let dragState = null

const handleHeaderMouseMove = (e) => {
  const th = e.target.closest('th')
  // 在表头单元格右缘 8px 内显示拖拽光标
  if (th) {
    const rect = th.getBoundingClientRect()
    e.target.style.cursor = rect.right - e.clientX <= 8 ? 'col-resize' : ''
  }
}

const handleHeaderMouseDown = (e) => {
  const th = e.target.closest('th')
  if (!th) return
  const rect = th.getBoundingClientRect()
  // 仅右缘 8px 区域触发拖拽
  if (rect.right - e.clientX > 8) return
  const key = colKeyMap[th.textContent.trim()]
  if (!key) return
  e.preventDefault()
  dragState = { key, startX: e.clientX, startWidth: cw[key] }
  document.body.style.cursor = 'col-resize'
  document.body.style.userSelect = 'none'

  // 表格元素默认 width:100%，列总宽不足容器时多余空间按比例均摊，
  // 拖大一列会挤压其他列。将表格总宽锁定为各列宽度之和，拖动时只影响当前列
  const tableEls = tableRef.value.$el.querySelectorAll('table')
  const syncTableWidth = () => {
    const headerTable = tableEls[0]
    if (!headerTable) return
    const total = Array.from(headerTable.querySelectorAll('col')).reduce((sum, col) => sum + (parseFloat(col.style.width) || 0), 0)
    tableEls.forEach((t) => { t.style.width = `${total}px` })
  }

  const onMove = (ev) => {
    if (!dragState) return
    cw[dragState.key] = Math.max(MIN_COL_WIDTH, dragState.startWidth + (ev.clientX - dragState.startX))
    requestAnimationFrame(syncTableWidth)
  }
  const onUp = () => {
    dragState = null
    syncTableWidth()
    document.body.style.cursor = ''
    document.body.style.userSelect = ''
    document.removeEventListener('mousemove', onMove)
    document.removeEventListener('mouseup', onUp)
  }
  document.addEventListener('mousemove', onMove)
  document.addEventListener('mouseup', onUp)
}

onMounted(() => {
  const wrap = tableRef.value?.$el
  if (!wrap) return
  wrap.addEventListener('mousemove', handleHeaderMouseMove)
  wrap.addEventListener('mousedown', handleHeaderMouseDown)
})

onBeforeUnmount(() => {
  const wrap = tableRef.value?.$el
  if (wrap) {
    wrap.removeEventListener('mousemove', handleHeaderMouseMove)
    wrap.removeEventListener('mousedown', handleHeaderMouseDown)
  }
  document.body.style.cursor = ''
  document.body.style.userSelect = ''
})


// 构建查询参数
const buildParams = () => {
  const params = {
    pageNum: pageNum.value,
    pageSize: pageSize.value,
    keyword: searchForm.value.keyword || undefined
  }
  if (searchForm.value.sex !== null && searchForm.value.sex !== undefined && searchForm.value.sex !== '') {
    params.sex = searchForm.value.sex
  }
  return params
}

// 查询用户列表
const fetchUserList = async () => {
  loading.value = true
  try {
    const res = await api.getUserList(buildParams())
    userList.value = res.data?.records || []
    total.value = res.data?.total || 0
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pageNum.value = 1
  fetchUserList()
}

const handleReset = () => {
  searchForm.value = { keyword: '', sex: null }
  pageNum.value = 1
  fetchUserList()
}

// 多选变化
const handleSelectionChange = (selection) => {
  selectedIds.value = selection.map(item => item.id)
}

// 是否可操作目标用户：操作者角色必须高于目标角色
const canOperate = (row) => userStore.role > row.userTypeDm

// 性别显示
const formatSex = (sex) => {
  if (sex === 1) return '男'
  if (sex === 0) return '女'
  if (sex === 2) return '保密'
  return '-'
}

// 用户类型标签颜色
const typeTagColor = (userTypeDm) => {
  if (userTypeDm === ROLE_SUPER_ADMIN) return 'danger'
  if (userTypeDm === ROLE_SYSTEM_ADMIN) return 'warning'
  return 'info'
}

// 禁用/启用
const handleToggleStatus = async (row) => {
  const action = row.disable === 1 ? '启用' : '禁用'
  await ElMessageBox.confirm(`确定要${action}用户「${row.username}」吗？`, '提示', { type: 'warning' })
  const res = row.disable === 1 ? await api.cancelDisableUser(row.id) : await api.disableUser(row.id)
  ElMessage.success(res.msg || '操作成功')
  fetchUserList()
}

// 踢用户下线
const handleKickout = async (row) => {
  await ElMessageBox.confirm(
    `确定要将用户「${row.username}」踢下线吗？该用户的登录会话将被强制注销。`,
    '踢下线确认',
    { type: 'warning' }
  )
  const res = await api.kickoutUser(row.username)
  ElMessage.success(res.msg || '已踢下线')
}

// 删除用户（管理员：移入回收站）
const handleDelete = async (row) => {
  await ElMessageBox.confirm(
    `确定要删除用户「${row.username}」吗？删除后将移入回收站。`,
    '警告',
    { type: 'warning' }
  )
  const res = await api.deleteUser(row.id)
  ElMessage.success(res.msg || '删除成功')
  fetchUserList()
}

// 批量删除
const handleBatchDelete = async () => {
  if (selectedIds.value.length === 0) {
    ElMessage.warning('请先选择要删除的用户')
    return
  }
  await ElMessageBox.confirm(
    `确定要删除选中的 ${selectedIds.value.length} 个用户吗？删除后将移入回收站。`,
    '批量删除确认',
    { type: 'warning' }
  )
  const res = await api.deleteUsers(selectedIds.value)
  ElMessage.success(res.msg || '删除成功')
  fetchUserList()
}

// 清除登录失败限制
const handleResetLoginFailure = async (row) => {
  const res = await api.resetLoginFailure(row.username)
  ElMessage.success(res.msg || '已清除登录限制')
}

// 重置用户密码
const handleResetPassword = async (row) => {
  await ElMessageBox.confirm(
    `确定要重置用户「${row.username}」的密码吗？重置后请通知用户及时修改密码。`,
    '重置密码确认',
    { type: 'warning' }
  )
  const res = await api.resetUserPassword(row.username)
  ElMessage.success(res.msg || '重置成功')
}

// 设置/撤销系统管理员（仅超管）
const handleToggleAdmin = async (row) => {
  const isRevoke = row.userTypeDm === ROLE_SYSTEM_ADMIN
  const action = isRevoke ? '撤销系统管理员' : '设为系统管理员'
  await ElMessageBox.confirm(`确定要将用户「${row.username}」${action}吗？`, '提示', { type: 'warning' })
  const res = isRevoke ? await api.removeSystemAdmin(row.id) : await api.addSystemAdmin(row.id)
  ElMessage.success(res.msg || '操作成功')
  fetchUserList()
}

// 导出用户列表 CSV
const exportLoading = ref(false)
const handleExport = async () => {
  exportLoading.value = true
  try {
    const params = buildParams()
    delete params.pageNum
    delete params.pageSize
    const res = await api.exportUserList(params)
    const blob = new Blob([res.data], { type: 'text/csv;charset=utf-8' })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    // 解析后端返回的文件名（filename*=utf-8''格式）
    let filename = '用户列表.csv'
    const contentDisposition = res.headers['content-disposition']
    if (contentDisposition) {
      const match = contentDisposition.match(/filename\*=utf-8''([^;]+)/)
      if (match) filename = decodeURIComponent(match[1])
    }
    link.download = filename
    link.click()
    window.URL.revokeObjectURL(url)
    ElMessage.success('导出成功')
  } finally {
    exportLoading.value = false
  }
}

// 新增用户
const addVisible = ref(false)
const addLoading = ref(false)
const addFormRef = ref(null)
const addForm = ref({ username: '', name: '', password: '', sex: 1, birthday: null, address: '', presentation: '' })
const addRules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { pattern: /^[A-Za-z0-9@$!%*?&#]{6,10}$/, message: '6-10位字母、数字或特殊字符', trigger: 'blur' }
  ],
  name: [
    { required: true, message: '请输入昵称', trigger: 'blur' },
    { min: 2, max: 10, message: '昵称长度为2-10字符', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,20}$/, message: '8-20位，需包含大写字母、小写字母、数字和特殊字符(@$!%*?&)', trigger: 'blur' }
  ]
}

const openAddDialog = () => {
  addForm.value = { username: '', name: '', password: '', sex: 1, birthday: null, address: '', presentation: '' }
  addVisible.value = true
}

const handleAdd = async () => {
  await addFormRef.value.validate()
  addLoading.value = true
  try {
    const res = await api.addUser(addForm.value)
    ElMessage.success(res.msg || '新增成功')
    addVisible.value = false
    fetchUserList()
  } finally {
    addLoading.value = false
  }
}

onMounted(fetchUserList)
</script>

<style scoped>
.page-container {
  padding: 16px;
}

.toolbar {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 16px;
  flex-wrap: wrap;
}

.keyword-input {
  width: 240px;
}

.sex-select {
  width: 110px;
}

.toolbar-right {
  margin-left: auto;
  display: flex;
  gap: 0;
}

.pagination-wrap {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}

.full-width {
  width: 100%;
}
</style>

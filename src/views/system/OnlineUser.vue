<template>
  <div class="page-container">
    <el-card shadow="never">
      <!-- 搜索区 -->
      <div class="toolbar">
        <el-input
          v-model="keyword"
          placeholder="用户名 / 昵称"
          clearable
          class="keyword-input"
          @keyup.enter="handleSearch"
        />
        <el-button type="primary" :icon="Search" @click="handleSearch">搜索</el-button>
        <el-button :icon="Refresh" @click="fetchOnlineList">刷新</el-button>
        <div class="toolbar-right">
          <el-tag type="info" effect="plain" size="large">在线会话：{{ filteredList.length }}</el-tag>
        </div>
      </div>

      <!-- 在线用户表格 -->
      <el-table
        ref="tableRef"
        v-loading="loading"
        :data="filteredList"
        stripe
        border
        :fit="false"
      >
        <el-table-column type="index" label="序号" :width="cw.index" :index="(i) => i + 1" :resizable="false" />
        <el-table-column prop="tokenValue" label="Token" :width="cw.token" show-overflow-tooltip :resizable="false" />
        <el-table-column prop="username" label="用户名" :width="cw.username" show-overflow-tooltip :resizable="false" />
        <el-table-column prop="name" label="昵称" :width="cw.name" show-overflow-tooltip :resizable="false" />
        <el-table-column label="用户类型" :width="cw.userTypeName" :resizable="false">
          <template #default="{ row }">
            <el-tag :type="typeTagColor(row.userTypeDm)" size="small">{{ row.userTypeName || '普通用户' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="登录设备" :width="cw.device" :resizable="false">
          <template #default="{ row }">{{ formatDevice(row.loginDeviceType) }}</template>
        </el-table-column>
        <el-table-column prop="lastLoginTime" label="最后登录时间" :width="cw.lastLoginTime" :resizable="false" />
        <el-table-column label="操作" :width="cw.operate" :resizable="false">
          <template #default="{ row }">
            <el-button
              v-if="canKick(row)"
              link
              type="danger"
              size="small"
              @click="handleKick(row)"
            >踢下线</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onBeforeUnmount } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh } from '@element-plus/icons-vue'
import api from '@/api/api.user'
import { useUserStore } from '@/stores/user'

const userStore = useUserStore()

const list = ref([])
const loading = ref(false)
const keyword = ref('')

// 前端本地过滤（在线数据量小，不分页）
const filteredList = computed(() => {
  const kw = keyword.value.trim().toLowerCase()
  if (!kw) return list.value
  return list.value.filter(
    (item) => (item.username || '').toLowerCase().includes(kw) || (item.name || '').toLowerCase().includes(kw)
  )
})

// ========== 列宽实时拖拽（与用户管理同款实现） ==========
const tableRef = ref(null)
const cw = reactive({
  index: 70,
  token: 140,
  username: 140,
  name: 130,
  userTypeName: 110,
  device: 110,
  lastLoginTime: 180,
  operate: 100
})

const colKeyMap = {
  '序号': 'index',
  'Token': 'token',
  '用户名': 'username',
  '昵称': 'name',
  '用户类型': 'userTypeName',
  '登录设备': 'device',
  '最后登录时间': 'lastLoginTime',
  '操作': 'operate'
}

const MIN_COL_WIDTH = 60

let dragState = null

const handleHeaderMouseMove = (e) => {
  const th = e.target.closest('th')
  if (th) {
    const rect = th.getBoundingClientRect()
    e.target.style.cursor = rect.right - e.clientX <= 8 ? 'col-resize' : ''
  }
}

const handleHeaderMouseDown = (e) => {
  const th = e.target.closest('th')
  if (!th) return
  const rect = th.getBoundingClientRect()
  if (rect.right - e.clientX > 8) return
  const key = colKeyMap[th.textContent.trim()]
  if (!key) return
  e.preventDefault()
  dragState = { key, startX: e.clientX, startWidth: cw[key] }
  document.body.style.cursor = 'col-resize'
  document.body.style.userSelect = 'none'

  const tableEls = tableRef.value.$el.querySelectorAll('table')
  const syncTableWidth = () => {
    const headerTable = tableEls[0]
    if (!headerTable) return
    const total = Array.from(headerTable.querySelectorAll('col')).reduce(
      (sum, col) => sum + (parseFloat(col.style.width) || 0),
      0
    )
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

// ========== 数据与操作 ==========
const fetchOnlineList = async () => {
  loading.value = true
  try {
    const res = await api.getOnlineUserList()
    // 兼容裸数组与 R 包装两种返回
    const data = Array.isArray(res) ? res : res?.data
    list.value = data || []
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  // 本地过滤是响应式的，仅触发刷新视图
  if (!keyword.value) fetchOnlineList()
}

// 用户类型 tag 颜色
const typeTagColor = (dm) => {
  if (dm === 3) return 'danger'
  if (dm === 2) return 'warning'
  return 'info'
}

// 设备类型文案
const formatDevice = (device) => {
  const map = { pc: 'PC端', app: 'APP端', app_auto: 'APP自动登录', xcx: '小程序' }
  return map[device] || device || '未知'
}

// 能否踢该会话：不能踢自己，且对方级别必须低于自己
const canKick = (row) => {
  const myLevel = userStore.userInfo?.userTypeDm
  if (myLevel == null) return false
  if (row.username === userStore.userInfo?.username) return false
  return myLevel > row.userTypeDm
}

const handleKick = (row) => {
  ElMessageBox.confirm(
    `确定将该会话踢下线吗？（${row.username} - ${formatDevice(row.loginDeviceType)}）`,
    '提示',
    { type: 'warning' }
  )
    .then(async () => {
      const res = await api.kickoutByToken(row.tokenValue)
      ElMessage.success(res?.msg || '踢人下线成功')
      fetchOnlineList()
    })
    .catch(() => {})
}

onMounted(fetchOnlineList)
</script>

<style scoped>
.page-container {
  padding: 16px;
}

.toolbar {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 14px;
}

.keyword-input {
  width: 260px;
}

.toolbar-right {
  margin-left: auto;
}

/* 表头单元格允许文本溢出隐藏，拖拽光标由 JS 控制 */
:deep(th.el-table__cell) {
  overflow: hidden;
  white-space: nowrap;
}
</style>

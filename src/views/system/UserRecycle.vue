<template>
  <div class="page-container">
    <el-alert
      title="回收站中的用户为管理员删除的用户，可恢复或彻底删除"
      type="info"
      show-icon
      :closable="false"
      class="tip-alert"
    />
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
        <el-button type="primary" :icon="Search" @click="handleSearch">搜索</el-button>
        <el-button :icon="Refresh" @click="handleReset">重置</el-button>
        <div class="toolbar-right">
          <el-button type="success" :icon="RefreshLeft" :disabled="selectedIds.length === 0" @click="handleBatchRecover">批量恢复</el-button>
          <el-button type="danger" :icon="Delete" :disabled="selectedIds.length === 0" @click="handleBatchDelete">批量彻底删除</el-button>
        </div>
      </div>

      <!-- 回收站表格 -->
      <el-table
        v-loading="loading"
        :data="userList"
        stripe
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="45" />
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="username" label="用户名" min-width="120" show-overflow-tooltip />
        <el-table-column prop="name" label="昵称" min-width="110" show-overflow-tooltip />
        <el-table-column prop="userTypeName" label="用户类型" width="110">
          <template #default="{ row }">
            <el-tag size="small">{{ row.userTypeName || '普通用户' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="性别" width="70">
          <template #default="{ row }">{{ formatSex(row.sex) }}</template>
        </el-table-column>
        <el-table-column prop="phone" label="手机号" width="130" />
        <el-table-column prop="email" label="邮箱" min-width="170" show-overflow-tooltip />
        <el-table-column prop="lastLoginTime" label="最后登录时间" width="170" />
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <el-button link type="success" size="small" @click="handleRecover(row)">恢复</el-button>
            <el-button link type="danger" size="small" @click="handleDelete(row)">彻底删除</el-button>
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
          @change="fetchList"
        />
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, RefreshLeft, Delete } from '@element-plus/icons-vue'
import api from '@/api/api.user'

const userList = ref([])
const selectedIds = ref([])
const loading = ref(false)
const total = ref(0)
const pageNum = ref(1)
const pageSize = ref(10)

const searchForm = ref({ keyword: '' })

// 查询回收站列表
const fetchList = async () => {
  loading.value = true
  try {
    const res = await api.getUserRecycleList({
      pageNum: pageNum.value,
      pageSize: pageSize.value,
      keyword: searchForm.value.keyword || undefined
    })
    userList.value = res.data?.records || []
    total.value = res.data?.total || 0
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pageNum.value = 1
  fetchList()
}

const handleReset = () => {
  searchForm.value = { keyword: '' }
  pageNum.value = 1
  fetchList()
}

// 多选变化
const handleSelectionChange = (selection) => {
  selectedIds.value = selection.map(item => item.id)
}

// 性别显示
const formatSex = (sex) => {
  if (sex === 1) return '男'
  if (sex === 0) return '女'
  if (sex === 2) return '保密'
  return '-'
}

// 恢复用户
const handleRecover = async (row) => {
  await ElMessageBox.confirm(
    `确定要恢复用户「${row.username}」吗？恢复后用户可正常登录。`,
    '恢复确认',
    { type: 'warning' }
  )
  const res = await api.recoverUserByAdmin(row.id)
  ElMessage.success(res.msg || '恢复成功')
  fetchList()
}

// 彻底删除用户
const handleDelete = async (row) => {
  await ElMessageBox.confirm(
    `彻底删除后用户「${row.username}」将不可恢复，确定继续吗？`,
    '彻底删除警告',
    { type: 'error', confirmButtonText: '彻底删除', confirmButtonClass: 'el-button--danger' }
  )
  const res = await api.deleteUserByAdmin(row.id)
  ElMessage.success(res.msg || '已彻底删除')
  fetchList()
}

// 批量恢复
const handleBatchRecover = async () => {
  if (selectedIds.value.length === 0) {
    ElMessage.warning('请先选择要恢复的用户')
    return
  }
  await ElMessageBox.confirm(
    `确定要恢复选中的 ${selectedIds.value.length} 个用户吗？`,
    '批量恢复确认',
    { type: 'warning' }
  )
  const res = await api.recoverUsersByAdmin(selectedIds.value)
  ElMessage.success(res.msg || '恢复成功')
  fetchList()
}

// 批量彻底删除
const handleBatchDelete = async () => {
  if (selectedIds.value.length === 0) {
    ElMessage.warning('请先选择要删除的用户')
    return
  }
  await ElMessageBox.confirm(
    `彻底删除后选中的 ${selectedIds.value.length} 个用户将不可恢复，确定继续吗？`,
    '彻底删除警告',
    { type: 'error', confirmButtonText: '彻底删除', confirmButtonClass: 'el-button--danger' }
  )
  const res = await api.deleteUsersByAdmin(selectedIds.value)
  ElMessage.success(res.msg || '已彻底删除')
  fetchList()
}

onMounted(fetchList)
</script>

<style scoped>
.page-container {
  padding: 16px;
}

.tip-alert {
  margin-bottom: 12px;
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
</style>

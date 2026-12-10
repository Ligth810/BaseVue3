<template>
  <div class="page-container">
    <el-card shadow="never">
      <!-- 搜索区 -->
      <div class="toolbar">
        <el-input
          v-model="searchForm.keyword"
          placeholder="请输入用户名或事件信息"
          clearable
          class="keyword-input"
          @keyup.enter="handleSearch"
        />
        <el-select v-model="searchForm.type" placeholder="日志类型" clearable class="select-item" @change="handleSearch">
          <el-option v-for="item in logTypes" :key="item" :label="typeLabel(item)" :value="item" />
        </el-select>
        <el-select v-model="searchForm.userTypeDm" placeholder="用户类型" clearable class="select-item" @change="handleSearch">
          <el-option v-for="item in userTypes" :key="item.typeDm" :label="item.typeName" :value="item.typeDm" />
        </el-select>
        <el-select v-model="searchForm.logRate" placeholder="日志级别" clearable class="select-item" @change="handleSearch">
          <el-option v-for="item in logRates" :key="item" :label="item" :value="item" />
        </el-select>
        <el-date-picker
          v-model="searchForm.time"
          type="date"
          value-format="YYYY-MM-DD"
          placeholder="操作日期"
          class="select-item"
          @change="handleSearch"
        />
        <el-button type="primary" :icon="Search" @click="handleSearch">搜索</el-button>
        <el-button :icon="Refresh" @click="handleReset">重置</el-button>
        <div class="toolbar-right">
          <el-button v-if="isSuperAdmin" type="success" :icon="Download" :loading="exportLoading" @click="handleExport">导出</el-button>
        </div>
      </div>

      <!-- 操作日志表格 -->
      <el-table
        v-loading="loading"
        :data="logList"
        stripe
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="45" />
        <el-table-column prop="time" label="时间" width="180" />
        <el-table-column prop="username" label="用户名" width="140" show-overflow-tooltip />
        <el-table-column prop="userTypeName" label="用户类型" width="120">
          <template #default="{ row }">
            <el-tag :type="typeNameTag(row.userTypeName)" size="small">{{ row.userTypeName || '普通用户' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="event" label="事件" min-width="300" show-overflow-tooltip />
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
import { ref, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Search, Refresh, Download } from '@element-plus/icons-vue'
import api from '@/api/api.syslog'
import { downloadByResponse } from '@/utils/download'
import { useUserStore, ROLE_SUPER_ADMIN } from '@/stores/user'

const userStore = useUserStore()
const isSuperAdmin = computed(() => userStore.role === ROLE_SUPER_ADMIN)

const logList = ref([])
const selectedIds = ref([])
const loading = ref(false)
const total = ref(0)
const pageNum = ref(1)
const pageSize = ref(10)

const searchForm = ref({ keyword: '', type: null, userTypeDm: null, logRate: null, time: null })

// 下拉选项数据
const logTypes = ref([])
const userTypes = ref([])
const logRates = ref(['DEBUG', 'INFO', 'WARN', 'ERROR'])

// 日志类型显示名
const typeLabel = (type) => {
  if (type === 'login') return '登录日志'
  if (type === 'system') return '系统日志'
  return type
}

// 用户类型名称 → 标签颜色
const typeNameTag = (typeName) => {
  if (typeName?.includes('超级')) return 'danger'
  if (typeName?.includes('系统')) return 'warning'
  return 'info'
}

// 构建查询参数
const buildParams = () => {
  const params = {
    pageNum: pageNum.value,
    pageSize: pageSize.value,
    keyword: searchForm.value.keyword || undefined,
    type: searchForm.value.type || undefined,
    userTypeDm: searchForm.value.userTypeDm ?? undefined,
    logRate: searchForm.value.logRate || undefined,
    time: searchForm.value.time || undefined
  }
  return params
}

// 查询操作日志
const fetchList = async () => {
  loading.value = true
  try {
    const res = await api.getEventLogPageList(buildParams())
    logList.value = res.data?.records || []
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
  searchForm.value = { keyword: '', type: null, userTypeDm: null, logRate: null, time: null }
  pageNum.value = 1
  fetchList()
}

// 多选变化
const handleSelectionChange = (selection) => {
  selectedIds.value = selection
}

// 导出操作日志（按当前搜索条件，不分页）
const exportLoading = ref(false)
const handleExport = async () => {
  exportLoading.value = true
  try {
    const params = buildParams()
    delete params.pageNum
    delete params.pageSize
    const res = await api.exportEventLog(params)
    downloadByResponse(res, '操作日志.xlsx')
    ElMessage.success('导出成功')
  } finally {
    exportLoading.value = false
  }
}

// 兼容统一返回类（R 包装）和裸数组两种响应结构
const pickList = (res) => (Array.isArray(res) ? res : (res?.data || []))

// 加载下拉选项
const loadOptions = async () => {
  try {
    logTypes.value = pickList(await api.getLogTypes())
  } catch (e) {
    logTypes.value = ['login', 'system']
  }
  try {
    userTypes.value = pickList(await api.getUserType())
  } catch (e) {
    userTypes.value = []
  }
}

onMounted(() => {
  fetchList()
  loadOptions()
})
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
  width: 200px;
}

.select-item {
  width: 140px;
}

.toolbar-right {
  margin-left: auto;
}

.pagination-wrap {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}
</style>

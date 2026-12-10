<template>
  <div class="page-container">
    <el-card shadow="never">
      <!-- 搜索区 -->
      <div class="toolbar">
        <el-select v-model="searchForm.userTypeDm" placeholder="用户级别" clearable class="select-item" @change="handleSearch">
          <el-option v-for="item in userTypes" :key="item.typeDm" :label="item.typeName" :value="item.typeDm" />
        </el-select>
        <el-select v-model="searchForm.title" placeholder="操作模块" clearable filterable class="select-item" @change="handleSearch">
          <el-option v-for="item in titles" :key="item" :label="item" :value="item" />
        </el-select>
        <el-select v-model="searchForm.businessType" placeholder="业务类型" clearable class="select-item" @change="handleSearch">
          <el-option v-for="(item, index) in businessTypes" :key="item.code || index" :label="item.name" :value="index" />
        </el-select>
        <el-select v-model="searchForm.requestMethod" placeholder="请求方式" clearable class="select-item" @change="handleSearch">
          <el-option v-for="item in requestMethods" :key="item" :label="item" :value="item" />
        </el-select>
        <el-select v-model="searchForm.status" placeholder="操作状态" clearable class="select-item" @change="handleSearch">
          <el-option v-for="item in statusList" :key="item.status" :label="item.msg" :value="Number(item.status)" />
        </el-select>
        <el-select v-model="searchForm.rate" placeholder="日志级别" clearable class="select-item" @change="handleSearch">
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

      <!-- 系统日志表格 -->
      <el-table
        v-loading="loading"
        :data="logList"
        stripe
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="45" />
        <el-table-column prop="time" label="操作时间" width="180" />
        <el-table-column prop="username" label="用户名" width="130" show-overflow-tooltip />
        <el-table-column label="用户级别" width="110">
          <template #default="{ row }">
            <el-tag :type="typeNameTag(userLevelLabel(row.userTypeDm))" size="small">
              {{ userLevelLabel(row.userTypeDm) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="title" label="操作模块" width="130" show-overflow-tooltip />
        <el-table-column label="业务类型" width="110">
          <template #default="{ row }">{{ businessTypeLabel(row.businessType) }}</template>
        </el-table-column>
        <el-table-column prop="requestMethod" label="请求方式" width="90" />
        <el-table-column prop="url" label="请求地址" min-width="220" show-overflow-tooltip />
        <el-table-column prop="ip" label="操作地址" width="130" />
        <el-table-column label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'danger' : 'success'" size="small">
              {{ row.status === 1 ? '异常' : '正常' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="rate" label="级别" width="80" />
        <el-table-column label="耗时" width="100">
          <template #default="{ row }">{{ row.costTime != null ? `${row.costTime}ms` : '-' }}</template>
        </el-table-column>
        <el-table-column label="操作" width="80" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="showDetail(row)">详情</el-button>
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

    <!-- 日志详情弹窗 -->
    <el-dialog v-model="detailVisible" title="系统日志详情" width="720px" destroy-on-close>
      <el-descriptions :column="2" border size="small">
        <el-descriptions-item label="操作时间">{{ detail.time || '-' }}</el-descriptions-item>
        <el-descriptions-item label="用户名">{{ detail.username || '-' }}</el-descriptions-item>
        <el-descriptions-item label="操作模块">{{ detail.title || '-' }}</el-descriptions-item>
        <el-descriptions-item label="业务类型">{{ businessTypeLabel(detail.businessType) }}</el-descriptions-item>
        <el-descriptions-item label="请求方式">{{ detail.requestMethod || '-' }}</el-descriptions-item>
        <el-descriptions-item label="操作状态">
          <el-tag :type="detail.status === 1 ? 'danger' : 'success'" size="small">
            {{ detail.status === 1 ? '异常' : '正常' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="请求地址" :span="2">{{ detail.url || '-' }}</el-descriptions-item>
        <el-descriptions-item label="请求方法" :span="2">
          <span class="method-text">{{ detail.method || '-' }}</span>
        </el-descriptions-item>
        <el-descriptions-item label="操作地址">{{ detail.ip || '-' }}</el-descriptions-item>
        <el-descriptions-item label="操作地点">{{ detail.location || '-' }}</el-descriptions-item>
        <el-descriptions-item label="日志级别">{{ detail.rate || '-' }}</el-descriptions-item>
        <el-descriptions-item label="消耗时间">{{ detail.costTime != null ? `${detail.costTime}ms` : '-' }}</el-descriptions-item>
        <el-descriptions-item label="请求参数" :span="2">
          <pre class="json-text">{{ detail.param || '-' }}</pre>
        </el-descriptions-item>
        <el-descriptions-item label="返回参数" :span="2">
          <pre class="json-text">{{ detail.jsonResult || '-' }}</pre>
        </el-descriptions-item>
        <el-descriptions-item v-if="detail.errorMsg" label="错误消息" :span="2">
          <pre class="json-text error-text">{{ detail.errorMsg }}</pre>
        </el-descriptions-item>
      </el-descriptions>
    </el-dialog>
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

const searchForm = ref({
  userTypeDm: null,
  title: null,
  businessType: null,
  requestMethod: null,
  status: null,
  rate: null,
  time: null
})

// 下拉选项数据
const titles = ref([])
const userTypes = ref([])
const businessTypes = ref([])
const requestMethods = ref([])
const statusList = ref([{ status: '0', msg: '正常' }, { status: '1', msg: '异常' }])
const logRates = ref(['DEBUG', 'INFO', 'WARN', 'ERROR'])

// 用户级别显示（从 getUserType 接口的类型列表反查名称）
const userLevelLabel = (userTypeDm) => {
  const item = userTypes.value.find((t) => t.typeDm === userTypeDm)
  return item ? item.typeName : '普通用户'
}

// 用户类型名称 → 标签颜色
const typeNameTag = (typeName) => {
  if (typeName?.includes('超级')) return 'danger'
  if (typeName?.includes('系统')) return 'warning'
  return 'info'
}

// 业务类型显示（getBusinessTypes 返回数组的顺序即枚举值，字段为 {code, name}）
const businessTypeLabel = (businessType) => {
  const item = businessTypes.value[businessType]
  return item ? item.name : '-'
}

// 构建查询参数
const buildParams = () => {
  const s = searchForm.value
  return {
    pageNum: pageNum.value,
    pageSize: pageSize.value,
    userTypeDm: s.userTypeDm ?? undefined,
    title: s.title || undefined,
    businessType: s.businessType ?? undefined,
    requestMethod: s.requestMethod || undefined,
    status: s.status ?? undefined,
    rate: s.rate || undefined,
    time: s.time || undefined
  }
}

// 查询系统日志（统一返回类 R<Page> 包装）
const fetchList = async () => {
  loading.value = true
  try {
    const res = await api.getSystemLogPage(buildParams())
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
  searchForm.value = { userTypeDm: null, title: null, businessType: null, requestMethod: null, status: null, rate: null, time: null }
  pageNum.value = 1
  fetchList()
}

// 多选变化
const handleSelectionChange = (selection) => {
  selectedIds.value = selection
}

// 导出系统日志（按当前搜索条件，不分页）
const exportLoading = ref(false)
const handleExport = async () => {
  exportLoading.value = true
  try {
    const params = buildParams()
    delete params.pageNum
    delete params.pageSize
    const res = await api.exportSystemLog(params)
    downloadByResponse(res, '系统日志.xlsx')
    ElMessage.success('导出成功')
  } finally {
    exportLoading.value = false
  }
}

// 日志详情：先展示表格行数据，再请求详情接口获取完整内容
const detailVisible = ref(false)
const detail = ref({})
const showDetail = async (row) => {
  detail.value = { ...row }
  detailVisible.value = true
  try {
    const res = await api.getSystemLogDetail(row.id)
    if (res.data) detail.value = { ...res.data }
  } catch (e) {
    // 详情接口失败时保留表格行数据展示
  }
}

// 兼容统一返回类（R 包装）和裸数组两种响应结构
const pickList = (res) => (Array.isArray(res) ? res : (res?.data || []))

// 加载下拉选项
const loadOptions = async () => {
  try {
    userTypes.value = pickList(await api.getUserType())
  } catch (e) {
    userTypes.value = []
  }
  try {
    titles.value = pickList(await api.getAllTitle())
  } catch (e) {
    titles.value = []
  }
  try {
    businessTypes.value = pickList(await api.getBusinessTypes())
  } catch (e) {
    businessTypes.value = []
  }
  try {
    requestMethods.value = pickList(await api.getAllRequestMethods())
  } catch (e) {
    requestMethods.value = []
  }
  try {
    statusList.value = pickList(await api.getStatusList())
  } catch (e) {
    // 使用默认状态列表
  }
  try {
    logRates.value = pickList(await api.getLogRates())
  } catch (e) {
    // 使用默认级别列表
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

.json-text {
  margin: 0;
  max-height: 220px;
  overflow: auto;
  font-size: 12px;
  line-height: 1.6;
  white-space: pre-wrap;
  word-break: break-all;
  color: #606266;
}

.error-text {
  color: #f56c6c;
}

.method-text {
  font-family: monospace;
  font-size: 12px;
  word-break: break-all;
}
</style>

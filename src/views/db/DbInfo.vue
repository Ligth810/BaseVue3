<template>
  <div class="page-container">
    <!-- 统计卡片 -->
    <el-row :gutter="16" class="stat-row">
      <el-col :span="6">
        <el-card shadow="never" class="stat-card">
          <div class="stat-label">数据表总数</div>
          <div class="stat-value">{{ tableCount }}</div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="never" class="stat-card">
          <div class="stat-label">当前表字段数</div>
          <div class="stat-value">{{ columnCount }}</div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="16">
      <!-- 左侧数据表列表 -->
      <el-col :span="7">
        <el-card shadow="never" class="table-list-card">
          <template #header>
            <div class="card-header">
              <span>数据表</span>
              <el-tag size="small" type="info">{{ filteredTables.length }}</el-tag>
            </div>
          </template>
          <el-input v-model="tableKeyword" placeholder="搜索表名" clearable :prefix-icon="Search" />
          <el-scrollbar height="420px" class="table-list">
            <div
              v-for="name in filteredTables"
              :key="name"
              class="table-item"
              :class="{ active: name === currentTable }"
              @click="selectTable(name)"
            >
              <el-icon><Coin /></el-icon>
              <span class="table-name">{{ name }}</span>
            </div>
            <el-empty v-if="filteredTables.length === 0" description="暂无数据表" :image-size="80" />
          </el-scrollbar>
        </el-card>
      </el-col>

      <!-- 右侧表结构 -->
      <el-col :span="17">
        <el-card shadow="never">
          <template #header>
            <div class="card-header">
              <span>表结构{{ currentTable ? `：${currentTable}` : '' }}</span>
            </div>
          </template>
          <el-table v-loading="structureLoading" :data="tableInfo" stripe border size="small" max-height="420">
            <el-table-column prop="columnName" label="字段名" min-width="140" show-overflow-tooltip />
            <el-table-column prop="typeName" label="类型" min-width="100" />
            <el-table-column prop="columnSize" label="长度" width="70" />
            <el-table-column label="允许空" width="80">
              <template #default="{ row }">
                <el-tag :type="row.isNullable === 'YES' ? 'warning' : 'info'" size="small">
                  {{ row.isNullable === 'YES' ? '是' : '否' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="自增" width="70">
              <template #default="{ row }">{{ row.isAutoIncrement === 'YES' ? '是' : '否' }}</template>
            </el-table-column>
            <el-table-column prop="columnDefault" label="默认值" min-width="100" show-overflow-tooltip />
            <el-table-column prop="remarks" label="备注" min-width="150" show-overflow-tooltip />
          </el-table>
        </el-card>
      </el-col>
    </el-row>

    <!-- SQL 控制台 -->
    <el-card shadow="never" class="sql-card">
      <template #header>
        <div class="card-header">
          <span>SQL 控制台</span>
          <span class="sql-tip">SELECT 查询数据；INSERT / UPDATE / DELETE 执行更新（高危操作）</span>
        </div>
      </template>
      <el-input
        v-model="sqlText"
        type="textarea"
        :rows="4"
        placeholder="例如：SELECT * FROM sys_user LIMIT 10"
        class="sql-input"
      />
      <div class="sql-actions">
        <el-button type="primary" :loading="queryLoading" @click="handleQuery">执行查询</el-button>
        <el-button type="danger" :loading="updateLoading" @click="handleUpdate">执行更新</el-button>
      </div>
      <template v-if="sqlResult">
        <el-alert :title="sqlResultTitle" :type="sqlResultType" show-icon :closable="false" class="sql-alert" />
        <el-table
          v-if="sqlResult.columns.length"
          :data="sqlResult.data"
          stripe
          border
          size="small"
          max-height="360"
          class="sql-table"
        >
          <el-table-column
            v-for="col in sqlResult.columns"
            :key="col"
            :prop="col"
            :label="col"
            min-width="120"
            show-overflow-tooltip
          />
        </el-table>
      </template>
    </el-card>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search } from '@element-plus/icons-vue'
import api from '@/api/api.db'

// 统计
const tableCount = ref(0)
const columnCount = ref(0)

// 表列表
const tableNames = ref([])
const tableKeyword = ref('')
const filteredTables = computed(() => {
  const kw = tableKeyword.value.trim().toLowerCase()
  return kw ? tableNames.value.filter((n) => n.toLowerCase().includes(kw)) : tableNames.value
})

// 表结构
const currentTable = ref('')
const tableInfo = ref([])
const structureLoading = ref(false)

const selectTable = async (name) => {
  currentTable.value = name
  structureLoading.value = true
  try {
    const res = await api.getTableInfo(name)
    tableInfo.value = res.data || []
    const colRes = await api.getTableColumnsCount(name)
    columnCount.value = colRes.data || 0
  } finally {
    structureLoading.value = false
  }
}

// SQL 控制台
const sqlText = ref('')
const queryLoading = ref(false)
const updateLoading = ref(false)
const sqlResult = ref(null) // { columns, data }
const sqlResultTitle = ref('')
const sqlResultType = ref('success')

// 执行查询（SELECT）
const handleQuery = async () => {
  const sql = sqlText.value.trim()
  if (!sql) {
    ElMessage.warning('请输入 SQL 语句')
    return
  }
  if (!sql.toUpperCase().startsWith('SELECT')) {
    ElMessage.warning('查询语句必须以 SELECT 开头')
    return
  }
  queryLoading.value = true
  try {
    const res = await api.getDataBySql(sql)
    sqlResult.value = {
      columns: res.data?.columns || [],
      data: res.data?.data || []
    }
    sqlResultTitle.value = `查询成功，共 ${res.data?.totalCount ?? 0} 行`
    sqlResultType.value = 'success'
  } finally {
    queryLoading.value = false
  }
}

// 执行更新（INSERT/UPDATE/DELETE）
const handleUpdate = async () => {
  const sql = sqlText.value.trim()
  if (!sql) {
    ElMessage.warning('请输入 SQL 语句')
    return
  }
  if (!['INSERT', 'UPDATE', 'DELETE'].some((k) => sql.toUpperCase().startsWith(k))) {
    ElMessage.warning('更新语句必须以 INSERT、UPDATE 或 DELETE 开头')
    return
  }
  await ElMessageBox.confirm(
    '即将执行 UPDATE/INSERT/DELETE 操作，可能修改或删除数据且不可撤销，确定执行吗？',
    '高危操作提醒',
    { type: 'error', confirmButtonText: '确认执行', confirmButtonClass: 'el-button--danger' }
  )
  updateLoading.value = true
  try {
    const res = await api.executeUpdateBySql(sql)
    sqlResult.value = { columns: [], data: [] }
    sqlResultTitle.value = res.data?.message || `执行成功，影响 ${res.data?.affectedRows ?? 0} 行`
    sqlResultType.value = 'success'
  } finally {
    updateLoading.value = false
  }
}

onMounted(async () => {
  const numRes = await api.getTableNum()
  tableCount.value = numRes.data || 0
  const nameRes = await api.getTableNames()
  tableNames.value = nameRes.data || []
  // 默认选中第一张表
  if (tableNames.value.length > 0) {
    selectTable(tableNames.value[0])
  }
})
</script>

<style scoped>
.page-container {
  padding: 16px;
}

.stat-row {
  margin-bottom: 16px;
}

.stat-card {
  text-align: left;
}

.stat-label {
  font-size: 13px;
  color: #909399;
}

.stat-value {
  margin-top: 6px;
  font-size: 26px;
  font-weight: 700;
  color: #303133;
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.table-list-card :deep(.el-card__body) {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.table-list {
  border: 1px solid #ebeef5;
  border-radius: 6px;
}

.table-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 9px 12px;
  font-size: 13px;
  color: #606266;
  cursor: pointer;
  transition: all 0.15s;
}

.table-item:hover {
  background: #f5f7fa;
}

.table-item.active {
  background: #ecf5ff;
  color: #1d4ed8;
  font-weight: 600;
}

.table-item .table-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sql-card {
  margin-top: 16px;
}

.sql-tip {
  font-size: 12px;
  color: #c0c4cc;
}

.sql-input :deep(textarea) {
  font-family: Consolas, Monaco, 'Courier New', monospace;
  font-size: 13px;
}

.sql-actions {
  margin: 12px 0;
}

.sql-alert {
  margin-bottom: 12px;
}
</style>

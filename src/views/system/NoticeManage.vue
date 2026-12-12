<template>
  <div class="page-container">
    <el-card shadow="never">
      <!-- 搜索区 -->
      <div class="toolbar">
        <el-input
          v-model="searchForm.noticeTitle"
          placeholder="公告标题"
          clearable
          class="title-input"
          @keyup.enter="handleSearch"
        />
        <el-input
          v-model="searchForm.createByName"
          placeholder="创建人"
          clearable
          class="creator-input"
          @keyup.enter="handleSearch"
        />
        <el-select v-model="searchForm.noticeType" placeholder="类型" clearable class="type-select" @change="handleSearch">
          <el-option v-for="item in typeOptions" :key="item.noticeType" :label="item.noticeTypeName" :value="Number(item.noticeType)" />
        </el-select>
        <el-select v-model="searchForm.status" placeholder="状态" clearable class="status-select" @change="handleSearch">
          <el-option v-for="item in statusOptions" :key="item.noticeStatus" :label="item.noticeStatusName" :value="Number(item.noticeStatus)" />
        </el-select>
        <el-button type="primary" :icon="Search" @click="handleSearch">搜索</el-button>
        <el-button :icon="Refresh" @click="handleReset">重置</el-button>
        <div class="toolbar-right">
          <el-button type="success" :icon="Plus" @click="openAddDialog">新增公告</el-button>
          <el-button type="danger" :icon="Delete" :disabled="selectedIds.length === 0" @click="handleBatchDelete">批量删除</el-button>
        </div>
      </div>

      <!-- 通知公告表格 -->
      <el-table
        ref="tableRef"
        v-loading="loading"
        :data="noticeList"
        stripe
        border
        :fit="false"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="45" :resizable="false" />
        <el-table-column prop="noticeId" label="公告ID" :width="cw.noticeId" show-overflow-tooltip :resizable="false" />
        <el-table-column prop="noticeTitle" label="标题" :width="cw.noticeTitle" show-overflow-tooltip :resizable="false">
          <template #default="{ row }">
            <el-link type="primary" :underline="false" @click="openDetail(row)">{{ row.noticeTitle }}</el-link>
          </template>
        </el-table-column>
        <el-table-column label="类型" :width="cw.noticeType" :resizable="false">
          <template #default="{ row }">
            <el-tag :type="Number(row.noticeType) === 2 ? 'warning' : 'primary'" size="small">
              {{ Number(row.noticeType) === 2 ? '公告' : '通知' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="状态" :width="cw.status" :resizable="false">
          <template #default="{ row }">
            <el-tag :type="Number(row.status) === 0 ? 'success' : 'info'" size="small">
              {{ Number(row.status) === 0 ? '正常' : '关闭' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="remark" label="备注" :width="cw.remark" show-overflow-tooltip :resizable="false" />
        <el-table-column prop="createByName" label="创建人" :width="cw.createByName" :resizable="false" />
        <el-table-column prop="createTime" label="创建时间" :width="cw.createTime" :resizable="false" />
        <el-table-column label="操作" :width="cw.operate" :resizable="false">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="openEditDialog(row)">编辑</el-button>
            <el-button link type="danger" size="small" @click="handleDelete(row)">删除</el-button>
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
          @change="fetchNoticeList"
        />
      </div>
    </el-card>

    <!-- 新增/编辑弹窗 -->
    <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑公告' : '新增公告'" width="560px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="标题" prop="noticeTitle">
          <el-input v-model="form.noticeTitle" placeholder="不超过50个字符" maxlength="50" show-word-limit />
        </el-form-item>
        <el-form-item label="类型" prop="noticeType">
          <el-radio-group v-model="form.noticeType">
            <el-radio :value="1">通知</el-radio>
            <el-radio :value="2">公告</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="form.status">
            <el-radio :value="0">正常</el-radio>
            <el-radio :value="1">关闭</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="内容" prop="noticeContent">
          <el-input v-model="form.noticeContent" type="textarea" :rows="6" placeholder="请输入公告内容" />
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input v-model="form.remark" type="textarea" :rows="2" placeholder="请输入备注（可选）" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitLoading" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>

    <!-- 查看详情弹窗 -->
    <el-dialog v-model="detailVisible" title="公告详情" width="560px">
      <template v-if="detail">
        <h3 class="detail-title">{{ detail.noticeTitle }}</h3>
        <div class="detail-meta">
          <el-tag :type="Number(detail.noticeType) === 2 ? 'warning' : 'primary'" size="small">
            {{ Number(detail.noticeType) === 2 ? '公告' : '通知' }}
          </el-tag>
          <span class="detail-meta-item">创建人：{{ detail.createByName || '-' }}</span>
          <span class="detail-meta-item">创建时间：{{ formatTime(detail.createTime) }}</span>
        </div>
        <div class="detail-content">{{ detail.noticeContent || '（无内容）' }}</div>
        <div v-if="detail.remark" class="detail-remark">备注：{{ detail.remark }}</div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, onBeforeUnmount } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, Plus, Delete } from '@element-plus/icons-vue'
import api from '@/api/api.notice'

const noticeList = ref([])
const selectedIds = ref([])
const loading = ref(false)
const total = ref(0)
const pageNum = ref(1)
const pageSize = ref(10)

const searchForm = ref({ noticeTitle: '', noticeType: null, status: null, createByName: '' })

// 类型/状态下拉（接口返回统一 R 包装，兼容裸数组）
const typeOptions = ref([])
const statusOptions = ref([])

const pickList = (data) => (Array.isArray(data) ? data : data?.records || [])

const fetchTypeOptions = async () => {
  const res = await api.getNoticeTypeList()
  typeOptions.value = pickList(res?.data) || []
}
const fetchStatusOptions = async () => {
  const res = await api.getNoticeStatusList()
  statusOptions.value = pickList(res?.data) || []
}

// ========== 列宽实时拖拽（与用户管理同款实现） ==========
const tableRef = ref(null)
const cw = reactive({
  noticeId: 180,
  noticeTitle: 220,
  noticeType: 90,
  status: 90,
  remark: 180,
  createByName: 110,
  createTime: 170,
  operate: 120
})

const colKeyMap = {
  '公告ID': 'noticeId',
  '标题': 'noticeTitle',
  '类型': 'noticeType',
  '状态': 'status',
  '备注': 'remark',
  '创建人': 'createByName',
  '创建时间': 'createTime',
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
    const totalWidth = Array.from(headerTable.querySelectorAll('col')).reduce(
      (sum, col) => sum + (parseFloat(col.style.width) || 0),
      0
    )
    tableEls.forEach((t) => { t.style.width = `${totalWidth}px` })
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

// ========== 数据 ==========
const fetchNoticeList = async () => {
  loading.value = true
  try {
    const res = await api.getNoticeList({
      pageNum: pageNum.value,
      pageSize: pageSize.value,
      ...searchForm.value
    })
    const page = res?.data || {}
    noticeList.value = page.records || []
    total.value = Number(page.total) || 0
  } finally {
    loading.value = false
  }
}

const handleSelectionChange = (rows) => {
  selectedIds.value = rows.map((row) => row.noticeId)
}

const handleSearch = () => {
  pageNum.value = 1
  fetchNoticeList()
}

const handleReset = () => {
  searchForm.value = { noticeTitle: '', noticeType: null, status: null, createByName: '' }
  pageNum.value = 1
  fetchNoticeList()
}

// ========== 新增/编辑 ==========
const dialogVisible = ref(false)
const isEdit = ref(false)
const submitLoading = ref(false)
const formRef = ref(null)
const form = ref({
  noticeId: null,
  noticeTitle: '',
  noticeType: 1,
  status: 0,
  noticeContent: '',
  remark: ''
})

const rules = {
  noticeTitle: [{ required: true, message: '公告标题不能为空', trigger: 'blur' }],
  noticeType: [{ required: true, message: '请选择类型', trigger: 'change' }],
  status: [{ required: true, message: '请选择状态', trigger: 'change' }]
}

const openAddDialog = () => {
  isEdit.value = false
  form.value = { noticeId: null, noticeTitle: '', noticeType: 1, status: 0, noticeContent: '', remark: '' }
  dialogVisible.value = true
}

const openEditDialog = (row) => {
  isEdit.value = true
  form.value = {
    noticeId: row.noticeId,
    noticeTitle: row.noticeTitle,
    noticeType: Number(row.noticeType),
    status: Number(row.status),
    noticeContent: row.noticeContent || '',
    remark: row.remark || ''
  }
  dialogVisible.value = true
}

const handleSubmit = () => {
  formRef.value.validate(async (valid) => {
    if (!valid) return
    submitLoading.value = true
    try {
      if (isEdit.value) {
        await api.editNotice(form.value)
        ElMessage.success('修改成功')
      } else {
        await api.addNotice(form.value)
        ElMessage.success('新增成功')
      }
      dialogVisible.value = false
      fetchNoticeList()
    } finally {
      submitLoading.value = false
    }
  })
}

// ========== 删除 ==========
const handleDelete = (row) => {
  ElMessageBox.confirm(`确定删除公告「${row.noticeTitle}」吗？`, '提示', { type: 'warning' })
    .then(async () => {
      await api.removeNoticeById(row.noticeId)
      ElMessage.success('删除成功')
      if (noticeList.value.length === 1 && pageNum.value > 1) pageNum.value -= 1
      fetchNoticeList()
    })
    .catch(() => {})
}

const handleBatchDelete = () => {
  ElMessageBox.confirm(`确定删除选中的 ${selectedIds.value.length} 条公告吗？`, '提示', { type: 'warning' })
    .then(async () => {
      await api.removeNoticeByIds(selectedIds.value)
      ElMessage.success('删除成功')
      fetchNoticeList()
    })
    .catch(() => {})
}

// ========== 详情 ==========
const detailVisible = ref(false)
const detail = ref(null)

const openDetail = async (row) => {
  detailVisible.value = true
  // 先用行数据展示，再调详情接口覆盖（行数据缺内容字段）
  detail.value = row
  const res = await api.getNoticeByNoticeId(row.noticeId)
  if (res?.data) detail.value = res.data
}

const formatTime = (time) => (time ? String(time).replace('T', ' ').slice(0, 19) : '-')

onMounted(() => {
  fetchNoticeList()
  fetchTypeOptions()
  fetchStatusOptions()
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
  margin-bottom: 14px;
}

.title-input {
  width: 200px;
}

.creator-input {
  width: 140px;
}

.type-select,
.status-select {
  width: 110px;
}

.toolbar-right {
  margin-left: auto;
}

.pagination-wrap {
  display: flex;
  justify-content: flex-end;
  margin-top: 14px;
}

.detail-title {
  margin: 0 0 10px;
  font-size: 17px;
}

.detail-meta {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-bottom: 14px;
  color: #909399;
  font-size: 13px;
}

.detail-content {
  white-space: pre-wrap;
  line-height: 1.7;
  background: #f5f7fa;
  border-radius: 6px;
  padding: 12px;
  min-height: 80px;
}

.detail-remark {
  margin-top: 10px;
  color: #909399;
  font-size: 13px;
}

/* 表头单元格允许文本溢出隐藏，拖拽光标由 JS 控制 */
:deep(th.el-table__cell) {
  overflow: hidden;
  white-space: nowrap;
}
</style>

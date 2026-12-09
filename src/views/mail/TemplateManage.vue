<template>
  <div class="page-container">
    <el-card shadow="never">
      <!-- 搜索栏 -->
      <div class="search-bar">
        <el-input v-model="query.templateCode" placeholder="模板编码" clearable style="width: 180px" @keyup.enter="loadList" />
        <el-input v-model="query.templateName" placeholder="模板名称" clearable style="width: 180px" @keyup.enter="loadList" />
        <el-input v-model="query.businessType" placeholder="发送场景" clearable style="width: 180px" @keyup.enter="loadList" />
        <el-select v-model="query.status" placeholder="状态" clearable style="width: 120px">
          <el-option label="启用" :value="0" />
          <el-option label="停用" :value="1" />
        </el-select>
        <el-button type="primary" :icon="Search" @click="loadList">查询</el-button>
        <el-button :icon="Refresh" @click="handleReset">重置</el-button>
        <el-button type="success" :icon="Plus" @click="openDialog()">新增模板</el-button>
      </div>

      <!-- 模板列表 -->
      <el-table :data="tableData" v-loading="loading" border stripe>
        <el-table-column prop="templateCode" label="模板编码" min-width="120" show-overflow-tooltip />
        <el-table-column prop="templateName" label="模板名称" min-width="130" show-overflow-tooltip />
        <el-table-column prop="businessType" label="发送场景" width="110" show-overflow-tooltip />
        <el-table-column prop="subject" label="邮件主题" min-width="160" show-overflow-tooltip />
        <el-table-column prop="params" label="参数说明" width="130" show-overflow-tooltip />
        <el-table-column label="状态" width="70" align="center">
          <template #default="{ row }">
            <el-tag :type="row.status === 0 ? 'success' : 'danger'" size="small">{{ row.status === 0 ? '启用' : '停用' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="创建时间" width="160" show-overflow-tooltip>
          <template #default="{ row }">{{ formatTime(row.createTime) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="190" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="openPreview(row)">预览</el-button>
            <el-button link type="primary" size="small" @click="openDialog(row)">编辑</el-button>
            <el-button link type="danger" size="small" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrap">
        <el-pagination
          v-model:current-page="query.pageNum"
          v-model:page-size="query.pageSize"
          :total="total"
          :page-sizes="[10, 20, 50]"
          layout="total, sizes, prev, pager, next, jumper"
          @change="loadList"
        />
      </div>
    </el-card>

    <!-- 新增/编辑弹窗 -->
    <el-dialog v-model="dialogVisible" :title="form.id ? '编辑邮件模板' : '新增邮件模板'" width="640px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="formRules" label-width="100px">
        <el-form-item label="模板编码" prop="templateCode">
          <el-input v-model="form.templateCode" placeholder="唯一编码，如：verify_code" :disabled="!!form.id" />
        </el-form-item>
        <el-form-item label="模板名称" prop="templateName">
          <el-input v-model="form.templateName" placeholder="如：验证码邮件模板" />
        </el-form-item>
        <el-form-item label="发送场景">
          <el-input v-model="form.businessType" placeholder="对应 EmailBusinessType 常量" />
        </el-form-item>
        <el-form-item label="邮件主题" prop="subject">
          <el-input v-model="form.subject" placeholder="支持 ${xxx} 占位符" />
        </el-form-item>
        <el-form-item label="邮件正文" prop="content">
          <el-input v-model="form.content" type="textarea" :rows="8" placeholder="HTML 正文，支持 ${xxx} 占位符" />
        </el-form-item>
        <el-form-item label="参数说明">
          <el-input v-model="form.params" placeholder="逗号分隔，如：code,operation" />
        </el-form-item>
        <el-form-item label="状态">
          <el-radio-group v-model="form.status">
            <el-radio :value="0">启用</el-radio>
            <el-radio :value="1">停用</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="form.remark" type="textarea" :rows="2" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitLoading" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>

    <!-- 渲染预览弹窗 -->
    <el-dialog v-model="previewVisible" :title="`模板渲染预览 - ${previewRow?.templateName || ''}`" width="640px" destroy-on-close>
      <el-form label-width="100px">
        <!-- 按模板参数说明动态生成输入框，operation 参数从操作列表中选择 -->
        <el-form-item v-for="p in previewParamItems" :key="p.name" :label="p.name" :required="true">
          <el-select v-if="p.name === 'operation'" v-model="p.value" placeholder="请选择操作" style="width: 320px">
            <el-option v-for="op in operations" :key="op" :label="op" :value="op" />
          </el-select>
          <el-input v-else v-model="p.value" :placeholder="`请输入模板参数 ${p.name} 的值`" />
        </el-form-item>
        <el-form-item v-if="previewParamItems.length === 0" label="占位符参数">
          <span>该模板无需参数</span>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :loading="previewLoading" @click="handleRender">渲染预览</el-button>
        </el-form-item>
        <el-form-item label="渲染主题">
          <span>{{ previewResult[0] || '-' }}</span>
        </el-form-item>
        <el-form-item label="渲染正文">
          <div class="preview-content" v-html="previewResult[1] || '-'"></div>
        </el-form-item>
      </el-form>
    </el-dialog>
  </div>
</template>

<script setup>
import { reactive, ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, Plus } from '@element-plus/icons-vue'
import api from '@/api/api.mail'
import { formatTime } from '@/utils/format'

// 查询参数
const query = reactive({ pageNum: 1, pageSize: 10, templateCode: '', templateName: '', businessType: '', status: undefined })
const tableData = ref([])
const total = ref(0)
const loading = ref(false)

// 表单
const formRef = ref()
const dialogVisible = ref(false)
const submitLoading = ref(false)
const form = reactive({})

const formRules = {
  templateCode: [{ required: true, message: '模板编码不能为空', trigger: 'blur' }],
  templateName: [{ required: true, message: '模板名称不能为空', trigger: 'blur' }],
  subject: [{ required: true, message: '邮件主题不能为空', trigger: 'blur' }],
  content: [{ required: true, message: '邮件正文不能为空', trigger: 'blur' }]
}

// 加载列表
const loadList = async () => {
  loading.value = true
  try {
    const res = await api.getTemplatePage(query)
    tableData.value = res.data.records || []
    total.value = Number(res.data.total || 0)
  } finally {
    loading.value = false
  }
}

// 重置查询条件
const handleReset = () => {
  query.pageNum = 1
  query.templateCode = ''
  query.templateName = ''
  query.businessType = ''
  query.status = undefined
  loadList()
}

// 打开新增/编辑弹窗
const openDialog = (row) => {
  dialogVisible.value = true
  Object.keys(form).forEach((key) => delete form[key])
  if (row) {
    Object.assign(form, row)
  } else {
    Object.assign(form, {
      id: undefined,
      templateCode: '',
      templateName: '',
      businessType: '',
      subject: '',
      content: '',
      params: '',
      status: 0,
      remark: ''
    })
  }
}

// 提交新增/编辑
const handleSubmit = async () => {
  try {
    await formRef.value.validate()
  } catch {
    return
  }
  submitLoading.value = true
  try {
    if (form.id) {
      await api.updateTemplate(form)
      ElMessage.success('修改成功')
    } else {
      await api.addTemplate(form)
      ElMessage.success('新增成功')
    }
    dialogVisible.value = false
    loadList()
  } finally {
    submitLoading.value = false
  }
}

// 删除模板
const handleDelete = (row) => {
  ElMessageBox.confirm(`确定删除模板「${row.templateName}」吗？`, '提示', { type: 'warning' })
    .then(async () => {
      await api.deleteTemplates([row.id])
      ElMessage.success('删除成功')
      loadList()
    })
    .catch(() => {})
}

// 渲染预览
const previewVisible = ref(false)
const previewRow = ref(null)
const previewParamItems = ref([])
const previewResult = ref([])
const previewLoading = ref(false)
// 操作列表（operation 参数下拉选项）
const operations = ref([])

const openPreview = (row) => {
  previewRow.value = row
  // 按模板参数说明（逗号分隔）生成参数输入项
  const names = row.params ? row.params.split(',').map((s) => s.trim()).filter(Boolean) : []
  previewParamItems.value = names.map((name) => ({ name, value: '' }))
  previewResult.value = []
  previewVisible.value = true
}

// 汇总占位符参数，校验必填
const buildPreviewParams = () => {
  const missing = previewParamItems.value.filter((p) => !p.value).map((p) => p.name)
  if (missing.length > 0) {
    ElMessage.warning(`模板参数缺失: ${missing.join(',')}`)
    return null
  }
  const params = {}
  previewParamItems.value.forEach((p) => {
    params[p.name] = p.value
  })
  return params
}

const handleRender = async () => {
  const params = buildPreviewParams()
  if (params === null) {
    return
  }
  previewLoading.value = true
  try {
    const res = await api.renderTemplate(previewRow.value.templateCode, params)
    previewResult.value = res.data || []
  } finally {
    previewLoading.value = false
  }
}

onMounted(async () => {
  loadList()
  // 预览弹窗的 operation 参数需要操作列表作为下拉选项
  const operationRes = await api.getOperations()
  operations.value = operationRes.data || []
})
</script>

<style scoped>
.preview-content {
  width: 100%;
  max-height: 300px;
  overflow: auto;
  padding: 10px;
  border: 1px solid #e6e6e6;
  border-radius: 4px;
  background: #fafafa;
}
</style>

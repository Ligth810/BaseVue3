<template>
  <div class="page-container">
    <el-card shadow="never">
      <template #header>
        <span>发送邮件</span>
      </template>
      <el-form ref="formRef" :model="form" :rules="formRules" label-width="110px" style="max-width: 760px">
        <el-alert type="info" :closable="false" style="margin-bottom: 16px" title="发件邮箱使用系统配置的默认QQ邮箱" />
        <el-form-item label="收件人" prop="to">
          <el-input v-model="form.to" placeholder="收件人邮箱，多个用英文逗号分隔" />
        </el-form-item>
        <el-form-item label="抄送人">
          <el-input v-model="form.cc" placeholder="抄送邮箱，多个用英文逗号分隔（可选）" />
        </el-form-item>
        <el-form-item label="密送人">
          <el-input v-model="form.bcc" placeholder="密送邮箱，多个用英文逗号分隔（可选）" />
        </el-form-item>
        <el-form-item label="使用模板">
          <el-select v-model="form.templateCode" placeholder="选择模板（选模板后自动填充主题正文）" clearable style="width: 320px" @change="handleTemplateChange">
            <el-option v-for="item in templates" :key="item.id" :label="`${item.templateName}（${item.templateCode}）`" :value="item.templateCode" :disabled="item.status !== 0" />
          </el-select>
        </el-form-item>
        <!-- 模板占位符参数（按模板参数说明动态生成，operation 参数从操作列表中选择） -->
        <el-form-item v-for="p in templateParamItems" :key="p.name" :label="p.name" :required="true">
          <el-select v-if="p.name === 'operation'" v-model="p.value" placeholder="请选择操作" style="width: 320px">
            <el-option v-for="op in operations" :key="op" :label="op" :value="op" />
          </el-select>
          <el-input v-else v-model="p.value" :placeholder="`请输入模板参数 ${p.name} 的值`" />
        </el-form-item>
        <el-form-item label="邮件主题" prop="subject">
          <el-input v-model="form.subject" :disabled="!!form.templateCode" placeholder="不使用模板时必填" />
        </el-form-item>
        <el-form-item label="邮件正文" prop="content">
          <el-input v-model="form.content" type="textarea" :rows="10" :disabled="!!form.templateCode" placeholder="HTML 正文，不使用模板时必填" />
        </el-form-item>
        <el-form-item label="附件">
          <el-upload v-model:file-list="fileList" multiple :auto-upload="false" :limit="5" style="width: 100%">
            <el-button :icon="Paperclip">选择附件（最多5个）</el-button>
          </el-upload>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :loading="loading" :icon="Promotion" @click="handleSend">发送邮件</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { reactive, ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Paperclip, Promotion } from '@element-plus/icons-vue'
import api from '@/api/api.mail'

const formRef = ref()
const loading = ref(false)
const templates = ref([])
const fileList = ref([])
const operations = ref([])

// 发送表单
const form = reactive({
  to: '',
  cc: '',
  bcc: '',
  templateCode: '',
  subject: '',
  content: ''
})

// 使用模板时主题正文由模板渲染，置空直发字段，并按模板参数说明生成参数输入项
const handleTemplateChange = (code) => {
  if (code) {
    form.subject = ''
    form.content = ''
  }
  // 解析模板的 params 字段（逗号分隔参数名），动态生成占位符参数输入项
  const template = templates.value.find((t) => t.templateCode === code)
  const names = template?.params ? template.params.split(',').map((s) => s.trim()).filter(Boolean) : []
  templateParamItems.value = names.map((name) => ({ name, value: '' }))
}

// 模板占位符参数输入项（选择模板后展示）
const templateParamItems = ref([])

// 模板参数校验：所有占位符参数必填
const validateTemplateParams = () => {
  const missing = templateParamItems.value.filter((p) => !p.value).map((p) => p.name)
  if (missing.length > 0) {
    ElMessage.warning(`模板参数缺失: ${missing.join(',')}`)
    return false
  }
  return true
}

// 汇总模板占位符参数
const buildTemplateParams = () => {
  const params = {}
  templateParamItems.value.forEach((p) => {
    params[p.name] = p.value
  })
  return params
}

const formRules = {
  to: [{ required: true, message: '收件人不能为空', trigger: 'blur' }],
  subject: [
    {
      validator: (rule, value, callback) => {
        !form.templateCode && !value ? callback(new Error('不使用模板时邮件主题必填')) : callback()
      },
      trigger: 'blur'
    }
  ],
  content: [
    {
      validator: (rule, value, callback) => {
        !form.templateCode && !value ? callback(new Error('不使用模板时邮件正文必填')) : callback()
      },
      trigger: 'blur'
    }
  ]
}

// 加载模板选项和操作列表
const loadOptions = async () => {
  const [templateRes, operationRes] = await Promise.all([
    api.getTemplatePage({ pageNum: 1, pageSize: 100, status: 0 }),
    api.getOperations()
  ])
  templates.value = templateRes.data.records || []
  operations.value = operationRes.data || []
}

// 发送邮件（需二次确认）
const handleSend = async () => {
  try {
    await formRef.value.validate()
  } catch {
    return
  }
  // 使用模板时校验占位符参数
  if (form.templateCode && !validateTemplateParams()) {
    return
  }
  ElMessageBox.confirm('确定发送该邮件吗？', '提示', { type: 'info' })
    .then(async () => {
      loading.value = true
      try {
        await api.sendMail(
          {
            to: form.to,
            cc: form.cc || undefined,
            bcc: form.bcc || undefined,
            templateCode: form.templateCode || undefined,
            params: form.templateCode ? buildTemplateParams() : undefined,
            subject: form.templateCode ? undefined : form.subject,
            content: form.templateCode ? undefined : form.content
          },
          fileList.value
        )
        ElMessage.success('邮件发送成功')
        // 清空表单便于继续发送
        form.to = ''
        form.cc = ''
        form.bcc = ''
        form.subject = ''
        form.content = ''
        form.templateCode = ''
        templateParamItems.value = []
        fileList.value = []
      } finally {
        loading.value = false
      }
    })
    .catch(() => {})
}

onMounted(loadOptions)
</script>

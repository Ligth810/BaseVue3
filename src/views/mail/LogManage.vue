<template>
  <div class="page-container">
    <el-card shadow="never">
      <!-- 搜索栏 -->
      <div class="search-bar">
        <el-input v-model="query.accountName" placeholder="邮箱账号名称" clearable style="width: 180px" @keyup.enter="loadList" />
        <el-input v-model="query.toAddress" placeholder="收件人" clearable style="width: 180px" @keyup.enter="loadList" />
        <el-input v-model="query.subject" placeholder="邮件主题" clearable style="width: 180px" @keyup.enter="loadList" />
        <el-select v-model="query.status" placeholder="发送结果" clearable style="width: 120px">
          <el-option label="成功" :value="0" />
          <el-option label="失败" :value="1" />
        </el-select>
        <el-button type="primary" :icon="Search" @click="loadList">查询</el-button>
        <el-button :icon="Refresh" @click="handleReset">重置</el-button>
      </div>

      <!-- 发送记录列表 -->
      <el-table :data="tableData" v-loading="loading" border stripe>
        <el-table-column prop="accountName" label="发送账号" min-width="120" show-overflow-tooltip />
        <el-table-column prop="toAddress" label="收件人" min-width="170" show-overflow-tooltip />
        <el-table-column prop="ccAddress" label="抄送人" min-width="120" show-overflow-tooltip />
        <el-table-column prop="subject" label="邮件主题" min-width="160" show-overflow-tooltip />
        <el-table-column prop="templateCode" label="模板编码" width="110" show-overflow-tooltip />
        <el-table-column prop="businessType" label="发送场景" width="100" show-overflow-tooltip />
        <el-table-column label="发送结果" width="80" align="center">
          <template #default="{ row }">
            <el-tag :type="row.status === 0 ? 'success' : 'danger'" size="small">{{ row.status === 0 ? '成功' : '失败' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="errorMsg" label="失败原因" min-width="140" show-overflow-tooltip />
        <el-table-column label="发送时间" width="160" show-overflow-tooltip>
          <template #default="{ row }">{{ formatTime(row.sendTime || row.createTime) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="80" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="openDetail(row)">详情</el-button>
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

    <!-- 详情弹窗 -->
    <el-dialog v-model="detailVisible" title="邮件详情" width="640px" destroy-on-close>
      <el-descriptions :column="2" border>
        <el-descriptions-item label="发送账号">{{ detail?.accountName || '-' }}</el-descriptions-item>
        <el-descriptions-item label="发送时间">{{ formatTime(detail?.sendTime) }}</el-descriptions-item>
        <el-descriptions-item label="收件人" :span="2">{{ detail?.toAddress || '-' }}</el-descriptions-item>
        <el-descriptions-item label="抄送人" :span="2">{{ detail?.ccAddress || '-' }}</el-descriptions-item>
        <el-descriptions-item label="密送人" :span="2">{{ detail?.bccAddress || '-' }}</el-descriptions-item>
        <el-descriptions-item label="邮件主题" :span="2">{{ detail?.subject || '-' }}</el-descriptions-item>
        <el-descriptions-item label="模板编码">{{ detail?.templateCode || '-' }}</el-descriptions-item>
        <el-descriptions-item label="发送场景">{{ detail?.businessType || '-' }}</el-descriptions-item>
        <el-descriptions-item label="发送结果">
          <el-tag :type="detail?.status === 0 ? 'success' : 'danger'" size="small">{{ detail?.status === 0 ? '成功' : '失败' }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="messageId">{{ detail?.messageId || '-' }}</el-descriptions-item>
        <el-descriptions-item label="失败原因" :span="2">{{ detail?.errorMsg || '-' }}</el-descriptions-item>
      </el-descriptions>
      <h4 style="margin: 14px 0 8px">邮件正文</h4>
      <div class="detail-content" v-html="detail?.content || '-'"></div>
    </el-dialog>
  </div>
</template>

<script setup>
import { reactive, ref, onMounted } from 'vue'
import { Search, Refresh } from '@element-plus/icons-vue'
import api from '@/api/api.mail'
import { formatTime } from '@/utils/format'

// 查询参数
const query = reactive({ pageNum: 1, pageSize: 10, accountName: '', toAddress: '', subject: '', status: undefined })
const tableData = ref([])
const total = ref(0)
const loading = ref(false)

// 加载列表
const loadList = async () => {
  loading.value = true
  try {
    const res = await api.getLogPage(query)
    tableData.value = res.data.records || []
    total.value = Number(res.data.total || 0)
  } finally {
    loading.value = false
  }
}

// 重置查询条件
const handleReset = () => {
  query.pageNum = 1
  query.accountName = ''
  query.toAddress = ''
  query.subject = ''
  query.status = undefined
  loadList()
}

// 详情
const detailVisible = ref(false)
const detail = ref(null)

const openDetail = (row) => {
  detail.value = row
  detailVisible.value = true
}

onMounted(loadList)
</script>

<style scoped>
.detail-content {
  max-height: 320px;
  overflow: auto;
  padding: 10px;
  border: 1px solid #e6e6e6;
  border-radius: 4px;
  background: #fafafa;
}
</style>

import request from '@/utils/request'

// 邮箱管理相关接口（发件使用配置文件默认QQ邮箱，后端统一入口 /mailplus）
const api = {
  // ==================== 邮件模板 ====================
  // 分页查询邮件模板：POST /mailplus/getTemplatePage
  getTemplatePage(data) {
    return request.post('/mailplus/getTemplatePage', data)
  },
  // 根据 ID 查询邮件模板：POST /mailplus/getTemplateById
  getTemplateById(id) {
    return request.post('/mailplus/getTemplateById', null, { params: { id } })
  },
  // 新增邮件模板：POST /mailplus/addTemplate
  addTemplate(data) {
    return request.post('/mailplus/addTemplate', data)
  },
  // 修改邮件模板：POST /mailplus/updateTemplate
  updateTemplate(data) {
    return request.post('/mailplus/updateTemplate', data)
  },
  // 批量删除邮件模板：POST /mailplus/deleteTemplate
  deleteTemplates(ids) {
    return request.post('/mailplus/deleteTemplate', ids)
  },
  // 模板渲染预览（返回 [主题, 正文]）：POST /mailplus/renderTemplate
  renderTemplate(templateCode, params) {
    return request.post('/mailplus/renderTemplate', { templateCode, params })
  },
  // 获取邮件操作列表（模板 operation 参数可选值）：GET /mailplus/operations
  getOperations() {
    return request.get('/mailplus/operations')
  },

  // ==================== 发送记录 ====================
  // 分页查询发送记录：POST /mailplus/getLogPage
  getLogPage(data) {
    return request.post('/mailplus/getLogPage', data)
  },

  // ==================== 邮件发送 ====================
  // 发送邮件：POST /mailplus/sendJSON（无附件）/ sendMultipart（有附件）
  // 有附件时 bo 作为 JSON part、files 为附件 part
  sendMail(bo, files) {
    if (!files || files.length === 0) {
      return request.post('/mailplus/sendJSON', bo)
    }
    const formData = new FormData()
    formData.append('bo', new Blob([JSON.stringify(bo)], { type: 'application/json' }))
    files.forEach((file) => formData.append('files', file.raw || file))
    return request.post('/mailplus/sendMultipart', formData)
  }
}

export default api

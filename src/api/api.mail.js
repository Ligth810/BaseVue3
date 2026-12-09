import request from '@/utils/request'

// 邮箱管理相关接口（发件使用配置文件默认QQ邮箱）
// 模板/发送接口统一在 MailController（/mail），发送记录在 SysMailLogController（/sysMailLog）
const api = {
  // ==================== 邮件模板 ====================
  // 分页查询邮件模板：POST /mail/getTemplatePage
  getTemplatePage(data) {
    return request.post('/mail/getTemplatePage', data)
  },
  // 根据 ID 查询邮件模板：POST /mail/getTemplateById
  getTemplateById(id) {
    return request.post('/mail/getTemplateById', null, { params: { id } })
  },
  // 新增邮件模板：POST /mail/addTemplate
  addTemplate(data) {
    return request.post('/mail/addTemplate', data)
  },
  // 修改邮件模板：POST /mail/updateTemplate
  updateTemplate(data) {
    return request.post('/mail/updateTemplate', data)
  },
  // 批量删除邮件模板：POST /mail/deleteTemplate
  deleteTemplates(ids) {
    return request.post('/mail/deleteTemplate', ids)
  },
  // 模板渲染预览（返回 [主题, 正文]）：POST /mail/renderTemplate
  renderTemplate(templateCode, params) {
    return request.post('/mail/renderTemplate', { templateCode, params })
  },
  // 获取邮件操作列表（模板 operation 参数可选值）：GET /mail/operations
  getOperations() {
    return request.get('/mail/operations')
  },

  // ==================== 发送记录 ====================
  // 分页查询发送记录：POST /sysMailLog/getLogPage
  getLogPage(data) {
    return request.post('/sysMailLog/getLogPage', data)
  },

  // ==================== 邮件发送 ====================
  // 发送邮件：POST /mail/sendJSON（无附件）/ sendMultipart（有附件）
  // 有附件时 bo 作为 JSON part、files 为附件 part
  sendMail(bo, files) {
    if (!files || files.length === 0) {
      return request.post('/mail/sendJSON', bo)
    }
    const formData = new FormData()
    formData.append('bo', new Blob([JSON.stringify(bo)], { type: 'application/json' }))
    files.forEach((file) => formData.append('files', file.raw || file))
    return request.post('/mail/sendMultipart', formData)
  }
}

export default api

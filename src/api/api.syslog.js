import request from '@/utils/request'

// 日志管理相关接口（操作日志 EventLogController /eventLog/**、系统日志 SystemLogController /systemLog/**）
const api = {
  // ========== 操作日志 ==========

  // 分页查询操作日志：POST /eventLog/getEventLogPageList
  getEventLogPageList(data) {
    return request.post('/eventLog/getEventLogPageList', data)
  },
  // 获取操作日志类型列表：GET /eventLog/getLogTypes（裸数组）
  getLogTypes() {
    return request.get('/eventLog/getLogTypes')
  },
  // 获取用户类型列表：POST /userType/getUserType（裸数组，[{typeDm, typeName}]）
  getUserType() {
    return request.post('/userType/getUserType')
  },

  // ========== 系统日志 ==========

  // 分页查询系统日志：POST /systemLog/getSystemLogPage（R<Page> 包装）
  getSystemLogPage(data) {
    return request.post('/systemLog/getSystemLogPage', data)
  },
  // 获取所有操作模块名：GET /systemLog/getAllTitle
  getAllTitle() {
    return request.get('/systemLog/getAllTitle')
  },
  // 获取所有业务类型：GET /systemLog/getBusinessTypes（裸数组，顺序即枚举值）
  getBusinessTypes() {
    return request.get('/systemLog/getBusinessTypes')
  },
  // 获取所有请求方式：GET /systemLog/getAllRequestMethods
  getAllRequestMethods() {
    return request.get('/systemLog/getAllRequestMethods')
  },
  // 获取操作状态列表：GET /systemLog/getStatusList（裸数组）
  getStatusList() {
    return request.get('/systemLog/getStatusList')
  },
  // 获取所有日志级别：GET /systemLog/getLogRates（裸数组）
  getLogRates() {
    return request.get('/systemLog/getLogRates')
  },
  // 导出操作日志（Excel 文件流）：POST /eventLog/export
  exportEventLog(data) {
    return request.post('/eventLog/export', data, { responseType: 'blob' })
  },
  // 导出系统日志（Excel 文件流）：POST /systemLog/export
  exportSystemLog(data) {
    return request.post('/systemLog/export', data, { responseType: 'blob' })
  },
  // 获取系统日志详情：GET /systemLog/getLogInfoById?id=
  getSystemLogDetail(id) {
    return request.get('/systemLog/getLogInfoById', { params: { id } })
  }
}

export default api

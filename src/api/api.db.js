import request from '@/utils/request'

// 数据库信息相关接口（后端 TableController /mcp/**，页面仅超级管理员可见）
const api = {
  // 获取数据库表数量：POST /mcp/getTableNum
  getTableNum() {
    return request.post('/mcp/getTableNum')
  },
  // 获取数据库表名称列表：POST /mcp/getTableNames
  getTableNames() {
    return request.post('/mcp/getTableNames')
  },
  // 获取表结构信息：POST /mcp/getTableInfo?tableName=
  getTableInfo(tableName) {
    return request.post('/mcp/getTableInfo', null, { params: { tableName } })
  },
  // 获取表字段数量：POST /mcp/getTableColumnsCount?tableName=
  getTableColumnsCount(tableName) {
    return request.post('/mcp/getTableColumnsCount', null, { params: { tableName } })
  },
  // 根据 SQL 查询数据：POST /mcp/getDataBySql?sql=（仅 SELECT）
  getDataBySql(sql) {
    return request.post('/mcp/getDataBySql', null, { params: { sql } })
  },
  // 根据 SQL 执行更新：POST /mcp/executeUpdateBySql?sql=（仅 INSERT/UPDATE/DELETE）
  executeUpdateBySql(sql) {
    return request.post('/mcp/executeUpdateBySql', null, { params: { sql } })
  }
}

export default api

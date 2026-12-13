import request from '@/utils/request'

// 数据库信息相关接口（后端 TableController /mcp/**，页面仅超级管理员可见）
// 后端基于 dynamic-datasource 支持数据源切换：master = MySQL，其他数据源 = PostgreSQL
const api = {
  // 获取数据源名称列表：POST /mcp/getDataSourceNames
  getDataSourceNames() {
    return request.post('/mcp/getDataSourceNames')
  },
  // 获取数据库表数量：POST /mcp/getTableNum?dsName=
  getTableNum(dsName) {
    return request.post('/mcp/getTableNum', null, { params: { dsName } })
  },
  // 获取数据库表名称列表：POST /mcp/getTableNames?dsName=
  getTableNames(dsName) {
    return request.post('/mcp/getTableNames', null, { params: { dsName } })
  },
  // 获取表结构信息：POST /mcp/getTableInfo?dsName=&tableName=
  getTableInfo(dsName, tableName) {
    return request.post('/mcp/getTableInfo', null, { params: { dsName, tableName } })
  },
  // 获取表字段数量：POST /mcp/getTableColumnsCount?dsName=&tableName=
  getTableColumnsCount(dsName, tableName) {
    return request.post('/mcp/getTableColumnsCount', null, { params: { dsName, tableName } })
  },
  // 根据 SQL 查询数据：POST /mcp/getDataBySql?dsName=&sql=（仅 SELECT）
  getDataBySql(dsName, sql) {
    return request.post('/mcp/getDataBySql', null, { params: { dsName, sql } })
  },
  // 根据 SQL 执行更新：POST /mcp/executeUpdateBySql?dsName=&sql=（仅 INSERT/UPDATE/DELETE）
  executeUpdateBySql(dsName, sql) {
    return request.post('/mcp/executeUpdateBySql', null, { params: { dsName, sql } })
  }
}

export default api

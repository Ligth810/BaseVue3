import request from '@/utils/request'

// 通知公告相关接口（后端 SysNoticeController /notice/**，仅超管页面）
const api = {
  // 分页查询通知公告列表：POST /notice/list
  getNoticeList(data) {
    return request.post('/notice/list', data)
  },
  // 根据 ID 查询公告详情：POST /notice/getNoticeByNoticeId?noticeId=
  getNoticeByNoticeId(noticeId) {
    return request.post('/notice/getNoticeByNoticeId', null, { params: { noticeId } })
  },
  // 新增通知公告：POST /notice/addNotice
  addNotice(data) {
    return request.post('/notice/addNotice', data)
  },
  // 编辑通知公告：POST /notice/editNotice
  editNotice(data) {
    return request.post('/notice/editNotice', data)
  },
  // 删除通知公告：POST /notice/removeNoticeById?noticeId=
  removeNoticeById(noticeId) {
    return request.post('/notice/removeNoticeById', null, { params: { noticeId } })
  },
  // 批量删除通知公告：POST /notice/removeNoticeByIds（数组请求体）
  removeNoticeByIds(noticeIds) {
    return request.post('/notice/removeNoticeByIds', noticeIds)
  },
  // 通知类型列表：POST /notice/getNoticeTypeList
  getNoticeTypeList() {
    return request.post('/notice/getNoticeTypeList')
  },
  // 通知状态列表：POST /notice/getNoticeStatusList
  getNoticeStatusList() {
    return request.post('/notice/getNoticeStatusList')
  }
}

export default api

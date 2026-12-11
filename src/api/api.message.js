import request from '@/utils/request'

// 消息记录相关接口（SysMessageController /resource/message/**）
const api = {
  // 查询当前用户消息盒子数据：GET /resource/message/box（R<SysMessageBoxVo>，分 systemList/noticeList/workflowList 三类）
  getMessageBox() {
    return request.get('/resource/message/box')
  }
}

export default api

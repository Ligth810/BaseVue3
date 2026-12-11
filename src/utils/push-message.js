// 推送消息解析与分组工具（参考 RuoYi-Vue-Plus plus-ui 的 utils/push-message.ts）
// 后端 PushPayloadDTO 结构：{ messageId, type, source, message, data, path, timestamp }

export const PUSH_MESSAGE_TYPE = {
  MESSAGE: 'message',
  NOTICE: 'notice',
  LLM: 'llm',
  CUSTOM: 'custom'
}

export const PUSH_MESSAGE_SOURCE = {
  BACKEND: 'backend',
  NOTICE: 'notice',
  WORKFLOW: 'workflow',
  LLM: 'llm',
  CLIENT: 'client'
}

// 消息盒子分组
export const NOTICE_GROUP = {
  SYSTEM: 'system',
  NOTICE: 'notice',
  WORKFLOW: 'workflow'
}

// 进入消息盒子的消息类型（排除 LLM/CUSTOM 等不入盒子的消息）
const MESSAGE_CENTER_TYPES = new Set([PUSH_MESSAGE_TYPE.MESSAGE, PUSH_MESSAGE_TYPE.NOTICE])

// 解析推送消息体：入参为原始字符串（自动 JSON 解析）或已解析对象，非 JSON 文本按纯文本系统消息处理
export const parsePushMessage = (raw) => {
  let payload = null
  try {
    payload = typeof raw === 'string' ? JSON.parse(raw) : raw
  } catch {
    payload = null
  }
  if (!payload || typeof payload !== 'object') {
    return {
      type: PUSH_MESSAGE_TYPE.MESSAGE,
      source: PUSH_MESSAGE_SOURCE.BACKEND,
      messageId: undefined,
      message: raw == null ? '' : String(raw),
      data: null,
      path: undefined,
      timestamp: Date.now()
    }
  }
  return {
    type: payload.type ?? PUSH_MESSAGE_TYPE.MESSAGE,
    source: payload.source ?? PUSH_MESSAGE_SOURCE.BACKEND,
    messageId: payload.messageId,
    message: payload.message ?? '',
    data: payload.data ?? null,
    path: payload.path,
    timestamp: payload.timestamp ?? Date.now()
  }
}

// 是否需要写入消息盒子
export const shouldAppendNotice = (payload) => {
  return MESSAGE_CENTER_TYPES.has(payload.type ?? PUSH_MESSAGE_TYPE.MESSAGE)
}

// 按类型/来源解析消息分组（通知公告 > 工作流 > 系统）
export const resolveNoticeGroup = (payload) => {
  if (payload.type === PUSH_MESSAGE_TYPE.NOTICE || payload.source === PUSH_MESSAGE_SOURCE.NOTICE) {
    return NOTICE_GROUP.NOTICE
  }
  if (payload.source === PUSH_MESSAGE_SOURCE.WORKFLOW) {
    return NOTICE_GROUP.WORKFLOW
  }
  return NOTICE_GROUP.SYSTEM
}

// 按分组生成消息标题
export const resolveNoticeTitle = (payload) => {
  const group = resolveNoticeGroup(payload)
  if (group === NOTICE_GROUP.NOTICE) return '通知公告消息'
  if (group === NOTICE_GROUP.WORKFLOW) return '工作流消息'
  return '系统消息'
}

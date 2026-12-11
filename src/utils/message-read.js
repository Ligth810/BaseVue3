// 消息已读状态本地存储（按用户维度保存已读消息ID列表）
// 参考 RuoYi-Vue-Plus plus-ui 的 utils/message-read.ts 实现：
// 已读状态仅存浏览器 localStorage，换浏览器/清缓存后会恢复为未读
const MESSAGE_READ_KEY = 'message_read_ids'
// 已读ID最多保留条数，超出后截断（保留新写入的）
const MAX_READ_IDS = 300

const buildCacheKey = (userId) => `${MESSAGE_READ_KEY}:${userId}`

// 已读ID列表规范化：字符串化、去重、截断到上限
const normalizeIds = (ids) => {
  const values = ids.map(item => String(item)).filter(item => !!item)
  return Array.from(new Set(values)).slice(0, MAX_READ_IDS)
}

// 获取用户已读消息ID列表
export const getMessageReadIds = (userId) => {
  if (!userId) return []
  try {
    const ids = JSON.parse(localStorage.getItem(buildCacheKey(userId)) || '[]')
    return Array.isArray(ids) ? normalizeIds(ids) : []
  } catch {
    return []
  }
}

// 判断某条消息是否已读
export const isMessageRead = (userId, messageId) => {
  if (!userId || messageId === undefined || messageId === null) return false
  return getMessageReadIds(userId).includes(String(messageId))
}

// 标记单条消息已读
export const markMessageRead = (userId, messageId) => {
  if (!userId || messageId === undefined || messageId === null) return []
  return markMessageReadBatch(userId, [messageId])
}

// 批量标记消息已读
export const markMessageReadBatch = (userId, messageIds) => {
  if (!userId) return []
  const next = normalizeIds([...messageIds, ...getMessageReadIds(userId)])
  localStorage.setItem(buildCacheKey(userId), JSON.stringify(next))
  return next
}

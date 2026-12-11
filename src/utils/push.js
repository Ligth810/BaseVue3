import { useUserStore } from '@/stores/user'

// 消息推送连接（后端 common-push 模块，默认 SSE 传输方式）
// 参考 RuoYi-Vue-Plus plus-ui 的 utils/push.ts 实现：
// 1. EventSource 无法携带请求头，token 通过 query 参数传递（Sa-Token 支持参数读取）
// 2. 收到 kicked（同 token 新连接顶掉旧连接）必须主动 close：
//    否则浏览器自动重连会与另一端互相顶掉，形成连接乒乓，通知时有时无
// 3. kicked 后窗口重新聚焦/可见/恢复联网时再延迟重连
// 服务端推送事件名 message，data 为 PushPayloadDTO JSON：
//   { messageId, type, source, message, data, path, timestamp }
// 另有：心跳 comment（不会进 onmessage）、纯文本 kicked 控制消息

let source = null
let kicked = false
let resumeTimer = null
let lastOnMessage = null
let lastOnKicked = null

const buildUrl = () => {
  const userStore = useUserStore()
  return `/api/resource/message?satoken=${encodeURIComponent(userStore.token || '')}`
}

const openConnection = () => {
  // TODO 临时调试日志，定位推送问题后删除
  console.log('[推送] 开始建立 SSE 连接：', buildUrl())
  const mySource = new EventSource(buildUrl())
  source = mySource
  mySource.onopen = () => console.log('[推送] SSE 连接已建立')
  mySource.onmessage = (e) => {
    // TODO 临时调试日志，定位推送问题后删除
    console.log('[推送] 收到原始消息：', e.data)
    if (e.data === 'kicked') {
      kicked = true
      // 只关闭当前这条被踢的连接，不能动模块级的 source（它可能已被更新的连接替换），
      // 否则会误关新连接，造成多个连接互相顶掉无法稳定
      mySource.close()
      if (source === mySource) {
        source = null
      }
      lastOnKicked && lastOnKicked()
      return
    }
    let payload = { message: e.data }
    try {
      payload = JSON.parse(e.data)
    } catch {
      // 非 JSON 文本按纯文本消息处理
    }
    lastOnMessage && lastOnMessage(payload)
  }
  // 常规断线由 EventSource 自动重连，无需处理
  mySource.onerror = (e) => console.log('[推送] SSE 连接异常（将自动重连）', e)
}

// 初始化推送连接（重复调用会先关闭旧连接再建新连接）
export function initMessagePush(onMessage, onKicked) {
  closeMessagePush()
  kicked = false
  lastOnMessage = onMessage
  lastOnKicked = onKicked
  openConnection()
}

export function closeMessagePush() {
  if (source) {
    source.close()
    source = null
  }
}

// kicked 后窗口重新聚焦/可见/恢复联网时，延迟恢复连接（避免与另一端握手竞争）
const resumeIfNeeded = () => {
  if (!kicked || source) return
  const userStore = useUserStore()
  if (!userStore.token || document.visibilityState !== 'visible') return
  if (resumeTimer) clearTimeout(resumeTimer)
  resumeTimer = setTimeout(() => {
    resumeTimer = null
    if (kicked && !source) {
      kicked = false
      openConnection()
    }
  }, 300)
}

window.addEventListener('focus', resumeIfNeeded)
document.addEventListener('visibilitychange', resumeIfNeeded)
window.addEventListener('online', resumeIfNeeded)

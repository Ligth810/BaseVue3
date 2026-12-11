import { useUserStore } from '@/stores/user'

// AI 对话流式接口（后端 ChatController /AIChat/**）
// chatAdvanced：POST /AIChat/chat?prompt=，SSE 事件流，每条 data 为 ChatCompletionResponse JSON
// ChatStreamText：GET /AIChat/ChatStreamText?prompt=，纯文本流（data: 分块\n\n，结束发送 data: [DONE]）
// 两种格式均兼容：按响应 Content-Type 自动选择解析方式

// 流式对话：onChunk 收到正式回答内容时回调；onReasoning 收到思考过程时回调（推理模型先输出）
export async function chatStream(prompt, onChunk, onReasoning) {
  const userStore = useUserStore()
  const response = await fetch('/api/AIChat/chat', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
      satoken: userStore.token || ''
    },
    body: new URLSearchParams({ prompt })
  })

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`)
  }

  // 后端未开启流式时会整块返回内容，逐块累加即可兼容
  const isSse = (response.headers.get('content-type') || '').includes('text/event-stream')
  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''

  const handleDelta = (delta) => {
    if (!delta) return
    if (delta.content) onChunk && onChunk(delta.content)
    if (delta.reasoning_content) onReasoning && onReasoning(delta.reasoning_content)
  }

  // SSE 行解析：data:{...}（ChatCompletionResponse JSON）
  const parseSseLine = (line) => {
    const trimmed = line.trim()
    if (!trimmed || !trimmed.startsWith('data:')) return
    const dataStr = trimmed.slice(5).trim()
    if (!dataStr || dataStr === '[DONE]') return
    try {
      const data = JSON.parse(dataStr)
      if (data.choices && data.choices.length > 0) {
        handleDelta(data.choices[0].delta)
      }
    } catch (e) {
      // 忽略解析错误
    }
  }

  // 纯文本流解析：data: 分块
  const parseTextLine = (line) => {
    const trimmed = line.trim()
    if (!trimmed.startsWith('data:')) return
    const chunk = trimmed.slice(5).replace(/^ /, '')
    if (!chunk || chunk === '[DONE]') return
    onChunk && onChunk(chunk)
  }

  const parseLine = isSse ? parseSseLine : parseTextLine

  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    buffer += decoder.decode(value, { stream: true })
    const lines = buffer.split('\n')
    // 最后一段可能是不完整的行，留到下一批处理
    buffer = lines.pop() || ''
    for (const line of lines) {
      parseLine(line)
    }
  }
  // 处理流结束后缓冲区中剩余的最后一行
  if (buffer.trim()) {
    parseLine(buffer)
  }
}

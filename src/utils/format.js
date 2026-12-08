// 通用格式化工具

// 时间格式化：适配后端返回的毫秒时间戳或字符串
export function formatTime(time) {
  if (!time) return '-'
  const date = typeof time === 'number' ? new Date(time) : new Date(String(time).replace(/-/g, '/'))
  if (Number.isNaN(date.getTime())) return String(time)
  const pad = (n) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
}

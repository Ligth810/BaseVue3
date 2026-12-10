// 从文件流响应中下载导出文件（解析 content-disposition 中的文件名，兼容 filename*=utf-8'' 格式）
export function downloadByResponse(response, fallbackName) {
  const blob = new Blob([response.data])
  const url = window.URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  let filename = fallbackName
  const contentDisposition = response.headers['content-disposition']
  if (contentDisposition) {
    const match = contentDisposition.match(/filename\*=utf-8''([^;]+)/) || contentDisposition.match(/filename="?([^";]+)"?/)
    if (match) filename = decodeURIComponent(match[1])
  }
  link.download = filename
  link.click()
  window.URL.revokeObjectURL(url)
}

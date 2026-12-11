import request from '@/utils/request'

// 文件上传（后端 FileUploadController /upload/**）
// 上传单个文件到阿里云 OSS：POST /upload/upload（FormData 字段名 file），返回文件访问 URL
export function uploadFile(file) {
  const formData = new FormData()
  formData.append('file', file)
  return request.post('/upload/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
}

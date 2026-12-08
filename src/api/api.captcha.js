import request from '@/utils/request'

// 图形验证码：POST /captchaPlus/picCodeStream
// 后端返回 PNG 图片流，captchaKey 通过响应头 Captcha-Key 返回
export function getPicCode() {
  return request.post('/captchaPlus/picCodeStream', null, { responseType: 'blob' })
}

// 从响应中提取验证码图片 URL 和 key
export async function fetchPicCode() {
  const response = await getPicCode()
  const captchaKey = response.headers['captcha-key']
  if (!captchaKey) {
    throw new Error('获取验证码 key 失败')
  }
  // blob 转为可直接用于 img 标签的 URL
  const url = URL.createObjectURL(response.data)
  return { url, captchaKey }
}

<template>
  <div class="chat-page">
    <el-card shadow="never" class="chat-card">
      <template #header>
        <div class="chat-header">
          <div class="chat-header-left">
            <el-icon class="header-icon"><ChatDotRound /></el-icon>
            <span>AI 对话</span>
          </div>
          <el-button size="small" :icon="Delete" :disabled="loading || messages.length === 0" @click="handleClear">
            清空对话
          </el-button>
        </div>
      </template>

      <!-- 消息列表 -->
      <el-scrollbar ref="scrollRef" class="chat-messages">
        <el-empty v-if="messages.length === 0" description="开始和 AI 助手对话吧" />
        <div v-for="(msg, index) in messages" :key="index" class="msg-row" :class="msg.role">
          <el-avatar v-if="msg.role === 'assistant'" :size="32" class="ai-avatar">
            <el-icon><MagicStick /></el-icon>
          </el-avatar>
          <div class="msg-bubble">
            <!-- 推理模型的思考过程 -->
            <el-collapse v-if="msg.reasoning" v-model="msg.expanded" class="reasoning-collapse">
              <el-collapse-item name="reasoning">
                <template #title>
                  <span class="reasoning-title">
                    <el-icon v-if="msg.loading && !msg.content" class="is-loading reasoning-spin"><Loading /></el-icon>
                    {{ msg.content ? '思考过程' : 'AI 正在思考…' }}
                  </span>
                </template>
                <div class="reasoning-content">{{ msg.reasoning }}</div>
              </el-collapse-item>
            </el-collapse>
            <div v-if="msg.content" class="msg-content">
              {{ msg.content }}<span v-if="msg.loading" class="stream-cursor" />
            </div>
            <div v-else-if="msg.role === 'assistant' && !msg.reasoning" class="msg-waiting">
              <el-icon class="is-loading"><Loading /></el-icon>
              <span>{{ msg.loading ? '正在连接 AI 服务，请稍候…' : 'AI 未返回内容，请稍后重试' }}</span>
            </div>
          </div>
          <el-avatar v-if="msg.role === 'user'" :size="32" :src="userStore.userInfo?.userPic || ''" class="user-avatar">
            <el-icon><UserFilled /></el-icon>
          </el-avatar>
        </div>
      </el-scrollbar>

      <!-- 输入区 -->
      <div class="chat-input">
        <el-input
          v-model="inputText"
          type="textarea"
          :rows="3"
          resize="none"
          placeholder="输入你想问的内容，Enter 发送，Shift + Enter 换行"
          @keydown.enter="handleEnter"
        />
        <el-button type="primary" :loading="loading" class="send-btn" @click="handleSend">发送</el-button>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, nextTick } from 'vue'
import { ElMessage } from 'element-plus'
import { Delete } from '@element-plus/icons-vue'
import { chatStream } from '@/api/api.chat'
import { useUserStore } from '@/stores/user'

const userStore = useUserStore()

const messages = ref([])
const inputText = ref('')
const loading = ref(false)
const scrollRef = ref(null)

// 滚动到底部
const scrollToBottom = () => {
  nextTick(() => {
    const wrap = scrollRef.value?.wrapRef
    if (wrap) wrap.scrollTop = wrap.scrollHeight
  })
}

// Enter 发送，Shift+Enter 换行
const handleEnter = (e) => {
  if (e.shiftKey) return
  e.preventDefault()
  handleSend()
}

const handleSend = async () => {
  const prompt = inputText.value.trim()
  if (!prompt) {
    ElMessage.warning('请输入对话内容')
    return
  }
  if (loading.value) return
  messages.value.push({ role: 'user', content: prompt })
  inputText.value = ''
  // reactive 包装保证流式追加内容能实时渲染；思考过程默认展开
  const reply = reactive({ role: 'assistant', content: '', reasoning: '', loading: true, expanded: ['reasoning'] })
  messages.value.push(reply)
  loading.value = true
  scrollToBottom()
  try {
    await chatStream(
      prompt,
      (content) => {
        // 正式回答开始后自动收起思考过程（参考 Predict.vue 的交互）
        if (!reply.content && reply.expanded && reply.expanded.length > 0) {
          reply.expanded = []
        }
        reply.content += content
        scrollToBottom()
      },
      (reasoning) => {
        reply.reasoning += reasoning
        scrollToBottom()
      }
    )
    reply.loading = false
  } catch (e) {
    reply.loading = false
    if (!reply.content) {
      reply.content = '对话请求失败，请稍后重试'
    }
    ElMessage.error('AI 对话失败，请稍后重试')
  } finally {
    loading.value = false
    scrollToBottom()
  }
}

const handleClear = () => {
  messages.value = []
}
</script>

<style scoped>
.chat-page {
  padding: 16px;
}

.chat-card {
  display: flex;
  flex-direction: column;
  height: calc(100vh - 100px);
}

.chat-card :deep(.el-card__body) {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 0;
  padding-top: 0;
}

.chat-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.chat-header-left {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 17px;
  font-weight: 700;
}

.header-icon {
  color: #409eff;
}

.chat-messages {
  flex: 1;
  min-height: 0;
  padding-top: 12px;
}

/* 消息行 */
.msg-row {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  margin-bottom: 16px;
}

.msg-row.user {
  justify-content: flex-end;
}

.ai-avatar {
  flex-shrink: 0;
  background: linear-gradient(135deg, #5b9dff 0%, #2563eb 100%);
  color: #fff;
}

.user-avatar {
  flex-shrink: 0;
}

.msg-bubble {
  max-width: 78%;
  padding: 12px 16px;
  border-radius: 12px;
  background: #f5f7fa;
  color: #303133;
  font-size: 14px;
  line-height: 1.75;
}

.msg-row.user .msg-bubble {
  background: #d9ecff;
}

.msg-content {
  white-space: pre-wrap;
  word-break: break-word;
}

.msg-waiting {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #909399;
  font-size: 13px;
}

/* 思考过程折叠面板 */
.reasoning-collapse {
  margin-bottom: 8px;
  border: none;
}

.reasoning-collapse :deep(.el-collapse-item__header) {
  border-bottom: none;
  background: #eef1f6;
  border-radius: 8px;
  padding: 0 12px;
  font-weight: 600;
  color: #606266;
  height: 34px;
  line-height: 34px;
}

.reasoning-collapse :deep(.el-collapse-item__wrap) {
  border-bottom: none;
  background: transparent;
}

.reasoning-collapse :deep(.el-collapse-item__content) {
  padding-bottom: 0;
}

.reasoning-title {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.reasoning-spin {
  color: #409eff;
}

.reasoning-content {
  max-height: 220px;
  overflow-y: auto;
  margin-top: 8px;
  padding: 12px;
  background: #fafbfc;
  border-radius: 8px;
  color: #909399;
  font-size: 13px;
  line-height: 1.7;
  white-space: pre-wrap;
}

/* 流式输出光标 */
.stream-cursor {
  display: inline-block;
  width: 2px;
  height: 1em;
  margin-left: 2px;
  vertical-align: text-bottom;
  background: #409eff;
  animation: blink 1s steps(2, start) infinite;
}

@keyframes blink {
  to {
    visibility: hidden;
  }
}

/* 输入区 */
.chat-input {
  display: flex;
  align-items: stretch;
  gap: 12px;
  padding-top: 12px;
  border-top: 1px solid #ebeef5;
}

.chat-input .el-textarea {
  flex: 1;
}

/* 覆盖 el-button 内置固定高度，让按钮随输入框拉伸等高 */
.chat-input .send-btn {
  width: 90px;
  height: auto;
  font-size: 15px;
}
</style>

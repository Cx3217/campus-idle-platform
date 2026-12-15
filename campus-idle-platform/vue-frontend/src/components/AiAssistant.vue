<template>
  <div class="ai-assistant">
    <!-- 悬浮按钮 -->
    <div
      v-if="!visible"
      class="ai-fab"
      @click="openPanel"
      title="智能助手 小闲">
      <span class="fab-bot">🤖</span>
      <span class="fab-badge">AI</span>
    </div>

    <!-- 聊天面板 -->
    <div v-else class="ai-panel">
      <div class="ai-header">
        <div class="ai-header-left">
          <div class="ai-avatar">🤖</div>
          <div>
            <div class="ai-name">小闲 · 智能助手</div>
            <div class="ai-status"><span class="dot"></span> 在线，随时为你解答</div>
          </div>
        </div>
        <i class="el-icon-close ai-close" @click="visible = false"></i>
      </div>

      <div class="ai-body" ref="aiBody">
        <div class="ai-welcome">
          <div class="welcome-bot">🤖</div>
          <div class="welcome-text">
            <strong>你好呀，我是小闲！👋</strong>
            <p>关于校园闲置平台的问题都可以问我，比如怎么发布、怎么审核、怎么私信卖家～</p>
          </div>
        </div>

        <div v-for="(m, i) in messages" :key="i" class="ai-msg" :class="{ mine: m.role === 'user' }">
          <div class="msg-avatar">{{ m.role === 'user' ? userInitial : '🤖' }}</div>
          <div class="msg-content">{{ m.content }}</div>
        </div>

        <div v-if="loading" class="ai-msg">
          <div class="msg-avatar">🤖</div>
          <div class="msg-content typing">
            <span></span><span></span><span></span>
          </div>
        </div>

        <!-- 快捷问题：仅在第一轮展示 -->
        <div class="quick-questions" v-if="messages.length === 0 && !loading">
          <div class="quick-title">试试问我：</div>
          <div
            v-for="q in quickList"
            :key="q"
            class="quick-item"
            @click="send(q)">
            {{ q }}
          </div>
        </div>
      </div>

      <div class="ai-input">
        <el-input
          v-model="inputText"
          size="small"
          placeholder="问我关于平台的问题..."
          @keyup.native.enter="send()">
        </el-input>
        <el-button
          type="primary"
          size="small"
          icon="el-icon-s-promotion"
          circle
          :loading="loading"
          @click="send()">
        </el-button>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'AiAssistant',
  data() {
    return {
      visible: false,
      inputText: '',
      loading: false,
      messages: [],  // {role:'user'|'assistant', content}
      quickList: [
        '怎么发布闲置物品？',
        '商品审核要多久？',
        '怎么私信卖家？',
        'AI 识图怎么用？'
      ]
    }
  },
  computed: {
    userInitial() {
      try {
        const u = JSON.parse(localStorage.getItem('user') || '{}')
        return (u.nickname || u.username || '我').charAt(0)
      } catch (e) { return '我' }
    }
  },
  methods: {
    openPanel() {
      this.visible = true
      this.$nextTick(() => this.scrollBottom())
    },
    scrollBottom() {
      const el = this.$refs.aiBody
      if (el) el.scrollTop = el.scrollHeight
    },
    send(preset) {
      const text = (preset || this.inputText).trim()
      if (!text || this.loading) return
      this.messages.push({ role: 'user', content: text })
      this.inputText = ''
      this.loading = true
      this.$nextTick(() => this.scrollBottom())

      // 只传最近 10 轮，控制 token
      const history = this.messages.slice(-10).map(m => ({ role: m.role, content: m.content }))
      this.$axios.post('/api/ai/chat', { messages: history }).then(res => {
        if (res.data.code === 200) {
          this.messages.push({ role: 'assistant', content: res.data.data })
        } else {
          this.messages.push({ role: 'assistant', content: res.data.msg || '抱歉，我暂时无法回答～' })
        }
      }).catch(() => {
        this.messages.push({ role: 'assistant', content: '网络开小差了，请稍后再试～（确认后端已重启）' })
      }).finally(() => {
        this.loading = false
        this.$nextTick(() => this.scrollBottom())
      })
    }
  }
}
</script>

<style scoped>
.ai-assistant {
  position: fixed;
  right: 24px;
  bottom: 24px;
  z-index: 2000;
  font-family: "Helvetica Neue", Helvetica, "PingFang SC", "Microsoft YaHei", sans-serif;
}

/* 悬浮按钮 */
.ai-fab {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background: linear-gradient(135deg, #409eff, #7b5cff);
  box-shadow: 0 6px 20px rgba(64, 120, 240, .45);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  position: relative;
  transition: transform .2s;
  animation: float 3s ease-in-out infinite;
}
.ai-fab:hover { transform: scale(1.08); }
.fab-bot { font-size: 30px; }
.fab-badge {
  position: absolute;
  top: -4px;
  right: -4px;
  background: #f56c6c;
  color: #fff;
  font-size: 10px;
  font-weight: 700;
  padding: 2px 5px;
  border-radius: 8px;
  border: 2px solid #fff;
}
@keyframes float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-6px); }
}

/* 聊天面板 */
.ai-panel {
  width: 340px;
  height: 480px;
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 12px 40px rgba(64, 120, 240, .25);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid #eef1f8;
}
.ai-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 16px;
  background: linear-gradient(135deg, #409eff, #7b5cff);
  color: #fff;
}
.ai-header-left { display: flex; align-items: center; gap: 10px; }
.ai-avatar {
  width: 38px; height: 38px; border-radius: 50%;
  background: rgba(255,255,255,.2);
  display: flex; align-items: center; justify-content: center;
  font-size: 21px; border: 1px solid rgba(255,255,255,.4);
}
.ai-name { font-size: 15px; font-weight: 700; }
.ai-status { font-size: 11px; opacity: .9; margin-top: 2px; }
.ai-status .dot {
  display: inline-block; width: 6px; height: 6px; border-radius: 50%;
  background: #67c23a; margin-right: 4px;
}
.ai-close { cursor: pointer; font-size: 16px; opacity: .85; }
.ai-close:hover { opacity: 1; }

.ai-body {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
  background: #f8faff;
}
.ai-welcome {
  display: flex; gap: 10px; margin-bottom: 16px;
}
.welcome-bot {
  width: 34px; height: 34px; border-radius: 50%;
  background: linear-gradient(135deg,#409eff,#7b5cff);
  display: flex; align-items: center; justify-content: center;
  font-size: 18px; flex-shrink: 0;
}
.welcome-text {
  background: #fff; padding: 10px 12px; border-radius: 10px;
  font-size: 12px; color: #606266; line-height: 1.6;
  box-shadow: 0 2px 8px rgba(0,0,0,.04);
}
.welcome-text strong { color: #303133; }
.welcome-text p { margin: 4px 0 0; }

.ai-msg { display: flex; gap: 8px; align-items: flex-start; margin-bottom: 14px; }
.ai-msg.mine { flex-direction: row-reverse; }
.msg-avatar {
  width: 30px; height: 30px; border-radius: 50%; flex-shrink: 0;
  background: linear-gradient(135deg,#409eff,#7b5cff); color: #fff;
  display: flex; align-items: center; justify-content: center; font-size: 13px;
}
.ai-msg.mine .msg-avatar { background: linear-gradient(135deg,#ff9a9e,#fad0c4); }
.msg-content {
  max-width: 78%; padding: 9px 12px; border-radius: 10px;
  background: #fff; font-size: 13px; line-height: 1.6; color: #303133;
  white-space: pre-wrap; word-break: break-word;
  box-shadow: 0 2px 8px rgba(0,0,0,.04);
}
.ai-msg.mine .msg-content {
  background: linear-gradient(135deg,#409eff,#7b5cff); color: #fff;
}

/* 打字动画 */
.typing { display: flex; gap: 4px; align-items: center; padding: 12px; }
.typing span {
  width: 6px; height: 6px; border-radius: 50%; background: #c0c4cc;
  animation: blink 1.2s infinite;
}
.typing span:nth-child(2) { animation-delay: .2s; }
.typing span:nth-child(3) { animation-delay: .4s; }
@keyframes blink { 0%,60%,100% { opacity: .3; } 30% { opacity: 1; } }

/* 快捷问题 */
.quick-questions { margin-top: 4px; }
.quick-title { font-size: 11px; color: #a0a4ac; margin-bottom: 8px; }
.quick-item {
  display: inline-block; font-size: 12px; color: #5b5cff;
  background: #fff; border: 1px solid #d6d9ff; border-radius: 14px;
  padding: 5px 10px; margin: 0 6px 6px 0; cursor: pointer;
  transition: all .2s;
}
.quick-item:hover { background: #5b5cff; color: #fff; border-color: #5b5cff; }

.ai-input {
  display: flex; gap: 8px; align-items: center;
  padding: 10px 12px; border-top: 1px solid #eef1f8; background: #fff;
}
.ai-input .el-input { flex: 1; }

@media (max-width: 500px) {
  .ai-panel { width: calc(100vw - 32px); height: 60vh; }
  .ai-assistant { right: 16px; bottom: 16px; }
}
</style>

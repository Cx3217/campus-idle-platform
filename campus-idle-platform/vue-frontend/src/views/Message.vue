<template>
  <div class="page">
    <NavBar />
    <div class="chat-wrapper">
      <!-- 左侧会话列表 -->
      <div class="chat-sidebar">
        <div class="sidebar-title">💬 我的消息</div>
        <div class="conv-list" v-if="conversations.length">
          <div
            v-for="c in conversations"
            :key="c.id"
            class="conv-item"
            :class="{ active: currentId === c.id }"
            @click="selectUser(c.id)">
            <div class="conv-avatar" :style="avatarStyle(c.avatar, c.name)">{{ avatarText(c.avatar, c.name) }}</div>
            <div class="conv-meta">
              <div class="conv-name">{{ c.name }}</div>
              <div class="conv-preview">{{ c.preview }}</div>
            </div>
            <div class="conv-unread" v-if="c.unread">{{ c.unread }}</div>
          </div>
        </div>
        <el-empty v-else description="暂无会话" :image-size="60"></el-empty>
        <div class="sidebar-hint">点击商品页「私信卖家」即可发起聊天</div>
      </div>

      <!-- 右侧聊天窗口 -->
      <div class="chat-main">
        <template v-if="currentId">
          <div class="chat-header">
            <div class="chat-avatar" :style="avatarStyle(currentAvatar, currentName)">{{ avatarText(currentAvatar, currentName) }}</div>
            <div>
              <div class="chat-title">{{ currentName }}</div>
              <div class="chat-sub">校园闲置 · 私信对话</div>
            </div>
          </div>

          <div class="chat-body" ref="chatBody">
            <div v-if="!chatList.length" class="chat-empty">还没有聊天记录，发句招呼开始对话吧～</div>
            <div
              v-for="m in chatList"
              :key="m.id"
              class="msg-row"
              :class="{ mine: isMine(m) }">
              <div class="msg-avatar" :style="avatarStyle(isMine(m) ? myAvatar : currentAvatar, isMine(m) ? myName : currentName)">
                {{ avatarText(isMine(m) ? myAvatar : currentAvatar, isMine(m) ? myName : currentName) }}
              </div>
              <div class="msg-bubble">
                <div>{{ m.content }}</div>
                <div class="msg-time">{{ formatTime(m) }}</div>
              </div>
            </div>
          </div>

          <div class="chat-input">
            <el-input
              v-model="inputText"
              type="textarea"
              :rows="2"
              maxlength="200"
              placeholder="输入消息，按 Ctrl+Enter 发送"
              @keyup.native.ctrl.enter="sendMessage">
            </el-input>
            <el-button type="primary" icon="el-icon-s-promotion" :loading="sending" @click="sendMessage">发送</el-button>
          </div>
        </template>
        <div v-else class="chat-placeholder">
          <div class="placeholder-icon">💬</div>
          <p>选择一个会话开始聊天</p>
          <p class="placeholder-tip">或在商品详情页点击「私信卖家」</p>
        </div>
      </div>
    </div>
  </div>
</template>
<script>
import NavBar from '@/components/NavBar.vue'
export default {
  components:{NavBar},
  data(){
    return {
      me: null,
      myName: '',
      myAvatar: '',
      users: [],          // 聊过天的用户 [{id,name,avatar}]
      allMsgs: [],        // 与我相关的全部消息
      currentId: null,    // 当前会话对方 id
      inputText: '',
      sending: false,
      pollTimer: null     // 定时拉取新消息
    }
  },
  computed:{
    chatList(){
      if (!this.currentId) return []
      return this.allMsgs.filter(m => this.isWithCurrent(m))
    },
    conversations(){
      // 会话列表：以"实际有消息的对方"为准，聊过天的用户作为补充入口
      const base = {}
      this.users.forEach(u => { base[String(u.id)] = { id: u.id, name: u.name, avatar: u.avatar, preview: '开始聊天吧', unread: 0 } })
      this.allMsgs.forEach(m => {
        const otherId = this.isMine(m) ? m.recvUserId : m.sendUserId
        const key = String(otherId)
        if (!base[key]) {
          const name = m.otherName || ('用户' + otherId)
          base[key] = { id: otherId, name, avatar: null, preview: m.content, unread: 0 }
        } else {
          base[key].preview = m.content
        }
        // 对方发来且未读的消息计入角标
        if (!this.isMine(m) && (m.read === 0 || m.isRead === 0)) base[key].unread++
      })
      return Object.values(base)
    },
    currentName(){
      const u = this.users.find(x => String(x.id) === String(this.currentId))
      if (u) return u.name
      const m = this.allMsgs.find(x => this.isWithCurrent(x))
      return m ? (m.otherName || ('用户' + this.currentId)) : ('用户' + this.currentId)
    },
    currentAvatar(){
      const u = this.users.find(x => String(x.id) === String(this.currentId))
      return u ? u.avatar : ''
    }
  },
  mounted(){
    try {
      const u = JSON.parse(localStorage.getItem('user') || '{}')
      this.me = u.id
      this.myName = u.nickname || u.username || '我'
      this.myAvatar = u.avatar
    } catch (e) { this.me = null }
    // 详情页「私信卖家」带 toUserId / toName 参数
    const to = this.$route.query.toUserId
    if (to) {
      this.currentId = Number(to)
      // 卖家若不在历史会话里，先用昵称补一条，保证左侧列表和顶部标题能显示
      const toName = this.$route.query.toName
      if (toName && !this.users.some(u => String(u.id) === String(to))) {
        this.users.push({ id: Number(to), name: toName, avatar: null })
      }
    }
    this.loadUsers()
    this.loadMsgs()
    if (this.currentId) setTimeout(() => this.markRead(), 300)
    // 每 5 秒刷新，实时看到对方回复
    this.pollTimer = setInterval(() => { this.loadMsgs(true) }, 5000)
  },
  beforeDestroy(){
    if (this.pollTimer) clearInterval(this.pollTimer)
  },
  methods:{
    formatTime(m){
      const t = m.time || m.createTime
      if (!t) return ''
      const s = String(t)
      return s.length >= 16 ? s.substring(5, 16) : s
    },
    isMine(m){ return this.me != null && String(m.sendUserId) === String(this.me) },
    isWithCurrent(m){
      if (!this.currentId) return false
      return String(m.sendUserId) === String(this.currentId) || String(m.recvUserId) === String(this.currentId)
    },
    avatarText(avatar, name){
      if (avatar && String(avatar).indexOf('preset:') === 0) {
        const parts = String(avatar).substring(7).split('|')
        return parts[1] || '😊'
      }
      if (avatar) return ''
      return String(name || '用').charAt(0)
    },
    avatarStyle(avatar, name){
      if (avatar && String(avatar).indexOf('preset:') === 0) {
        return { background: String(avatar).substring(7).split('|')[0] }
      }
      if (avatar) return { backgroundImage: 'url(' + avatar + ')', backgroundSize: 'cover', backgroundPosition: 'center' }
      const palette = ['#409eff,#7b5cff','#ff9a9e,#fad0c4','#84fab0,#8fd3f4','#f6d365,#fda085']
      const idx = (String(name || '用').charCodeAt(0) || 0) % palette.length
      return { background: 'linear-gradient(135deg,' + palette[idx] + ')' }
    },
    loadUsers(){
      this.$axios.get('/api/message/users').then(res => {
        if (res.data.code === 200) {
          const serverUsers = res.data.data || []
          // 合并：保留 currently 选中的卖家（带 toName）条目，避免被覆盖后顶部显示"用户X"
          const to = this.$route.query.toUserId
          const toName = this.$route.query.toName
          if (to && toName && !serverUsers.some(u => String(u.id) === String(to))) {
            serverUsers.push({ id: Number(to), name: toName, avatar: null })
          }
          this.users = serverUsers
        }
      }).catch(() => {})
    },
    loadMsgs(silent){
      const params = this.currentId ? { withUserId: this.currentId } : {}
      this.$axios.get('/api/message/list', { params }).then(res => {
        if (res.data.code === 200) {
          const list = res.data.data || []
          const changed = list.length !== this.allMsgs.length
          this.allMsgs = list
          if (changed || !silent) this.$nextTick(() => this.scrollBottom())
        }
      }).catch(() => {})
    },
    selectUser(id){
      this.currentId = id
      this.loadMsgs()
      this.markRead()
    },
    markRead(){
      // 把当前会话中对方发来的未读消息标为已读
      const unread = this.allMsgs.filter(m => !this.isMine(m) && (m.read === 0 || m.isRead === 0))
      unread.forEach(m => {
        this.$axios.post('/api/message/read', { id: m.id }).catch(() => {})
      })
      if (unread.length) setTimeout(() => this.loadUsers(), 300)
    },
    scrollBottom(){
      const el = this.$refs.chatBody
      if (el) el.scrollTop = el.scrollHeight
    },
    sendMessage(){
      const text = this.inputText.trim()
      if (!text) return this.$message.warning('请输入消息内容')
      if (!this.currentId) return this.$message.warning('请先选择一个会话')
      this.sending = true
      this.$axios.post('/api/message/send', { recvUserId: this.currentId, content: text }).then(res => {
        if (res.data.code === 200) {
          this.inputText = ''
          this.loadMsgs()
          this.loadUsers()
        } else {
          this.$message.error(res.data.msg || '发送失败')
        }
      }).catch(() => {
        this.$message.error('发送失败，请确认后端已重启')
      }).finally(() => { this.sending = false })
    }
  },
  watch:{
    '$route.query.toUserId'(val){
      if (val) {
        this.currentId = Number(val)
        const toName = this.$route.query.toName
        if (toName && !this.users.some(u => String(u.id) === String(val))) {
          this.users.push({ id: Number(val), name: toName, avatar: null })
        }
        this.loadMsgs()
        setTimeout(() => this.markRead(), 300)
      }
    }
  }
}
</script>
<style scoped>
.page{ background:#f5f7fa; min-height:100vh; }
.chat-wrapper{
  max-width:1100px; height:calc(100vh - 120px); min-height:520px;
  margin:24px auto; background:#fff; border-radius:16px; overflow:hidden;
  box-shadow:0 8px 30px rgba(64,120,240,.12);
  display:flex;
}
/* 左侧会话列表 */
.chat-sidebar{
  width:280px; flex-shrink:0; border-right:1px solid #eef1f8;
  display:flex; flex-direction:column; background:#fafbff;
}
.sidebar-title{
  padding:20px; font-size:17px; font-weight:700; color:#1f2d3d;
  border-bottom:1px solid #eef1f8;
}
.conv-list{ flex:1; overflow-y:auto; }
.conv-item{
  display:flex; align-items:center; gap:12px; padding:14px 16px;
  cursor:pointer; border-bottom:1px solid #f0f2f8; transition:background .2s;
}
.conv-item:hover{ background:#f0f5ff; }
.conv-item.active{ background:linear-gradient(135deg,#eaf2ff,#f2ecff); }
.conv-avatar,.chat-avatar,.msg-avatar{
  border-radius:50%; color:#fff; display:flex; align-items:center; justify-content:center;
  font-size:16px; flex-shrink:0; background-size:cover; background-position:center;
}
.conv-avatar{ width:42px; height:42px; }
.conv-unread{
  min-width:18px; height:18px; line-height:18px; padding:0 5px; border-radius:9px;
  background:#f56c6c; color:#fff; font-size:11px; text-align:center; flex-shrink:0;
}
.conv-meta{ min-width:0; flex:1; }
.conv-name{ font-size:14px; font-weight:600; color:#303133; margin-bottom:4px; }
.conv-preview{
  font-size:12px; color:#909399; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;
}
.sidebar-hint{ padding:12px 16px; font-size:11px; color:#b0b4bd; text-align:center; border-top:1px solid #eef1f8; }

/* 右侧聊天窗口 */
.chat-main{ flex:1; display:flex; flex-direction:column; min-width:0; }
.chat-header{
  display:flex; align-items:center; gap:12px; padding:16px 22px;
  border-bottom:1px solid #eef1f8;
}
.chat-avatar{ width:44px; height:44px; font-size:20px; }
.chat-title{ font-size:16px; font-weight:700; color:#1f2d3d; }
.chat-sub{ font-size:12px; color:#a0a4ac; margin-top:2px; }
.chat-body{
  flex:1; overflow-y:auto; padding:20px 22px; background:#f8faff;
}
.chat-empty{ text-align:center; color:#c0c4cc; font-size:13px; padding:40px 0; }
.msg-row{ display:flex; align-items:flex-start; gap:10px; margin-bottom:18px; }
.msg-row.mine{ flex-direction:row-reverse; }
.msg-avatar{ width:34px; height:34px; font-size:14px; }
.msg-bubble{
  max-width:65%; padding:10px 14px; border-radius:12px; font-size:14px; line-height:1.6;
  background:#fff; color:#303133; box-shadow:0 2px 8px rgba(0,0,0,.04);
  word-break:break-word;
}
.msg-row.mine .msg-bubble{
  background:linear-gradient(135deg,#409eff,#7b5cff); color:#fff;
}
.msg-time{ font-size:11px; color:#c0c4cc; margin-top:4px; text-align:right; }
.msg-row:not(.mine) .msg-time{ text-align:left; }
.msg-row.mine .msg-time{ color:rgba(255,255,255,.75); }
.chat-input{
  display:flex; gap:12px; align-items:flex-end; padding:14px 20px;
  border-top:1px solid #eef1f8; background:#fff;
}
.chat-input .el-textarea{ flex:1; }
.chat-input .el-button{ height:40px; }
.chat-placeholder{
  flex:1; display:flex; flex-direction:column; align-items:center; justify-content:center;
  color:#c0c4cc;
}
.placeholder-icon{ font-size:60px; margin-bottom:16px; }
.chat-placeholder p{ margin:4px 0; font-size:15px; }
.placeholder-tip{ font-size:12px !important; color:#d0d3da; }
@media (max-width:760px){
  .chat-wrapper{ flex-direction:column; height:auto; }
  .chat-sidebar{ width:100%; border-right:none; border-bottom:1px solid #eef1f8; max-height:200px; }
  .chat-main{ min-height:440px; }
}
</style>

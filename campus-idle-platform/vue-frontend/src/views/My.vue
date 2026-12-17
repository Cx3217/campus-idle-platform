<template>
  <div class="my-page">
    <NavBar />

    <div class="my-container">
      <!-- ===== 顶部资料卡 ===== -->
      <div class="profile-hero">
        <div class="hero-bg"></div>
        <div class="profile-main">
          <div class="avatar-wrap" @click="openAvatarDialog">
            <div class="avatar-circle" :style="avatarStyle">{{ avatarDisplay }}</div>
            <span class="avatar-edit">📷</span>
          </div>
          <div class="profile-info">
            <div class="profile-name">
              {{ displayName }}
              <el-tag size="mini" type="warning" v-if="user.role === 2" style="margin-left:8px">管理员</el-tag>
              <el-tag size="mini" type="info" v-else style="margin-left:8px">学生</el-tag>
            </div>
            <div class="profile-account">账号：{{ user.username || '-' }}</div>
            <div class="profile-bio">{{ user.intro || '这个人很懒，还没有写个性签名~' }}</div>
            <div class="profile-tags">
              <el-tag size="mini" effect="plain" v-if="user.department">🎓 {{ user.department }}</el-tag>
              <el-tag size="mini" effect="plain" v-if="user.grade">📅 {{ user.grade }}</el-tag>
            </div>
          </div>
          <el-button class="edit-profile-btn" icon="el-icon-edit" @click="openEditDialog">编辑资料</el-button>
        </div>
      </div>

      <!-- ===== 数据统计 ===== -->
      <div class="stat-bar">
        <div class="stat-item" v-for="s in stats" :key="s.label" @click="s.path && $router.push(s.path)">
          <div class="stat-num">{{ s.value }}</div>
          <div class="stat-label">{{ s.label }}</div>
        </div>
      </div>

      <!-- ===== 常用功能 ===== -->
      <div class="section-title">常用功能</div>
      <div class="func-grid">
        <div class="func-card" v-for="f in functions" :key="f.label" @click="onFunction(f)">
          <div class="func-icon" :style="{background: f.color}">{{ f.icon }}</div>
          <div class="func-label">{{ f.label }}</div>
          <div class="func-desc" v-if="f.desc">{{ f.desc }}</div>
        </div>
      </div>
    </div>

    <!-- ===== 编辑资料弹窗 ===== -->
    <el-dialog title="编辑个人资料" :visible.sync="editDialog" width="460px" :close-on-click-modal="false">
      <el-form :model="editForm" label-width="80px">
        <el-form-item label="昵称">
          <el-input v-model="editForm.nickname" placeholder="你的昵称" maxlength="20"></el-input>
        </el-form-item>
        <el-form-item label="个性签名">
          <el-input v-model="editForm.intro" type="textarea" :rows="3" placeholder="介绍一下自己吧" maxlength="100"></el-input>
        </el-form-item>
        <el-form-item label="学院">
          <el-input v-model="editForm.department" placeholder="例如：计算机学院" maxlength="30"></el-input>
        </el-form-item>
        <el-form-item label="年级">
          <el-input v-model="editForm.grade" placeholder="例如：2024级" maxlength="20"></el-input>
        </el-form-item>
      </el-form>
      <div slot="footer">
        <el-button @click="editDialog = false">取消</el-button>
        <el-button type="primary" @click="saveProfile">保存</el-button>
      </div>
    </el-dialog>

    <!-- ===== 更换头像弹窗 ===== -->
    <el-dialog title="更换头像" :visible.sync="avatarDialog" width="480px" :close-on-click-modal="false">
      <div class="avatar-dialog">
        <div class="avatar-preview">
          <div class="avatar-circle" :style="previewAvatarStyle">{{ previewAvatarText }}</div>
        </div>
        <div class="avatar-presets">
          <div class="preset-label">选择预设头像</div>
          <div class="preset-list">
            <div class="preset-item" v-for="p in presets" :key="p.bg"
                 :class="{active: avatarForm.preset === p.bg}"
                 :style="{background: p.bg}" @click="choosePreset(p)">
              {{ p.text }}
            </div>
          </div>
        </div>
        <div class="avatar-upload">
          <div class="preset-label">或上传图片</div>
          <input ref="avatarInput" type="file" accept="image/*" @change="handleAvatarFile" hidden />
          <el-button icon="el-icon-upload" @click="$refs.avatarInput.click()">选择图片上传</el-button>
          <span class="upload-tip" v-if="avatarUploading">上传中...</span>
        </div>
      </div>
      <div slot="footer">
        <el-button @click="avatarDialog = false">取消</el-button>
        <el-button type="primary" @click="saveAvatar">保存头像</el-button>
      </div>
    </el-dialog>

    <!-- ===== 修改密码弹窗 ===== -->
    <el-dialog title="修改密码" :visible.sync="pwdDialog" width="420px" :close-on-click-modal="false">
      <el-form :model="pwdForm" label-width="90px">
        <el-form-item label="当前密码">
          <el-input v-model="pwdForm.oldPwd" type="password" show-password placeholder="请输入当前密码"></el-input>
        </el-form-item>
        <el-form-item label="新密码">
          <el-input v-model="pwdForm.newPwd" type="password" show-password placeholder="请输入新密码"></el-input>
        </el-form-item>
        <el-form-item label="确认新密码">
          <el-input v-model="pwdForm.confirmPwd" type="password" show-password placeholder="请再次输入新密码"></el-input>
        </el-form-item>
      </el-form>
      <div slot="footer">
        <el-button @click="pwdDialog = false">取消</el-button>
        <el-button type="primary" @click="savePassword">确认修改</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import NavBar from '@/components/NavBar.vue'

// 预设头像（用渐变背景 + 首字/emoji，无需图片即可持久化）
const PRESETS = [
  { bg: 'linear-gradient(135deg,#409eff,#7b5cff)', text: '🌟' },
  { bg: 'linear-gradient(135deg,#f56c6c,#ff9a44)', text: '🍀' },
  { bg: 'linear-gradient(135deg,#67c23a,#20b2aa)', text: '🌈' },
  { bg: 'linear-gradient(135deg,#e6a23c,#f7ba1e)', text: '📚' },
  { bg: 'linear-gradient(135deg,#909399,#606266)', text: '⚽' },
  { bg: 'linear-gradient(135deg,#ec407a,#ab47bc)', text: '🎵' },
  { bg: 'linear-gradient(135deg,#00bcd4,#3f51b5)', text: '🚀' },
  { bg: 'linear-gradient(135deg,#8bc34a,#009688)', text: '🎨' }
]

export default {
  name: 'My',
  components: { NavBar },
  data() {
    return {
      user: {},
      presets: PRESETS,
      // 弹窗
      editDialog: false,
      avatarDialog: false,
      pwdDialog: false,
      // 表单
      editForm: { nickname: '', intro: '', department: '', grade: '' },
      avatarForm: { preset: '', emoji: '', url: '' },
      pwdForm: { oldPwd: '', newPwd: '', confirmPwd: '' },
      avatarUploading: false,
      // 统计
      stats: [
        { label: '我发布的', value: 0, path: '/myGoods' },
        { label: '我的收藏', value: 0, path: '/collect' },
        { label: '交易订单', value: 0, path: '/order' },
        { label: '我的求购', value: 0, path: '/demand?mine=1' }
      ]
    }
  },
  computed: {
    displayName() {
      return this.user.nickname || this.user.username || '同学'
    },
    avatarText() {
      const name = this.user.nickname || this.user.username || '游'
      return String(name).charAt(0).toUpperCase()
    },
    // 解析头像字段：预设 "preset:背景|emoji" 或图片 URL
    avatarParts() {
      const a = this.user.avatar || ''
      if (a.startsWith('preset:')) {
        const body = a.substring(7)
        const idx = body.indexOf('|')
        return { bg: idx >= 0 ? body.substring(0, idx) : body, emoji: idx >= 0 ? body.substring(idx + 1) : '' }
      }
      return { bg: '', emoji: '', url: a }
    },
    avatarSrc() {
      return this.avatarParts.url || ''
    },
    avatarDisplay() {
      if (this.avatarParts.url) return '' // 图片头像不叠加文字
      return this.avatarParts.emoji || this.avatarText
    },
    avatarStyle() {
      const parts = this.avatarParts
      if (parts.url) return { background: 'url(' + parts.url + ') center/cover no-repeat' }
      return { background: parts.bg || 'linear-gradient(135deg,#409eff,#7b5cff)' }
    },
    // 弹窗预览
    previewAvatarStyle() {
      const p = this.avatarForm
      if (p.url) return { background: 'url(' + p.url + ') center/cover no-repeat' }
      return { background: p.preset || 'linear-gradient(135deg,#409eff,#7b5cff)' }
    },
    previewAvatarText() {
      if (this.avatarForm.url) return ''
      return this.avatarForm.emoji || this.avatarText
    },
    functions() {
      return [
        { icon: '✏️', label: '编辑资料', desc: '昵称签名学院', color: '#e8f3ff', key: 'edit' },
        { icon: '🖼️', label: '更换头像', desc: '上传或预设', color: '#ffefe8', key: 'avatar' },
        { icon: '🔒', label: '修改密码', desc: '账号安全', color: '#eaf7ee', key: 'password' },
        { icon: '📦', label: '我发布的', desc: '管理闲置', color: '#f3ecff', path: '/myGoods' },
        { icon: '❤️', label: '我的收藏', desc: '', color: '#ffecef', path: '/collect' },
        { icon: '📝', label: '交易订单', desc: '', color: '#e8f7f8', path: '/order' },
        { icon: '🙋', label: '我的求购', desc: '', color: '#fff4e5', path: '/demand?mine=1' },
        { icon: '💬', label: '消息中心', desc: '', color: '#eef0ff', path: '/message' },
        { icon: '🚪', label: '退出登录', desc: '', color: '#f4f4f5', key: 'logout' }
      ]
    }
  },
  mounted() {
    this.loadUser()
    this.loadStats()
  },
  methods: {
    loadUser() {
      let userStr = localStorage.getItem('user')
      if (userStr) {
        try { this.user = JSON.parse(userStr) } catch (e) { this.user = {} }
      }
    },
    // 更新后端 + 同步 localStorage（传完整 user 对象，避免字段被冲掉）
    persistUser(patch, successMsg) {
      const updated = Object.assign({}, this.user, patch)
      this.$axios.post('/api/user/update', updated).then(() => {
        this.user = updated
        localStorage.setItem('user', JSON.stringify(updated))
        localStorage.setItem('nickname', updated.nickname || updated.username || '')
        this.$message.success(successMsg || '保存成功')
      }).catch(() => {
        this.$message.error('保存失败，请稍后重试')
      })
    },
    loadStats() {
      // 统计各列表数量（只统计当前用户自己的，失败则保持 0）
      const id = this.user.id
      const name = this.user.nickname || this.user.username
      this.stats.forEach(s => { s.value = 0 })

      this.$axios.get('/goods/admin/list').then(res => {
        const all = Array.isArray(res.data) ? res.data : (res.data.data || [])
        this.stats[0].value = all.filter(g =>
          (id != null && String(g.sellerId) === String(id)) ||
          (name && (g.sellerName === name || g.publishUser === name))
        ).length
      }).catch(() => {})

      // 收藏：后端已按登录用户过滤，直接取数量
      this.$axios.get('/api/collect/list').then(res => {
        if (res.data && res.data.code === 200 && Array.isArray(res.data.data)) {
          this.stats[1].value = res.data.data.length
        }
      }).catch(() => {})

      // 订单：前端再按当前用户过滤（我是买家或卖家），避免显示别人的订单数
      this.$axios.get('/api/order/list').then(res => {
        if (res.data && res.data.code === 200 && Array.isArray(res.data.data)) {
          const list = res.data.data
          this.stats[2].value = id != null
            ? list.filter(o => String(o.buyerId) === String(id) || String(o.sellerId) === String(id)).length
            : 0
        }
      }).catch(() => {})

      // 求购：按发布人=我的昵称/用户名过滤（之前这一项根本没加载）
      this.$axios.get('/api/demand/list').then(res => {
        if (res.data && res.data.code === 200 && Array.isArray(res.data.data)) {
          const list = res.data.data
          this.stats[3].value = list.filter(d => {
            const p = d.publisher || d.publishUser || ''
            return name && (p === name || p === this.user.username)
          }).length
        }
      }).catch(() => {})
    },
    onFunction(f) {
      if (f.path) { this.$router.push(f.path); return }
      switch (f.key) {
        case 'edit': this.openEditDialog(); break
        case 'avatar': this.openAvatarDialog(); break
        case 'password': this.openPwdDialog(); break
        case 'logout': this.logout(); break
      }
    },
    // ---- 编辑资料 ----
    openEditDialog() {
      this.editForm = {
        nickname: this.user.nickname || '',
        intro: this.user.intro || '',
        department: this.user.department || '',
        grade: this.user.grade || ''
      }
      this.editDialog = true
    },
    saveProfile() {
      if (!this.editForm.nickname) {
        this.$message.warning('昵称不能为空')
        return
      }
      this.persistUser({ ...this.editForm }, '资料已保存')
      this.editDialog = false
    },
    // ---- 头像 ----
    openAvatarDialog() {
      const parts = this.avatarParts
      this.avatarForm = {
        preset: parts.bg || '',
        emoji: parts.emoji || '',
        url: parts.url || ''
      }
      this.avatarDialog = true
    },
    choosePreset(p) {
      this.avatarForm.preset = p.bg
      this.avatarForm.emoji = p.text
      this.avatarForm.url = ''
    },
    handleAvatarFile(e) {
      const file = e.target.files[0]
      if (!file) return
      this.avatarUploading = true
      const formData = new FormData()
      formData.append('file', file)
      this.$axios.post('/api/upload', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
        .then(res => {
          const url = res.data && res.data.data
          if (url) {
            this.avatarForm.url = url
            this.avatarForm.preset = ''
            this.avatarForm.emoji = ''
            this.$message.success('图片上传成功，点保存头像生效')
          } else {
            this.$message.warning('上传未返回地址，可用预设头像')
          }
        })
        .catch(() => { this.$message.warning('上传失败（OSS 不可用），可用预设头像') })
        .finally(() => { this.avatarUploading = false })
    },
    saveAvatar() {
      let avatar = this.avatarForm.url
      if (!avatar && this.avatarForm.preset) {
        avatar = 'preset:' + this.avatarForm.preset + '|' + (this.avatarForm.emoji || '')
      }
      if (!avatar) {
        this.$message.warning('请选择预设头像或上传图片')
        return
      }
      this.persistUser({ avatar }, '头像已更新')
      this.avatarDialog = false
    },
    // ---- 密码 ----
    openPwdDialog() {
      this.pwdForm = { oldPwd: '', newPwd: '', confirmPwd: '' }
      this.pwdDialog = true
    },
    savePassword() {
      const { oldPwd, newPwd, confirmPwd } = this.pwdForm
      if (!oldPwd || !newPwd) {
        this.$message.warning('请填写完整')
        return
      }
      if (newPwd !== confirmPwd) {
        this.$message.error('两次输入的新密码不一致')
        return
      }
      // 校验当前密码：本地存的完整 user 对象里含 password（明文存储）
      const stored = this.user.password
      if (stored && stored !== oldPwd) {
        this.$message.error('当前密码不正确')
        return
      }
      this.persistUser({ password: newPwd }, '密码修改成功')
      this.pwdForm = { oldPwd: '', newPwd: '', confirmPwd: '' }
      this.pwdDialog = false
    },
    // ---- 退出 ----
    logout() {
      this.$confirm('确定退出登录吗？', '提示', { type: 'warning' }).then(() => {
        localStorage.removeItem('isLogin')
        localStorage.removeItem('user')
        localStorage.removeItem('role')
        localStorage.removeItem('nickname')
        this.$router.push('/login')
      }).catch(() => {})
    }
  }
}
</script>

<style scoped>
.my-page { background: #f5f7fa; min-height: 100vh; padding-bottom: 40px; }
.my-container { width: 1000px; max-width: 94%; margin: 24px auto; }

/* 资料卡 */
.profile-hero {
  position: relative; background: #fff; border-radius: 16px; overflow: hidden;
  box-shadow: 0 4px 20px rgba(0,0,0,.06); margin-bottom: 18px;
}
.hero-bg { height: 110px; background: linear-gradient(135deg,#409eff,#7b5cff); }
.profile-main { display: flex; align-items: flex-end; gap: 22px; padding: 0 30px 26px; margin-top: -48px; }
.avatar-wrap { position: relative; cursor: pointer; flex-shrink: 0; }
.avatar-circle {
  width: 96px; height: 96px; border-radius: 50%; border: 4px solid #fff;
  box-shadow: 0 2px 10px rgba(0,0,0,.1); display: flex; align-items: center; justify-content: center;
  font-size: 44px; color: #fff; overflow: hidden; background-size: cover; background-position: center;
}
.avatar-preview .avatar-circle { width: 90px; height: 90px; margin: 0 auto; font-size: 40px; }
.avatar-edit {
  position: absolute; right: -2px; bottom: 2px; background: #fff; border-radius: 50%;
  width: 28px; height: 28px; display: flex; align-items: center; justify-content: center;
  font-size: 14px; box-shadow: 0 1px 6px rgba(0,0,0,.15);
}
.profile-info { flex: 1; padding-bottom: 4px; }
.profile-name { font-size: 22px; font-weight: 700; color: #303133; }
.profile-account { color: #909399; font-size: 13px; margin-top: 4px; }
.profile-bio { color: #606266; font-size: 14px; margin-top: 8px; }
.profile-tags { margin-top: 10px; display: flex; gap: 8px; }
.edit-profile-btn { align-self: flex-end; margin-bottom: 6px; }

/* 统计 */
.stat-bar {
  display: grid; grid-template-columns: repeat(4,1fr); background: #fff; border-radius: 14px;
  box-shadow: 0 2px 12px rgba(0,0,0,.05); margin-bottom: 18px; overflow: hidden;
}
.stat-item { text-align: center; padding: 20px 0; cursor: pointer; transition: .2s; }
.stat-item:hover { background: #f5f9ff; }
.stat-item + .stat-item { border-left: 1px solid #f0f0f0; }
.stat-num { font-size: 26px; font-weight: 700; color: #409eff; }
.stat-label { font-size: 13px; color: #909399; margin-top: 4px; }

/* 功能区 */
.section-title { font-size: 16px; font-weight: 600; color: #303133; margin: 4px 0 14px 2px; }
.func-grid { display: grid; grid-template-columns: repeat(4,1fr); gap: 14px; }
.func-card {
  background: #fff; border-radius: 14px; padding: 22px 12px; text-align: center; cursor: pointer;
  box-shadow: 0 2px 12px rgba(0,0,0,.05); transition: .2s;
}
.func-card:hover { transform: translateY(-4px); box-shadow: 0 8px 22px rgba(0,0,0,.1); }
.func-icon {
  width: 52px; height: 52px; border-radius: 14px; margin: 0 auto 12px;
  display: flex; align-items: center; justify-content: center; font-size: 26px;
}
.func-label { font-size: 14px; font-weight: 600; color: #303133; }
.func-desc { font-size: 12px; color: #a8abb2; margin-top: 4px; }

/* 头像弹窗 */
.avatar-dialog { text-align: center; }
.avatar-preview { margin-bottom: 18px; }
.avatar-presets, .avatar-upload { text-align: left; }
.preset-label { font-size: 13px; color: #606266; margin-bottom: 10px; }
.preset-list { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 20px; }
.preset-item {
  width: 48px; height: 48px; border-radius: 50%; display: flex; align-items: center; justify-content: center;
  font-size: 22px; cursor: pointer; border: 3px solid transparent; transition: .2s;
}
.preset-item:hover { transform: scale(1.08); }
.preset-item.active { border-color: #409eff; }
.upload-tip { color: #909399; font-size: 12px; margin-left: 10px; }

@media (max-width: 820px) {
  .func-grid { grid-template-columns: repeat(2,1fr); }
  .stat-bar { grid-template-columns: repeat(2,1fr); }
  .profile-main { flex-wrap: wrap; }
}
</style>

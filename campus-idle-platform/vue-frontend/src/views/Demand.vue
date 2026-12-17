<template>
  <div class="demand-page">
    <NavBar />

    <!-- Hero -->
    <div class="hero">
      <div class="hero-shape"></div>
      <div class="hero-inner">
        <div class="hero-text">
          <div class="hero-badge">🙋 求购广场</div>
          <h1>想要什么？说出来，大家帮你找</h1>
          <p>发布你的求购需求，让有闲置的同学主动联系你</p>
        </div>
        <el-button class="hero-btn" icon="el-icon-plus" @click="openAdd">发布求购</el-button>
      </div>
    </div>

    <div class="main-container">
      <!-- 搜索 + 统计 -->
      <div class="toolbar">
        <el-input
          v-model="searchKey"
          placeholder="搜索求购物品..."
          prefix-icon="el-icon-search"
          clearable
          class="search-input">
        </el-input>
        <el-button icon="el-icon-refresh" @click="load">刷新</el-button>
        <el-button v-if="mineOnly" type="text" icon="el-icon-view" @click="exitMine">查看全部</el-button>
        <span class="toolbar-tip">{{ mineOnly ? '我的求购' : '共' }} <b>{{ filteredList.length }}</b> {{ mineOnly ? '条' : '条求购信息' }}</span>
      </div>

      <!-- 求购卡片网格 -->
      <div class="demand-grid" v-if="filteredList.length">
        <div class="demand-card" v-for="item in filteredList" :key="item.id">
          <div class="card-head">
            <div class="card-icon">🎯</div>
            <div class="card-price">¥{{ item.price || item.expectPrice || '面议' }}</div>
          </div>
          <h3 class="card-title">{{ item.title }}</h3>
          <p class="card-desc">{{ item.desc || item.content || '暂无描述' }}</p>
          <div class="card-footer">
            <span class="publisher">
              <el-avatar size="small" class="pub-avatar">{{ pubText(item) }}</el-avatar>
              {{ item.publisher || '匿名同学' }}
            </span>
            <span class="card-actions">
              <template v-if="isMine(item)">
                <el-button type="text" size="small" icon="el-icon-edit" @click="openEditPrice(item)">改价</el-button>
                <el-button type="text" size="small" icon="el-icon-delete" class="danger-text" @click="del(item)">删除</el-button>
              </template>
              <el-button v-else type="text" size="small" @click="contact(item)">我想联系 > </el-button>
            </span>
          </div>
          <div class="card-mine" v-if="isMine(item)">我发布的</div>
        </div>
      </div>

      <!-- 空状态 -->
      <div class="empty-state" v-else>
        <div class="empty-icon">{{ searchKey ? '🔍' : '📭' }}</div>
        <div class="empty-title">{{ searchKey ? '没有找到相关求购' : (mineOnly ? '你还没有发布求购' : '还没有求购信息') }}</div>
        <div class="empty-sub">{{ searchKey ? '换个关键词试试吧' : '成为第一个发布求购的人吧' }}</div>
        <el-button v-if="!searchKey" type="primary" icon="el-icon-plus" @click="openAdd">发布求购</el-button>
        <el-button v-else type="text" @click="searchKey = ''">清除搜索</el-button>
      </div>
    </div>

    <!-- 发布求购弹窗 -->
    <el-dialog title="发布求购" :visible.sync="showAdd" width="480px" :close-on-click-modal="false">
      <el-form :model="form" label-width="90px">
        <el-form-item label="求购物品">
          <el-input v-model="form.title" placeholder="例如：求购高等数学辅导书" maxlength="40"></el-input>
        </el-form-item>
        <el-form-item label="期望价格">
          <el-input v-model="form.price" placeholder="例如：30（可留空表示面议）">
            <span slot="prepend">¥</span>
          </el-input>
        </el-form-item>
        <el-form-item label="详细描述">
          <el-input v-model="form.desc" type="textarea" :rows="4"
                    placeholder="描述你想要的物品、成色要求等" maxlength="200"></el-input>
        </el-form-item>
      </el-form>
      <div class="dialog-tip">💡 发布后其他同学可以看到你的求购需求</div>
      <span slot="footer">
        <el-button @click="showAdd = false">取消</el-button>
        <el-button type="primary" @click="addDemand">提交</el-button>
      </span>
    </el-dialog>

    <!-- 修改价格弹窗 -->
    <el-dialog title="修改求购价格" :visible.sync="editVisible" width="400px" :close-on-click-modal="false">
      <div v-if="editing">
        <p style="color:#909399;margin:0 0 12px">求购：{{ editing.title }}</p>
        <el-input v-model="newPrice" type="number" min="0" placeholder="输入期望价格（元）">
          <span slot="prepend">¥</span>
        </el-input>
      </div>
      <span slot="footer">
        <el-button @click="editVisible = false">取消</el-button>
        <el-button type="primary" @click="savePrice">确定</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import NavBar from '@/components/NavBar.vue'
export default {
  name: 'Demand',
  components: { NavBar },
  data() {
    return {
      list: [],
      searchKey: '',
      mineOnly: false,
      showAdd: false,
      editVisible: false,
      editing: null,
      newPrice: '',
      form: { title: '', price: '', desc: '' }
    }
  },
  computed: {
    filteredList() {
      let arr = this.list
      if (this.mineOnly) arr = arr.filter(item => this.isMine(item))
      if (this.searchKey) {
        const kw = this.searchKey.trim().toLowerCase()
        arr = arr.filter(item => {
          const fields = [item.title, item.desc, item.content, item.publisher]
          return fields.some(f => f && String(f).toLowerCase().indexOf(kw) >= 0)
        })
      }
      return arr
    }
  },
  mounted() {
    // 个人中心「我的求购」跳进来时带 mine=1，只看自己发布的
    this.mineOnly = this.$route.query.mine === '1'
    this.load()
  },
  watch: {
    '$route.query.mine'(val) { this.mineOnly = val === '1' }
  },
  methods: {
    load() {
      this.$axios.get('/api/demand/list').then(res => {
        if (res.data && res.data.code === 200) this.list = res.data.data || []
      }).catch(() => {
        this.$message.error('加载求购信息失败')
      })
    },
    pubText(item) {
      const name = item.publisher || '匿'
      return String(name).charAt(0).toUpperCase()
    },
    currentUser() {
      try { return JSON.parse(localStorage.getItem('user') || '{}') } catch (e) { return {} }
    },
    isMine(item) {
      const user = this.currentUser()
      const name = user.nickname || user.username
      return !!name && item.publisher === name
    },
    exitMine() {
      this.mineOnly = false
      this.searchKey = ''
      this.$router.replace({ path: '/demand' })
    },
    openAdd() {
      this.form = { title: '', price: '', desc: '' }
      this.showAdd = true
    },
    addDemand() {
      if (!this.form.title) {
        this.$message.warning('请填写求购物品')
        return
      }
      // 带上发布人：后端优先用此字段，session 取不到时才兜底"匿名同学"
      const curUser = this.currentUser()
      const payload = Object.assign({}, this.form, {
        publisher: curUser.nickname || curUser.username || '匿名同学',
        publisherId: curUser.id || null
      })
      this.$axios.post('/api/demand/add', payload).then(res => {
        if (res.data.code === 200) {
          this.$message.success('发布求购成功')
          this.showAdd = false
          this.load()
        } else {
          this.$message.error(res.data.msg || '发布失败')
        }
      }).catch(() => {
        this.$message.error('发布失败，请重试')
      })
    },
    /** 联系求购发布人：按昵称找到对方用户ID，跳到消息页真实私聊 */
    contact(item) {
      const user = this.currentUser()
      if (!user || !user.id) {
        this.$message.warning('请先登录后再联系发布人')
        this.$router.push({ path: '/login', query: { redirect: this.$route.fullPath } })
        return
      }
      const publisher = item.publisher || ''
      const toName = publisher || '求购发布人'
      // 优先用求购自带的发布人ID；老数据没有则用用户列表按昵称/账号匹配
      if (item.publisherId) {
        if (String(item.publisherId) === String(user.id)) {
          this.$message.info('这是你自己发布的求购哦')
          return
        }
        this.$router.push({
          path: '/message',
          query: { toUserId: item.publisherId, toName: toName }
        })
        return
      }
      this.$axios.get('/api/admin/user/list').then(res => {
        const users = (res.data && Array.isArray(res.data.data)) ? res.data.data : []
        const target = users.find(u =>
          (u.nickname && u.nickname === publisher) || (u.username && u.username === publisher))
        if (!target || !target.id) {
          this.$message.warning('未找到该发布人对应的账号，暂不能私聊')
          return
        }
        if (String(target.id) === String(user.id)) {
          this.$message.info('这是你自己发布的求购哦')
          return
        }
        this.$router.push({
          path: '/message',
          query: { toUserId: target.id, toName: target.nickname || target.username || publisher }
        })
      }).catch(() => {
        this.$message.error('加载用户列表失败，请稍后重试')
      })
    },
    /** 本人改价 */
    openEditPrice(item) {
      this.editing = item
      this.newPrice = String(item.price || item.expectPrice || '').replace(/[^\d.]/g, '')
      this.editVisible = true
    },
    savePrice() {
      const price = String(this.newPrice || '').trim()
      if (!price || isNaN(Number(price)) || Number(price) < 0) {
        this.$message.warning('请输入有效价格')
        return
      }
      this.$axios.post('/api/demand/updatePrice', null, { params: { id: this.editing.id, price } })
        .then(res => {
          if (res.data && res.data.code === 200) {
            this.$message.success('改价成功')
            this.editVisible = false
            this.load()
          } else {
            this.$message.error((res.data && res.data.msg) || '改价失败')
          }
        }).catch(() => this.$message.error('改价失败'))
    },
    /** 本人删除 */
    del(item) {
      this.$confirm('确定删除这条求购？', '提示', { type: 'warning' }).then(() => {
        this.$axios.delete('/api/demand/delete/' + item.id).then(res => {
          if (res.data && res.data.code === 200) {
            this.$message.success('删除成功')
            this.load()
          }
        }).catch(() => this.$message.error('删除失败'))
      }).catch(() => {})
    }
  }
}
</script>

<style scoped>
.demand-page { background: #f5f7fa; min-height: 100vh; padding-bottom: 50px; }

/* Hero */
.hero { position: relative; overflow: hidden; color: #fff; background: linear-gradient(135deg, #f56c6c, #ff8a4c 55%, #ffa940); }
.hero-shape { position: absolute; width: 300px; height: 300px; border-radius: 50%; background: rgba(255,255,255,.1); right: 10%; top: -110px; }
.hero-inner {
  position: relative; z-index: 1; max-width: 1200px; margin: 0 auto; padding: 40px 20px 48px;
  display: flex; align-items: center; justify-content: space-between;
}
.hero-badge { display: inline-block; background: rgba(255,255,255,.2); padding: 4px 12px; border-radius: 14px; font-size: 13px; margin-bottom: 10px; }
.hero-text h1 { margin: 0 0 8px; font-size: 28px; }
.hero-text p { margin: 0; font-size: 14px; opacity: .9; }
.hero-btn { background: #fff !important; color: #f56c6c !important; border: none !important; font-weight: 600; }

.main-container { width: 1200px; max-width: 94%; margin: -22px auto 0; position: relative; z-index: 2; }

/* 工具栏 */
.toolbar {
  display: flex; gap: 12px; align-items: center; background: #fff; padding: 16px;
  border-radius: 14px; box-shadow: 0 6px 24px rgba(0,0,0,.08); margin-bottom: 20px;
}
.search-input { flex: 1; }
.toolbar-tip { color: #909399; font-size: 13px; white-space: nowrap; margin-left: auto; }
.toolbar-tip b { color: #f56c6c; }

/* 卡片网格 */
.demand-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px; }
.demand-card {
  position: relative; background: #fff; border-radius: 14px; padding: 20px;
  box-shadow: 0 2px 12px rgba(0,0,0,.05); transition: .2s; border: 1px solid transparent;
}
.demand-card:hover { transform: translateY(-4px); box-shadow: 0 8px 22px rgba(0,0,0,.1); border-color: #ffd9d9; }
.card-head { display: flex; justify-content: space-between; align-items: center; }
.card-icon { font-size: 30px; }
.card-price { font-size: 22px; font-weight: 700; color: #f56c6c; }
.card-title { font-size: 16px; margin: 14px 0 8px; color: #303133; }
.card-desc { font-size: 13px; color: #606266; line-height: 1.6; margin: 0 0 18px; min-height: 42px; }
.card-footer { display: flex; align-items: center; justify-content: space-between; border-top: 1px solid #f0f0f0; padding-top: 12px; }
.publisher { display: flex; align-items: center; gap: 8px; font-size: 13px; color: #606266; }
.pub-avatar { background: linear-gradient(135deg,#f56c6c,#ff9a44); }
.card-actions { display: flex; align-items: center; gap: 2px; }
.danger-text { color: #f56c6c !important; }
.card-mine { position: absolute; top: 12px; right: -1px; background: #f56c6c; color: #fff; font-size: 11px; padding: 3px 10px; border-radius: 10px 0 0 10px; }

/* 空状态 */
.empty-state { text-align: center; padding: 70px 20px; background: #fff; border-radius: 14px; }
.empty-icon { font-size: 60px; margin-bottom: 14px; }
.empty-title { font-size: 18px; color: #606266; margin-bottom: 6px; }
.empty-sub { font-size: 13px; color: #a8abb2; margin-bottom: 20px; }

.dialog-tip { font-size: 12px; color: #909399; margin-top: 4px; }

@media (max-width: 980px) {
  .demand-grid { grid-template-columns: repeat(2, 1fr); }
  .hero-text h1 { font-size: 22px; }
}
@media (max-width: 640px) {
  .demand-grid { grid-template-columns: 1fr; }
}
</style>

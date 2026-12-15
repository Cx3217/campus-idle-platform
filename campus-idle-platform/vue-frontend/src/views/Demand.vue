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
        <span class="toolbar-tip">共 <b>{{ list.length }}</b> 条求购信息</span>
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
            <el-button type="text" size="small" @click="contact(item)">我想联系 > </el-button>
          </div>
          <div class="card-mine" v-if="isMine(item)">我发布的</div>
        </div>
      </div>

      <!-- 空状态 -->
      <div class="empty-state" v-else>
        <div class="empty-icon">{{ searchKey ? '🔍' : '📭' }}</div>
        <div class="empty-title">{{ searchKey ? '没有找到相关求购' : '还没有求购信息' }}</div>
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

    <!-- 联系弹窗 -->
    <el-dialog title="联系求购者" :visible.sync="contactDialog" width="400px">
      <div class="contact-info" v-if="currentItem">
        <p><b>求购物品：</b>{{ currentItem.title }}</p>
        <p><b>发布人：</b>{{ currentItem.publisher || '匿名同学' }}</p>
        <p class="contact-hint">校园闲置平台暂未开放站内私聊，可通过班级群或线下联系发布人。</p>
      </div>
      <span slot="footer">
        <el-button type="primary" @click="contactDialog = false">知道了</el-button>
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
      showAdd: false,
      contactDialog: false,
      currentItem: null,
      form: { title: '', price: '', desc: '' }
    }
  },
  computed: {
    filteredList() {
      if (!this.searchKey) return this.list
      const kw = this.searchKey.trim().toLowerCase()
      return this.list.filter(item => {
        const fields = [item.title, item.desc, item.content, item.publisher]
        return fields.some(f => f && String(f).toLowerCase().indexOf(kw) >= 0)
      })
    }
  },
  mounted() {
    this.load()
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
    isMine(item) {
      let user = {}
      try { user = JSON.parse(localStorage.getItem('user') || '{}') } catch (e) { user = {} }
      const name = user.nickname || user.username
      return !!name && item.publisher === name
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
      let curUser = {}
      try { curUser = JSON.parse(localStorage.getItem('user') || '{}') } catch (e) { curUser = {} }
      const payload = Object.assign({}, this.form, {
        publisher: curUser.nickname || curUser.username || '匿名同学'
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
    contact(item) {
      this.currentItem = item
      this.contactDialog = true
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
.toolbar-tip { color: #909399; font-size: 13px; white-space: nowrap; }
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
.card-mine { position: absolute; top: 12px; right: -1px; background: #f56c6c; color: #fff; font-size: 11px; padding: 3px 10px; border-radius: 10px 0 0 10px; }

/* 空状态 */
.empty-state { text-align: center; padding: 70px 20px; background: #fff; border-radius: 14px; }
.empty-icon { font-size: 60px; margin-bottom: 14px; }
.empty-title { font-size: 18px; color: #606266; margin-bottom: 6px; }
.empty-sub { font-size: 13px; color: #a8abb2; margin-bottom: 20px; }

.dialog-tip { font-size: 12px; color: #909399; margin-top: 4px; }
.contact-info p { font-size: 14px; color: #606266; line-height: 1.8; }
.contact-hint { color: #f56c6c !important; font-size: 13px !important; margin-top: 14px; }

@media (max-width: 980px) {
  .demand-grid { grid-template-columns: repeat(2, 1fr); }
  .hero-text h1 { font-size: 22px; }
}
@media (max-width: 640px) {
  .demand-grid { grid-template-columns: 1fr; }
}
</style>

<template>
  <div class="home-page">
    <NavBar />

    <!-- ===== Hero 横幅 ===== -->
    <div class="hero">
      <div class="hero-bg-shape shape1"></div>
      <div class="hero-bg-shape shape2"></div>
      <div class="hero-inner">
        <div class="hero-text">
          <h1>好物不闲置，循环校园生活</h1>
          <p>发现身边的宝藏，让每一件闲置都找到新主人</p>
          <div class="hero-actions">
            <el-button type="primary" icon="el-icon-plus" @click="$router.push('/publish')">发布闲置</el-button>
            <el-button icon="el-icon-search" @click="focusSearch">找一找</el-button>
          </div>
        </div>
        <div class="hero-deco">
          <span>📚</span><span>🎧</span><span>🛹</span><span>💡</span>
        </div>
      </div>
    </div>

    <div class="main-container">
      <!-- ===== 搜索栏 ===== -->
      <div class="search-bar">
        <el-input
          ref="searchInput"
          v-model="searchKey"
          placeholder="搜索物品名称、描述或标签..."
          prefix-icon="el-icon-search"
          class="search-input"
          clearable
          @keyup.enter.native="doSearch">
        </el-input>
        <el-button type="primary" icon="el-icon-search" @click="doSearch">搜索</el-button>
        <el-button icon="el-icon-refresh" @click="resetSearch">重置</el-button>
      </div>

      <!-- ===== 分类快捷筛选 ===== -->
      <div class="category-tabs">
        <button
          v-for="c in categories"
          :key="c.key"
          class="category-btn"
          :class="{active: activeCategory === c.key}"
          @click="selectCategory(c.key)">
          <span class="category-emoji">{{ c.emoji }}</span>{{ c.label }}
        </button>
      </div>

      <!-- ===== 统计信息 ===== -->
      <div class="list-meta">
        <span v-if="isFiltering">
          “{{ searchKey || categoryLabel }}” 的搜索结果：<b>{{ filteredGoods.length }}</b> 件
        </span>
        <span v-else>
          当前共 <b>{{ allGoods.length }}</b> 件闲置在售 · 每 20 秒自动更新
        </span>
        <el-button type="text" icon="el-icon-refresh" @click="loadGoods(true)">刷新</el-button>
      </div>

      <!-- ===== 搜索/筛选结果 ===== -->
      <div v-if="isFiltering" class="zone-block">
        <div class="goods-container">
          <GoodsCard v-for="item in filteredGoods" :key="item.id" :goods="item" />
        </div>
        <div v-if="filteredGoods.length === 0" class="empty-state">
          <div class="empty-icon">🔍</div>
          <div>没有找到相关闲置，换个关键词试试吧</div>
          <el-button type="text" @click="resetSearch">清除筛选</el-button>
        </div>
      </div>

      <!-- ===== 分区展示（无搜索时） ===== -->
      <template v-else>
        <div class="zone-block" v-for="zone in zones" :key="zone.key">
          <div class="zone-header">
            <div class="zone-title">
              <span class="zone-emoji">{{ zone.emoji }}</span>{{ zone.label }}
              <span class="zone-count">{{ zone.list.length }}</span>
            </div>
            <el-button type="text" @click="selectCategory(zone.key)">查看全部 ></el-button>
          </div>
          <div class="goods-container">
            <GoodsCard v-for="item in zone.list.slice(0, 8)" :key="item.id" :goods="item" />
          </div>
          <div v-if="zone.list.length === 0" class="empty-state small">
            <div class="empty-icon">📭</div>
            <div>{{ zone.empty }}</div>
          </div>
        </div>
      </template>
    </div>
  </div>
</template>

<script>
import NavBar from '@/components/NavBar.vue'
import GoodsCard from '@/components/GoodsCard.vue'

export default {
  name: 'Home',
  components: { NavBar, GoodsCard },
  data() {
    return {
      searchKey: '',
      appliedKey: '',
      searchCategory: '',
      allGoods: [],
      refreshTimer: null,
      categories: [
        { key: 'all', label: '全部闲置', emoji: '🏠' },
        { key: '图书', label: '图书教材', emoji: '📚' },
        { key: '租房', label: '租房信息', emoji: '🏠' },
        { key: '毕业', label: '毕业闲置', emoji: '🎓' },
        { key: '换物', label: '以物换物', emoji: '🔄' }
      ]
    }
  },
  computed: {
    activeCategory() {
      return this.appliedKey || this.searchCategory
    },
    categoryLabel() {
      const c = this.categories.find(c => c.key === this.activeCategory)
      return c ? c.label : ''
    },
    isFiltering() {
      return !!(this.appliedKey || this.searchCategory)
    },
    // 真正生效的搜索 + 分类筛选
    filteredGoods() {
      let list = this.allGoods
      if (this.searchCategory && this.searchCategory !== 'all') {
        list = list.filter(item =>
          item.category === this.searchCategory || item.publishType === this.searchCategory
        )
      }
      if (this.appliedKey) {
        const kw = this.appliedKey.toLowerCase()
        list = list.filter(item => {
          const fields = [item.name, item.title, item.desc, item.description, item.tag, item.tags, item.category]
          return fields.some(f => f && String(f).toLowerCase().indexOf(kw) >= 0)
        })
      }
      return list
    },
    zones() {
      const make = (key, label, emoji, empty) => ({
        key, label, emoji, empty,
        list: key === 'all' ? this.allGoods : this.allGoods.filter(item => item.category === key || item.publishType === key)
      })
      return [
        make('all', '综合闲置', '✨', '暂无闲置物品'),
        make('图书', '图书教材', '📚', '暂无图书，快来发布一本吧'),
        make('租房', '租房信息', '🏠', '暂无租房信息'),
        make('毕业', '毕业闲置', '🎓', '暂无毕业闲置'),
        make('换物', '以物换物', '🔄', '暂无换物信息')
      ]
    }
  },
  mounted() {
    this.loadGoods()
    this.refreshTimer = setInterval(() => this.loadGoods(), 20000)
  },
  beforeDestroy() {
    if (this.refreshTimer) clearInterval(this.refreshTimer)
  },
  methods: {
    loadGoods(manual) {
      this.$axios.get('/goods/list', { params: { _t: Date.now() } }).then(res => {
        if (res.data.code === 200) {
          this.allGoods = res.data.data || []
          if (manual) this.$message.success('已刷新，共 ' + this.allGoods.length + ' 件商品')
        }
      }).catch(() => {
        if (manual) this.$message.error('刷新失败')
      })
    },
    doSearch() {
      this.appliedKey = this.searchKey.trim()
      this.searchCategory = ''
    },
    selectCategory(key) {
      this.searchCategory = key
      this.appliedKey = ''
      this.searchKey = ''
    },
    resetSearch() {
      this.searchKey = ''
      this.appliedKey = ''
      this.searchCategory = ''
    },
    focusSearch() {
      this.$refs.searchInput && this.$refs.searchInput.focus()
      const bar = this.$el.querySelector('.search-bar')
      if (bar) bar.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }
}
</script>

<style scoped>
.home-page { background: #f5f7fa; min-height: 100vh; padding-bottom: 50px; }

/* Hero */
.hero {
  position: relative; overflow: hidden; color: #fff;
  background: linear-gradient(135deg, #409eff 0%, #6a5cff 55%, #8b5cf6 100%);
}
.hero-bg-shape { position: absolute; border-radius: 50%; background: rgba(255,255,255,.08); }
.shape1 { width: 320px; height: 320px; right: 8%; top: -120px; }
.shape2 { width: 200px; height: 200px; right: 28%; bottom: -110px; }
.hero-inner {
  position: relative; z-index: 1; max-width: 1200px; margin: 0 auto;
  padding: 46px 20px 54px; display: flex; align-items: center; justify-content: space-between;
}
.hero-text h1 { margin: 0 0 12px; font-size: 32px; font-weight: 700; }
.hero-text p { margin: 0 0 22px; font-size: 15px; opacity: .9; }
.hero-actions { display: flex; gap: 12px; }
.hero-deco { display: flex; gap: 14px; font-size: 44px; opacity: .85; }
.hero-deco span { animation: float 3s ease-in-out infinite; }
.hero-deco span:nth-child(2) { animation-delay: .4s; }
.hero-deco span:nth-child(3) { animation-delay: .8s; }
.hero-deco span:nth-child(4) { animation-delay: 1.2s; }
@keyframes float { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-10px); } }

.main-container { width: 1200px; max-width: 94%; margin: -24px auto 0; position: relative; z-index: 2; }

/* 搜索 */
.search-bar {
  display: flex; gap: 12px; align-items: center; background: #fff; padding: 16px;
  border-radius: 14px; box-shadow: 0 6px 24px rgba(0,0,0,.08);
}
.search-input { flex: 1; }

/* 分类 */
.category-tabs { display: flex; flex-wrap: wrap; gap: 10px; margin: 18px 0; }
.category-btn {
  padding: 9px 18px; border: 1px solid #e4e7ed; border-radius: 22px; background: #fff;
  color: #606266; font-size: 14px; cursor: pointer; transition: .2s; display: flex; align-items: center; gap: 6px;
}
.category-btn:hover { border-color: #409eff; color: #409eff; }
.category-btn.active { background: #409eff; border-color: #409eff; color: #fff; }
.category-emoji { font-size: 16px; }

/* 列表信息 */
.list-meta { display: flex; align-items: center; gap: 8px; color: #909399; font-size: 13px; margin: 0 4px 12px; }
.list-meta b { color: #409eff; }

/* 分区 */
.zone-block {
  background: #fff; border-radius: 14px; padding: 22px; margin-bottom: 20px;
  box-shadow: 0 2px 12px rgba(0,0,0,.05);
}
.zone-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 18px; }
.zone-title {
  font-size: 18px; font-weight: 700; color: #303133;
  display: flex; align-items: center; gap: 8px;
}
.zone-emoji { font-size: 22px; }
.zone-count {
  font-size: 12px; font-weight: 500; color: #409eff; background: #ecf5ff;
  padding: 2px 9px; border-radius: 10px;
}
.goods-container { display: grid; grid-template-columns: repeat(4, 1fr); gap: 18px; }
.empty-state { grid-column: 1 / -1; text-align: center; padding: 40px 0; color: #909399; }
.empty-state.small { padding: 24px 0; }
.empty-icon { font-size: 46px; margin-bottom: 10px; }

@media (max-width: 980px) {
  .goods-container { grid-template-columns: repeat(2, 1fr); }
  .hero-deco { display: none; }
  .hero-text h1 { font-size: 24px; }
}
</style>

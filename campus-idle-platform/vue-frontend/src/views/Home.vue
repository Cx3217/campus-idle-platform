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
            <el-button type="success" icon="el-icon-camera" @click="openImageSearch">以图搜图</el-button>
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

    <!-- ===== 以图搜图弹窗（首页直接用，无需跳转页面） ===== -->
    <el-dialog
      title="📷 以图搜闲置"
      :visible.sync="imageSearchVisible"
      width="640px"
      center
      :close-on-click-modal="false"
    >
      <p class="is-tip">上传一张物品照片，AI 识别后帮你找出相似闲置</p>
      <div class="is-upload-row">
        <el-upload
          action=""
          :auto-upload="false"
          :file-list="imageFileList"
          :on-change="handleImageChange"
          :limit="1"
          list-type="picture"
          accept="image/*"
        >
          <el-button size="small" icon="el-icon-picture-outline">选择图片</el-button>
        </el-upload>
        <el-button
          type="primary"
          icon="el-icon-search"
          :loading="imageSearchLoading"
          :disabled="imageFileList.length===0"
          @click="searchByImage"
        >开始搜图</el-button>
      </div>

      <div v-if="imageKeyword" class="is-keyword">
        <span class="is-kw-label">识别结果：</span><span>{{ imageKeyword }}</span>
      </div>
      <div v-if="imageResultList.length>0" class="is-result-head">
        找到 <b>{{ imageResultList.length }}</b> 件相关闲置
        <span v-if="imageDegraded" class="is-degraded">（AI 暂不可用，已展示全部在售商品）</span>
      </div>

      <div class="is-result-grid" v-if="imageResultList.length>0">
        <div
          class="is-goods-card"
          v-for="g in imageResultList"
          :key="g.id"
          @click="goGoodsDetail(g.id)"
        >
          <div class="is-thumb">
            <img v-if="g.imgUrl" :src="imgSrc(g.imgUrl)" @error="onImgErr($event)">
            <div v-else class="is-no-img">暂无图片</div>
          </div>
          <h4>{{ g.title || g.name }}</h4>
          <p class="is-price">¥{{ g.price }}</p>
        </div>
      </div>
      <el-empty v-else-if="imageSearched" description="没有找到相似闲置，换个角度试试" :image-size="90"></el-empty>
    </el-dialog>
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
      // 以图搜图弹窗状态
      imageSearchVisible: false,
      imageFileList: [],
      imageSearchLoading: false,
      imageSearched: false,
      imageResultList: [],
      imageKeyword: '',
      imageDegraded: false,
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
    },
    /* ===== 以图搜图（首页弹窗内完成） ===== */
    openImageSearch() {
      this.imageFileList = []
      this.imageResultList = []
      this.imageKeyword = ''
      this.imageSearched = false
      this.imageDegraded = false
      this.imageSearchVisible = true
    },
    handleImageChange(file) {
      this.imageFileList = [file]
      this.imageResultList = []
      this.imageKeyword = ''
      this.imageSearched = false
    },
    imgSrc(url) {
      if (!url) return ''
      if (/^https?:\/\//i.test(url) || url.indexOf('data:') === 0) return url
      return 'http://localhost:8080' + (url.startsWith('/') ? url : '/' + url)
    },
    onImgErr(e) {
      e.target.style.display = 'none'
    },
    goGoodsDetail(id) {
      this.imageSearchVisible = false
      this.$router.push('/goodsDetail/' + id)
    },
    searchByImage() {
      if (this.imageFileList.length === 0) {
        this.$message.warning('请先选择一张图片')
        return
      }
      this.imageSearchLoading = true
      this.imageSearched = false
      const formData = new FormData()
      formData.append('img', this.imageFileList[0].raw)
      this.$axios.post('/api/ai/image-search', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      }).then(res => {
        this.imageSearched = true
        if (res.data && res.data.code === 200) {
          const payload = res.data.data || {}
          this.imageResultList = Array.isArray(payload.data) ? payload.data
            : (Array.isArray(res.data.data) ? res.data.data : [])
          this.imageKeyword = payload.keyword || ''
          this.imageDegraded = !!payload.degraded
        } else {
          this.$message.error((res.data && res.data.msg) || '搜图失败')
        }
      }).catch(() => {
        this.imageSearched = true
        this.$message.error('以图搜图服务异常，请确认后端已启动')
      }).finally(() => {
        this.imageSearchLoading = false
      })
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

/* 以图搜图弹窗 */
.is-tip { margin: 0 0 16px; color: #909399; font-size: 14px; }
.is-upload-row { display: flex; align-items: center; gap: 18px; flex-wrap: wrap; }
.is-keyword {
  margin-top: 16px; padding: 10px 14px; background: #f0f7ff;
  border-left: 3px solid #409eff; border-radius: 4px; font-size: 13px; color: #606266;
}
.is-kw-label { color: #409eff; font-weight: 600; }
.is-result-head { margin-top: 16px; color: #606266; font-size: 14px; }
.is-result-head b { color: #f56c6c; font-size: 16px; }
.is-degraded { color: #e6a23c; font-size: 12px; margin-left: 8px; }
.is-result-grid {
  display: grid; grid-template-columns: repeat(auto-fill, 130px); gap: 12px;
  margin-top: 12px; max-height: 360px; overflow-y: auto;
}
.is-goods-card {
  border: 1px solid #ebeef5; border-radius: 8px; padding: 8px;
  cursor: pointer; background: #fff; transition: box-shadow .2s;
}
.is-goods-card:hover { box-shadow: 0 4px 14px rgba(0,0,0,.12); }
.is-thumb { width: 100%; height: 96px; border-radius: 5px; overflow: hidden; background: #f5f7fa; }
.is-thumb img { width: 100%; height: 100%; object-fit: cover; }
.is-no-img { display: flex; align-items: center; justify-content: center; height: 100%; color: #c0c4cc; font-size: 12px; }
.is-goods-card h4 {
  margin: 8px 0 4px; font-size: 13px; color: #303133;
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}
.is-price { color: #f56c6c; font-weight: bold; font-size: 14px; margin: 0; }

@media (max-width: 980px) {
  .goods-container { grid-template-columns: repeat(2, 1fr); }
  .hero-deco { display: none; }
  .hero-text h1 { font-size: 24px; }
}
</style>

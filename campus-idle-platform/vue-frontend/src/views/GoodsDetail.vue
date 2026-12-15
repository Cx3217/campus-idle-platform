<template>
  <div class="detail-page">
    <NavBar />
    <div class="detail-container">
      <!-- 加载中/失败提示，避免纯空白 -->
      <div v-if="loading" class="state-box">
        <div class="state-icon">⏳</div>
        <div>加载中...</div>
      </div>
      <div v-else-if="!detail" class="state-box">
        <div class="state-icon">🔍</div>
        <div class="state-title">没有找到这件商品</div>
        <div class="state-sub">可能已下架或被删除</div>
        <el-button type="primary" @click="$router.push('/home')">返回首页</el-button>
      </div>

      <template v-else>
        <!-- 面包屑 -->
        <div class="breadcrumb">
          <el-link @click="$router.push('/home')">首页</el-link>
          <span>/</span>
          <span>{{ detail.category || '商品' }}</span>
          <span>/</span>
          <span class="current">{{ detail.title }}</span>
        </div>

        <div class="detail-card">
          <div class="detail-wrap">
            <!-- 图片 -->
            <div class="img-box">
              <img :src="detail.imgUrl" v-if="detail.imgUrl" />
              <div class="no-img" v-else>📦<br/>暂无图片</div>
            </div>

            <!-- 信息 -->
            <div class="info-box">
              <div class="tags-line">
                <el-tag v-if="detail.publishType" effect="dark" size="small">{{ detail.publishType }}</el-tag>
                <el-tag v-if="detail.auditStatus===1" type="success" effect="plain" size="small">已审核</el-tag>
              </div>
              <h2 class="title">{{ detail.title }}</h2>
              <p class="price">¥{{ detail.price }}</p>
              <div class="info-list">
                <div class="info-row"><span class="label">成色</span><span>{{ detail.quality || '未填写' }}</span></div>
                <div class="info-row"><span class="label">分类</span><span>{{ detail.category || '未分类' }}</span></div>
                <div class="info-row"><span class="label">交易方式</span><span>{{ detail.tradeWay || '面议' }}</span></div>
                <div class="info-row"><span class="label">交易地点</span><span>{{ detail.address || '未填写' }}</span></div>
                <div class="info-row"><span class="label">卖家</span><span>{{ detail.sellerName || '匿名同学' }}</span></div>
              </div>
              <div class="action-row">
                <el-button @click="addCollect" :type="isCollect?'warning':'primary'" icon="el-icon-star-off">
                  {{ isCollect ? '已收藏' : '收藏' }}
                </el-button>
                <el-button type="success" icon="el-icon-chat-dot-round" @click="toChat">私信卖家</el-button>
              </div>
            </div>
          </div>

          <!-- 描述 -->
          <div class="section">
            <h3 class="section-title">📝 物品描述</h3>
            <p class="desc-text">{{ detail.desc || detail.description || '卖家没有填写描述' }}</p>
          </div>

          <!-- 留言 -->
          <div class="section">
            <h3 class="section-title">💬 公开留言</h3>
            <div class="input-line">
              <el-input v-model="commentText" placeholder="写下你的留言..." maxlength="200"></el-input>
              <el-button type="primary" @click="sendComment">发送留言</el-button>
            </div>
            <div class="comment-list" v-if="commentList.length">
              <div class="comment-item" v-for="c in commentList" :key="c.id">
                <el-avatar size="small" class="comment-avatar">{{ (c.userName||'游').charAt(0) }}</el-avatar>
                <div class="comment-body">
                  <div class="comment-name">{{ c.userName || '匿名同学' }}</div>
                  <div class="comment-content">{{ c.content }}</div>
                </div>
              </div>
            </div>
            <div class="no-comment" v-else>还没有留言，来说第一句吧~</div>
          </div>
        </div>
      </template>
    </div>
  </div>
</template>

<script>
import NavBar from '@/components/NavBar.vue'
export default {
  name: 'GoodsDetail',
  components: { NavBar },
  data() {
    return {
      // 同时兼容路径参数 /goodsDetail/:id 和 query 参数 /goodsDetail?id=
      id: this.$route.params.id || this.$route.query.id,
      detail: null,
      loading: true,
      isCollect: false,
      commentText: '',
      commentList: []
    }
  },
  mounted() {
    this.loadDetail()
    this.loadComment()
    this.checkCollect()
  },
  methods: {
    loadDetail() {
      this.$axios.get('/api/goods/detail', { params: { id: this.id } }).then(res => {
        this.detail = (res.data.code === 200) ? res.data.data : null
        this.loading = false
      }).catch(() => {
        this.detail = null
        this.loading = false
      })
    },
    checkCollect() {
      this.$axios.get('/api/collect/check', { params: { goodsId: this.id } }).then(res => {
        this.isCollect = !!res.data.data
      }).catch(() => {})
    },
    addCollect() {
      this.$axios.post('/api/collect/add', { goodsId: this.id }).then(res => {
        if (res.data.code === 200) {
          this.isCollect = !this.isCollect
          this.$message.success(this.isCollect ? '收藏成功' : '已取消收藏')
        }
      }).catch(() => {
        this.$message.error('操作失败，请先登录')
      })
    },
    sendComment() {
      if (!this.commentText) return this.$message.warning('留言不能为空')
      this.$axios.post('/api/comment/add', { goodsId: this.id, content: this.commentText }).then(res => {
        if (res.data.code === 200) {
          this.commentText = ''
          this.loadComment()
          this.$message.success('留言成功')
        }
      }).catch(() => {
        this.$message.error('留言失败，请先登录')
      })
    },
    loadComment() {
      this.$axios.get('/api/comment/list', { params: { goodsId: this.id } }).then(res => {
        this.commentList = res.data.data || []
      }).catch(() => {})
    },
    toChat() {
      // 未登录时引导登录，登录后带着卖家信息回到消息页
      const user = JSON.parse(localStorage.getItem('user') || 'null')
      if (!user || !user.id) {
        this.$message.warning('请先登录后再私信卖家')
        this.$router.push({ path: '/login', query: { redirect: this.$route.fullPath } })
        return
      }
      if (!this.detail.sellerId) {
        this.$message.warning('该商品未绑定卖家，暂不能私信')
        return
      }
      if (String(this.detail.sellerId) === String(user.id)) {
        this.$message.info('这是你自己发布的商品哦')
        return
      }
      this.$router.push({
        path: '/message',
        query: { toUserId: this.detail.sellerId, toName: this.detail.sellerName || '' }
      })
    }
  }
}
</script>

<style scoped>
.detail-page { background: #f5f7fa; min-height: 100vh; padding-bottom: 50px; }
.detail-container { width: 1000px; max-width: 94%; margin: 24px auto; }

.state-box {
  background: #fff; border-radius: 14px; padding: 70px 20px; text-align: center; color: #909399;
}
.state-icon { font-size: 56px; margin-bottom: 12px; }
.state-title { font-size: 18px; color: #606266; margin-bottom: 6px; }
.state-sub { font-size: 13px; margin-bottom: 20px; }

.breadcrumb { display: flex; gap: 8px; align-items: center; font-size: 13px; color: #909399; margin-bottom: 14px; }
.breadcrumb .current { color: #606266; }

.detail-card { background: #fff; border-radius: 16px; padding: 28px; box-shadow: 0 2px 16px rgba(0,0,0,.05); }
.detail-wrap { display: flex; gap: 34px; }
.img-box {
  width: 380px; height: 380px; flex-shrink: 0; border-radius: 12px; overflow: hidden;
  background: #f5f7fa; display: flex; align-items: center; justify-content: center;
}
.img-box img { width: 100%; height: 100%; object-fit: cover; }
.no-img { color: #c0c4cc; font-size: 20px; text-align: center; line-height: 1.8; }
.info-box { flex: 1; }
.tags-line { display: flex; gap: 8px; margin-bottom: 12px; }
.title { font-size: 24px; margin: 0 0 10px; color: #303133; }
.price { color: #f56c6c; font-size: 30px; font-weight: 700; margin: 0 0 20px; }
.info-list { border-top: 1px solid #f0f0f0; padding-top: 14px; }
.info-row { display: flex; gap: 16px; padding: 7px 0; font-size: 14px; color: #606266; }
.info-row .label { color: #909399; width: 70px; flex-shrink: 0; }
.action-row { display: flex; gap: 12px; margin-top: 24px; }

.section { margin-top: 26px; padding-top: 22px; border-top: 1px solid #f0f0f0; }
.section-title { font-size: 17px; color: #303133; margin: 0 0 14px; }
.desc-text { color: #606266; line-height: 1.8; white-space: pre-wrap; }
.input-line { display: flex; gap: 12px; margin-bottom: 18px; }
.comment-list { display: flex; flex-direction: column; gap: 14px; }
.comment-item { display: flex; gap: 12px; align-items: flex-start; }
.comment-avatar { background: linear-gradient(135deg,#409eff,#7b5cff); }
.comment-name { font-size: 13px; color: #909399; margin-bottom: 4px; }
.comment-content { font-size: 14px; color: #606266; background: #f5f7fa; padding: 10px 14px; border-radius: 8px; }
.no-comment { color: #a8abb2; font-size: 13px; text-align: center; padding: 24px 0; }

@media (max-width: 820px) {
  .detail-wrap { flex-direction: column; }
  .img-box { width: 100%; height: 280px; }
}
</style>

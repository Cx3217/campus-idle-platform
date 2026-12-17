<template>
  <div class="page">
    <NavBar />
    <div class="container">
      <el-card>
        <div class="head">
          <h2>我发布的闲置</h2>
          <el-button type="primary" size="small" @click="$router.push('/publish')">+ 发布新闲置</el-button>
        </div>

        <el-row :gutter="20" v-if="goodsList.length">
          <el-col :span="8" v-for="item in goodsList" :key="item.id" style="margin-bottom:20px">
            <el-card shadow="hover" class="goods-card">
              <img :src="item.imgUrl || 'https://via.placeholder.com/200'" class="goods-img" />
              <div class="goods-info">
                <h4 class="goods-title">{{ item.title }}</h4>
                <p class="goods-price">¥{{ item.price }}</p>
                <p class="goods-meta">
                  <el-tag :type="auditType(item.auditStatus)" size="mini">{{ auditText(item.auditStatus) }}</el-tag>
                  <el-tag :type="statusType(item.status)" size="mini" style="margin-left:6px">{{ statusText(item.status) }}</el-tag>
                </p>
                <p class="goods-time" v-if="item.createTime">{{ item.createTime }}</p>
                <p class="goods-reason" v-if="item.auditStatus === 2 && item.reason">驳回原因：{{ item.reason }}</p>
                <div class="goods-actions">
                  <el-button size="mini" type="primary" plain @click="openEditPrice(item)">改价</el-button>
                  <el-button size="mini" type="danger" @click="del(item.id)">删除</el-button>
                </div>
              </div>
            </el-card>
          </el-col>
        </el-row>

        <el-empty v-else description="你还没有发布任何闲置，快去发布一件吧"></el-empty>
      </el-card>

      <!-- 改价弹窗 -->
      <el-dialog title="修改价格" :visible.sync="priceDialog" width="400px" :close-on-click-modal="false">
        <div v-if="editingGoods">
          <p style="color:#909399;margin:0 0 12px">商品：{{ editingGoods.title }}</p>
          <el-input v-model="newPrice" placeholder="输入新价格（元）" type="number" min="0">
            <template slot="prepend">¥</template>
          </el-input>
        </div>
        <span slot="footer">
          <el-button @click="priceDialog = false">取消</el-button>
          <el-button type="primary" @click="savePrice">确定</el-button>
        </span>
      </el-dialog>
    </div>
  </div>
</template>

<script>
import NavBar from '@/components/NavBar.vue'
export default {
  name: 'MyGoods',
  components: { NavBar },
  data() {
    return {
      goodsList: [],
      priceDialog: false,
      editingGoods: null,
      newPrice: ''
    }
  },
  mounted() {
    this.loadMyGoods()
  },
  methods: {
    loadMyGoods() {
      let curUser = {}
      try { curUser = JSON.parse(localStorage.getItem('user') || '{}') } catch (e) { curUser = {} }
      const myId = curUser.id
      const myName = curUser.nickname || curUser.username || ''

      // 该接口返回全部商品（含待审核/驳回），前端按当前用户过滤出"我发布的"
      this.$axios.get('/goods/admin/list').then(res => {
        const all = Array.isArray(res.data) ? res.data : (res.data.data || [])
        this.goodsList = all.filter(g => {
          const idMatch = myId != null && String(g.sellerId) === String(myId)
          const nameMatch = !!myName && (g.sellerName === myName || g.publishUser === myName)
          return idMatch || nameMatch
        })
      }).catch(() => {
        this.$message.error('加载我的发布失败')
      })
    },
    auditText(s) {
      if (s === 1) return '审核通过'
      if (s === 2) return '已驳回'
      return '待审核'
    },
    auditType(s) {
      if (s === 1) return 'success'
      if (s === 2) return 'danger'
      return 'warning'
    },
    statusText(s) {
      if (s === 0) return '已上架'
      if (s === 2) return '已成交'
      return '在售'
    },
    statusType(s) {
      if (s === 2) return 'info'
      return ''
    },
    openEditPrice(item) {
      this.editingGoods = item
      this.newPrice = String(item.price == null ? '' : item.price).replace(/[^\d.]/g, '')
      this.priceDialog = true
    },
    savePrice() {
      const price = String(this.newPrice || '').trim()
      if (!price || isNaN(Number(price)) || Number(price) < 0) {
        this.$message.warning('请输入有效的价格')
        return
      }
      this.$axios.post('/api/goods/updatePrice', null, {
        params: { id: this.editingGoods.id, price: price }
      }).then(res => {
        if (res.data && res.data.code === 200) {
          this.$message.success('改价成功')
          this.priceDialog = false
          this.loadMyGoods()
        } else {
          this.$message.error((res.data && res.data.msg) || '改价失败')
        }
      }).catch(() => this.$message.error('改价失败'))
    },
    del(id) {
      this.$confirm('确定删除这件闲置吗？').then(() => {
        this.$axios.delete('/api/goods/delete/' + id).then(() => {
          this.$message.success('删除成功')
          this.loadMyGoods()
        }).catch(() => {
          this.$message.error('删除失败')
        })
      }).catch(() => {})
    }
  }
}
</script>

<style scoped>
.page { background: #f5f7fa; min-height: 100vh; }
.container { padding: 30px; max-width: 1200px; margin: 0 auto; }
.head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; }
.head h2 { margin: 0; }
.goods-card { height: 100%; }
.goods-img { width: 100%; height: 180px; object-fit: cover; border-radius: 6px; }
.goods-title { margin: 12px 0 6px; font-size: 15px; }
.goods-price { color: #f56c6c; font-size: 18px; font-weight: bold; margin: 0 0 8px; }
.goods-meta { margin: 0 0 6px; }
.goods-time { color: #999; font-size: 12px; margin: 0; }
.goods-reason { color: #f56c6c; font-size: 12px; margin: 6px 0 0; }
.goods-actions { display: flex; gap: 8px; margin-top: 10px; }
</style>

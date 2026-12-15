<template>
  <div class="page">
    <NavBar />
    <!-- Hero -->
    <div class="hero">
      <div class="hero-inner">
        <div>
          <h1>📝 成交订单</h1>
          <p>查看你买到的和卖出的所有交易记录</p>
        </div>
        <el-button icon="el-icon-refresh" circle @click="loadOrder" title="刷新"></el-button>
      </div>
    </div>

    <div class="container">
      <!-- 统计 -->
      <div class="stat-bar">
        <div class="stat-item"><span class="stat-num">{{ orderList.length }}</span><span class="stat-label">全部订单</span></div>
        <div class="stat-item"><span class="stat-num">{{ boughtCount }}</span><span class="stat-label">我买到的</span></div>
        <div class="stat-item"><span class="stat-num">{{ soldCount }}</span><span class="stat-label">我卖出的</span></div>
      </div>

      <!-- 订单卡片 -->
      <div class="order-list" v-if="orderList.length">
        <div class="order-card" v-for="o in orderList" :key="o.id">
          <div class="order-head">
            <span class="order-no">订单号 {{ o.orderNo }}</span>
            <span class="role-tag" :class="myRole(o) === 'buyer' ? 'role-buy' : 'role-sell'">
              {{ myRole(o) === 'buyer' ? '🛒 我买到的' : '💰 我卖出的' }}
            </span>
            <span class="status-tag">{{ o.status }}</span>
          </div>
          <div class="order-body">
            <div class="goods-info">
              <div class="goods-emoji">📦</div>
              <div>
                <div class="goods-name">{{ o.goodsName }}</div>
                <div class="goods-price">¥ {{ o.price }}</div>
              </div>
            </div>
            <div class="trade-info">
              <div><span class="label">卖家</span>{{ o.sellerName }}</div>
              <div><span class="label">买家</span>{{ o.buyerName }}</div>
              <div><span class="label">时间</span>{{ formatTime(o.createTime) }}</div>
            </div>
          </div>
        </div>
      </div>

      <el-empty v-else description="暂无交易订单，快去淘点好物吧～"></el-empty>
    </div>
  </div>
</template>
<script>
import NavBar from '@/components/NavBar.vue'
export default {
  components:{NavBar},
  data(){
    return {
      orderList:[],
      me: null
    }
  },
  computed:{
    boughtCount(){
      return this.orderList.filter(o => this.myRole(o) === 'buyer').length
    },
    soldCount(){
      return this.orderList.filter(o => this.myRole(o) === 'seller').length
    }
  },
  mounted(){
    try { this.me = JSON.parse(localStorage.getItem('user') || '{}').id } catch (e) { this.me = null }
    this.loadOrder()
  },
  methods:{
    // 判断我在该订单中的角色：买家 / 卖家
    myRole(o){
      if (this.me == null) return 'seller'
      return String(o.buyerId) === String(this.me) ? 'buyer' : 'seller'
    },
    formatTime(t){
      if (!t) return '-'
      const d = new Date(t)
      if (isNaN(d.getTime())) return String(t).replace('T',' ').substring(0,16)
      return d.toLocaleString('zh-CN', { hour12: false })
    },
    loadOrder(){
      this.$axios.get('/api/order/list').then(res=>{
        if(res.data.code===200){
          // 隐私：只显示与自己相关的订单（我是买家或卖家）
          const list = res.data.data || []
          this.orderList = this.me != null
            ? list.filter(o => String(o.buyerId) === String(this.me) || String(o.sellerId) === String(this.me))
            : []
        }
      })
    }
  }
}
</script>
<style scoped>
.page{ background:#f5f7fa; min-height:100vh; }
.hero{
  background: linear-gradient(135deg,#409eff,#7b5cff);
  color:#fff; padding:36px 30px;
}
.hero-inner{
  max-width:1100px; margin:0 auto;
  display:flex; align-items:center; justify-content:space-between;
}
.hero h1{ margin:0 0 8px; font-size:28px; }
.hero p{ margin:0; opacity:.9; font-size:14px; }
.container{ max-width:1100px; margin:0 auto; padding:26px 30px 50px; }

.stat-bar{
  display:flex; gap:16px; margin-bottom:22px;
}
.stat-item{
  flex:1; background:#fff; border-radius:14px; padding:18px 22px;
  display:flex; align-items:baseline; gap:10px;
  box-shadow:0 4px 16px rgba(64,120,240,.08);
}
.stat-num{ font-size:26px; font-weight:700; color:#5b5cff; }
.stat-label{ font-size:13px; color:#909399; }

.order-list{ display:flex; flex-direction:column; gap:14px; }
.order-card{
  background:#fff; border-radius:14px; overflow:hidden;
  box-shadow:0 4px 16px rgba(64,120,240,.08);
  transition:transform .2s, box-shadow .2s;
}
.order-card:hover{ transform:translateY(-2px); box-shadow:0 8px 24px rgba(64,120,240,.16); }
.order-head{
  display:flex; align-items:center; gap:12px;
  padding:12px 20px; background:#f8faff;
  border-bottom:1px solid #eef1f8;
}
.order-no{ font-size:13px; color:#606266; font-weight:600; }
.role-tag{ font-size:12px; padding:3px 10px; border-radius:12px; }
.role-buy{ background:#e8f3ff; color:#409eff; }
.role-sell{ background:#fff2e8; color:#e68a2e; }
.status-tag{ margin-left:auto; font-size:12px; color:#67c23a; background:#f0f9eb; padding:3px 10px; border-radius:12px; }
.order-body{
  display:flex; align-items:center; justify-content:space-between;
  padding:18px 20px; gap:20px; flex-wrap:wrap;
}
.goods-info{ display:flex; align-items:center; gap:14px; }
.goods-emoji{
  width:54px; height:54px; border-radius:12px;
  background:linear-gradient(135deg,#e8f0ff,#f3eaffe);
  display:flex; align-items:center; justify-content:center; font-size:26px;
}
.goods-name{ font-size:15px; font-weight:600; color:#1f2d3d; margin-bottom:6px; }
.goods-price{ font-size:16px; font-weight:700; color:#f56c6c; }
.trade-info{ display:flex; gap:22px; flex-wrap:wrap; font-size:13px; color:#606266; }
.trade-info .label{ color:#a0a4ac; margin-right:6px; }
@media (max-width:600px){
  .stat-bar{ flex-direction:column; }
  .trade-info{ gap:10px; }
}
</style>

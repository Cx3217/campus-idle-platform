<template>
  <div class="page">
    <NavBar />
    <div class="container">
      <!-- 顶部标题 -->
      <div class="board-header">
        <div>
          <h1 class="board-title">📊 平台数据看板</h1>
          <p class="board-sub">校闲小栈运营概览 · 实时掌握平台动态</p>
        </div>
        <div class="board-date">{{ today }}</div>
      </div>

      <!-- 四个核心指标卡 -->
      <el-row :gutter="18" class="stat-row">
        <el-col :span="6" v-for="card in statCards" :key="card.key">
          <div class="stat-card" :style="{ background: card.bg }">
            <div class="stat-icon" :style="{ background: card.iconBg }">{{ card.icon }}</div>
            <div class="stat-body">
              <div class="stat-label">{{ card.label }}</div>
              <div class="stat-num">{{ card.value }}<span class="stat-unit">{{ card.unit }}</span></div>
              <div class="stat-foot">{{ card.foot }}</div>
            </div>
            <div class="stat-deco"></div>
          </div>
        </el-col>
      </el-row>

      <!-- 图表区 -->
      <el-row :gutter="18" class="chart-row">
        <!-- 审核状态环形图 -->
        <el-col :span="8">
          <div class="panel">
            <div class="panel-title">商品审核状态</div>
            <div class="donut-wrap">
              <svg viewBox="0 0 200 200" class="donut">
                <circle v-for="(seg, i) in donutSegments" :key="i"
                        cx="100" cy="100" r="72" fill="none"
                        :stroke="seg.color" stroke-width="26"
                        :stroke-dasharray="seg.dash" :stroke-dashoffset="seg.offset"
                        transform="rotate(-90 100 100)" stroke-linecap="butt" />
              </svg>
              <div class="donut-center">
                <div class="donut-total">{{ goodsList.length }}</div>
                <div class="donut-label">商品总数</div>
              </div>
            </div>
            <div class="legend">
              <div class="legend-item" v-for="item in auditLegend" :key="item.label">
                <span class="legend-dot" :style="{ background: item.color }"></span>
                <span class="legend-name">{{ item.label }}</span>
                <span class="legend-val">{{ item.value }}</span>
              </div>
            </div>
          </div>
        </el-col>

        <!-- 分类分布柱状图 -->
        <el-col :span="8">
          <div class="panel">
            <div class="panel-title">商品分类分布</div>
            <div class="bar-chart">
              <div class="bar-item" v-for="c in categoryData" :key="c.name">
                <span class="bar-name">{{ c.name }}</span>
                <div class="bar-track">
                  <div class="bar-fill" :style="{ width: c.pct + '%', background: c.color }"></div>
                </div>
                <span class="bar-val">{{ c.value }}</span>
              </div>
              <div v-if="!categoryData.length" class="empty-hint">暂无商品数据</div>
            </div>
          </div>
        </el-col>

        <!-- 交易/用户 微型趋势 -->
        <el-col :span="8">
          <div class="panel">
            <div class="panel-title">平台概况</div>
            <div class="overview">
              <div class="overview-item">
                <span class="ov-icon">👥</span>
                <span class="ov-label">注册用户</span>
                <span class="ov-value">{{ totalUser }}</span>
              </div>
              <div class="overview-item">
                <span class="ov-icon">📦</span>
                <span class="ov-label">在售商品</span>
                <span class="ov-value">{{ onSaleCount }}</span>
              </div>
              <div class="overview-item">
                <span class="ov-icon">✅</span>
                <span class="ov-label">已审核</span>
                <span class="ov-value">{{ approvedCount }}</span>
              </div>
              <div class="overview-item">
                <span class="ov-icon">📋</span>
                <span class="ov-label">成交量</span>
                <span class="ov-value">{{ totalOrder }}</span>
              </div>
            </div>
            <div class="gauge-block">
              <svg viewBox="0 0 200 110" class="gauge-svg">
                <path d="M 20 100 A 80 80 0 0 1 180 100" fill="none" stroke="#eef1f8" stroke-width="16" stroke-linecap="round" />
                <path d="M 20 100 A 80 80 0 0 1 180 100" fill="none" stroke="url(#gaugeGrad)" stroke-width="16" stroke-linecap="round"
                      :stroke-dasharray="gaugeDash" />
                <defs>
                  <linearGradient id="gaugeGrad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stop-color="#67C23A" />
                    <stop offset="100%" stop-color="#409EFF" />
                  </linearGradient>
                </defs>
                <text x="100" y="88" text-anchor="middle" class="gauge-num">{{ auditRate }}%</text>
              </svg>
              <div class="gauge-label">审核完成率 · 已通过 {{ approvedCount }}/{{ goodsList.length }}</div>
            </div>
          </div>
        </el-col>
      </el-row>

      <!-- 更多维度图表 -->
      <el-row :gutter="18" class="chart-row">
        <!-- 价格区间分布（垂直柱状） -->
        <el-col :span="8">
          <div class="panel">
            <div class="panel-title">价格区间分布</div>
            <div class="vbar-chart">
              <div class="vbar-item" v-for="b in priceBuckets" :key="b.label">
                <div class="vbar-track">
                  <div class="vbar-fill" :style="{ height: b.h + '%', background: b.color }"></div>
                  <span class="vbar-num">{{ b.value }}</span>
                </div>
                <span class="vbar-label">{{ b.label }}</span>
              </div>
              <div v-if="!goodsList.length" class="empty-hint">暂无商品数据</div>
            </div>
            <div class="chart-foot">单位：元 · 共 {{ goodsList.length }} 件商品</div>
          </div>
        </el-col>

        <!-- 发布趋势（折线图） -->
        <el-col :span="8">
          <div class="panel">
            <div class="panel-title">发布趋势</div>
            <div class="line-chart">
              <svg viewBox="0 0 300 120" preserveAspectRatio="none" class="line-svg">
                <defs>
                  <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="#409EFF" stop-opacity="0.35" />
                    <stop offset="100%" stop-color="#409EFF" stop-opacity="0.02" />
                  </linearGradient>
                </defs>
                <line x1="10" y1="100" x2="290" y2="100" stroke="#eef1f8" stroke-width="1" />
                <line x1="10" y1="60" x2="290" y2="60" stroke="#f4f6fb" stroke-width="1" />
                <polygon v-if="trendData.points.length"
                         :points="'10,100 ' + trendData.polyline + ' 290,100'" fill="url(#areaGrad)" />
                <polyline v-if="trendData.points.length" :points="trendData.polyline"
                          fill="none" stroke="#409EFF" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" />
                <circle v-for="(p, i) in trendData.points" :key="i"
                        :cx="p.x" :cy="p.y" r="3.5" fill="#fff" stroke="#409EFF" stroke-width="2" />
              </svg>
              <div class="line-labels">
                <span v-for="(p, i) in trendData.points" :key="i">{{ p.label }}</span>
              </div>
              <div v-if="!trendData.points.length" class="empty-hint">暂无发布记录</div>
            </div>
            <div class="chart-foot">按发布日聚合 · 最近 {{ trendData.points.length }} 个活跃日</div>
          </div>
        </el-col>

        <!-- 发布达人榜（排行条） -->
        <el-col :span="8">
          <div class="panel">
            <div class="panel-title">发布达人榜</div>
            <div class="rank-list">
              <div class="rank-item" v-for="(r, i) in sellerRank" :key="r.name">
                <span class="rank-no" :class="'no' + (i + 1)">{{ i + 1 }}</span>
                <div class="rank-main">
                  <div class="rank-top"><span class="rank-name">{{ r.name }}</span><span class="rank-val">{{ r.value }} 件</span></div>
                  <div class="rank-track"><div class="rank-fill" :style="{ width: r.pct + '%', background: r.color }"></div></div>
                </div>
              </div>
              <div v-if="!sellerRank.length" class="empty-hint">暂无数据</div>
            </div>
          </div>
        </el-col>
      </el-row>

      <!-- 最近商品 + 快捷操作 -->
      <el-row :gutter="18" class="bottom-row">
        <el-col :span="16">
          <div class="panel">
            <div class="panel-title">最近发布</div>
            <el-table :data="recentGoods" size="small" style="width:100%">
              <el-table-column prop="title" label="商品" show-overflow-tooltip />
              <el-table-column prop="category" label="分类" width="90">
                <template slot-scope="s"><span>{{ s.row.category || '未分类' }}</span></template>
              </el-table-column>
              <el-table-column prop="price" label="价格" width="100">
                <template slot-scope="s"><span class="tbl-price">¥{{ s.row.price || '面议' }}</span></template>
              </el-table-column>
              <el-table-column prop="auditStatus" label="状态" width="100">
                <template slot-scope="s">
                  <el-tag :type="s.row.auditStatus === 1 ? 'success' : (s.row.auditStatus === 2 ? 'danger' : 'warning')" size="mini">
                    {{ s.row.auditStatus === 1 ? '已通过' : (s.row.auditStatus === 2 ? '已驳回' : '待审核') }}
                  </el-tag>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </el-col>
        <el-col :span="8">
          <div class="panel quick-panel">
            <div class="panel-title">快捷管理</div>
            <div class="quick-grid">
              <div class="quick-btn q1" @click="$router.push('/admin/audit')">
                <span class="q-icon">🛡️</span><span>商品审核</span>
                <span class="q-badge" v-if="waitAudit">{{ waitAudit }}</span>
              </div>
              <div class="quick-btn q2" @click="$router.push('/admin/goodsManage')">
                <span class="q-icon">📦</span><span>商品管理</span>
              </div>
              <div class="quick-btn q2" @click="$router.push('/admin/demandManage')">
                <span class="q-icon">🙋</span><span>求购管理</span>
              </div>
              <div class="quick-btn q3" @click="$router.push('/admin/userManage')">
                <span class="q-icon">👥</span><span>用户管理</span>
              </div>
              <div class="quick-btn q4" @click="$router.push('/admin/illegalWord')">
                <span class="q-icon">🚫</span><span>敏感词</span>
              </div>
            </div>
          </div>
        </el-col>
      </el-row>
    </div>
  </div>
</template>
<script>
import NavBar from '@/components/NavBar.vue'

const PALETTE = ['#409EFF', '#7B68EE', '#67C23A', '#E6A23C', '#F56C6C', '#17A2B8', '#C0598F']

export default {
  name: 'AdminIndex',
  components: { NavBar },
  data() {
    return {
      totalUser: 0,
      totalGoods: 0,
      totalOrder: 0,
      waitAudit: 0,
      goodsList: [],
      today: ''
    }
  },
  computed: {
    statCards() {
      return [
        { key: 'user', label: '用户总数', value: this.totalUser, unit: '人', icon: '👥', foot: '平台注册用户', bg: 'linear-gradient(135deg,#eaf2ff,#f3ecff)', iconBg: 'linear-gradient(135deg,#409EFF,#7B68EE)' },
        { key: 'goods', label: '商品总数', value: this.totalGoods, unit: '件', icon: '📦', foot: '累计发布闲置', bg: 'linear-gradient(135deg,#e9f9ef,#e6f7f5)', iconBg: 'linear-gradient(135deg,#67C23A,#17A2B8)' },
        { key: 'order', label: '订单总数', value: this.totalOrder, unit: '笔', icon: '📋', foot: '累计成交记录', bg: 'linear-gradient(135deg,#fff4e5,#fff0e6)', iconBg: 'linear-gradient(135deg,#E6A23C,#F56C6C)' },
        { key: 'audit', label: '待审核', value: this.waitAudit, unit: '件', icon: '⏳', foot: this.waitAudit ? '需要尽快处理' : '全部已处理', bg: 'linear-gradient(135deg,#fdeaea,#f9eaf3)', iconBg: 'linear-gradient(135deg,#F56C6C,#C0598F)' }
      ]
    },
    approvedCount() {
      return this.goodsList.filter(g => g.auditStatus === 1).length
    },
    onSaleCount() {
      return this.goodsList.filter(g => g.auditStatus === 1 && g.status !== 0).length
    },
    auditRate() {
      if (!this.goodsList.length) return 0
      return Math.round(this.approvedCount / this.goodsList.length * 100)
    },
    auditLegend() {
      const rejected = this.goodsList.filter(g => g.auditStatus === 2).length
      const pending = this.goodsList.filter(g => g.auditStatus !== 1 && g.auditStatus !== 2).length
      return [
        { label: '已通过', value: this.approvedCount, color: '#67C23A' },
        { label: '待审核', value: pending, color: '#E6A23C' },
        { label: '已驳回', value: rejected, color: '#F56C6C' }
      ]
    },
    donutSegments() {
      const total = this.goodsList.length || 1
      const data = this.auditLegend
      const C = 2 * Math.PI * 72
      let acc = 0
      return data.map(item => {
        const frac = item.value / total
        const len = frac * C
        const seg = { color: item.color, dash: len + ' ' + (C - len), offset: -acc * C }
        acc += frac
        return seg
      })
    },
    categoryData() {
      const map = {}
      this.goodsList.forEach(g => {
        const name = g.category || '其他'
        map[name] = (map[name] || 0) + 1
      })
      const arr = Object.keys(map).map((name, i) => ({
        name, value: map[name], color: PALETTE[i % PALETTE.length]
      })).sort((a, b) => b.value - a.value)
      const max = arr.length ? arr[0].value : 1
      arr.forEach(a => { a.pct = Math.round(a.value / max * 100) })
      return arr
    },
    // 价格区间分布
    priceBuckets() {
      const ranges = [
        { label: '0-30', min: 0, max: 30, color: '#409EFF' },
        { label: '31-100', min: 30, max: 100, color: '#17A2B8' },
        { label: '101-300', min: 100, max: 300, color: '#E6A23C' },
        { label: '300+', min: 300, max: Infinity, color: '#F56C6C' }
      ]
      const arr = ranges.map(r => ({ label: r.label, color: r.color, value: 0 }))
      this.goodsList.forEach(g => {
        const p = Number(g.price) || 0
        const idx = ranges.findIndex(r => p >= r.min && (r.max === Infinity ? true : p < r.max))
        if (idx >= 0) arr[idx].value++
      })
      const max = Math.max(1, ...arr.map(a => a.value))
      arr.forEach(a => { a.h = Math.max(a.value ? 8 : 0, Math.round(a.value / max * 88)) })
      return arr
    },
    // 发布趋势（按发布日聚合，最近 8 个活跃日）
    trendData() {
      const map = {}
      this.goodsList.forEach(g => {
        const d = String(g.createTime || '').substring(0, 10)
        if (d) map[d] = (map[d] || 0) + 1
      })
      const keys = Object.keys(map).sort().slice(-8)
      const max = Math.max(1, ...keys.map(k => map[k]))
      const points = keys.map((k, i) => {
        const x = keys.length === 1 ? 150 : Math.round(20 + i * (260 / (keys.length - 1)))
        const y = Math.round(100 - (map[k] / max) * 78)
        return { x, y, label: k.substring(5), value: map[k] }
      })
      return { points, polyline: points.map(p => p.x + ',' + p.y).join(' ') }
    },
    // 发布达人榜
    sellerRank() {
      const map = {}
      this.goodsList.forEach(g => {
        const n = g.sellerName || g.publishUser || '匿名同学'
        map[n] = (map[n] || 0) + 1
      })
      const arr = Object.keys(map).map((name, i) => ({
        name, value: map[name], color: PALETTE[i % PALETTE.length]
      })).sort((a, b) => b.value - a.value).slice(0, 5)
      const max = arr.length ? arr[0].value : 1
      arr.forEach(a => { a.pct = Math.round(a.value / max * 100) })
      return arr
    },
    // 半圆仪表盘弧长：半径 80 的半圆周长 ≈ 251.3
    gaugeDash() {
      const total = Math.PI * 80
      return Math.round(this.auditRate / 100 * total) + ' ' + Math.round(total)
    },
    recentGoods() {
      return this.goodsList.slice(0, 6)
    }
  },
  mounted() {
    const d = new Date()
    this.today = d.getFullYear() + '年' + (d.getMonth() + 1) + '月' + d.getDate() + '日'
    this.loadStat()
    this.loadGoods()
  },
  methods: {
    loadStat() {
      this.$axios.get('/api/admin/stat').then(res => {
        if (res.data.code === 200) {
          const d = res.data.data
          this.totalUser = d.totalUser
          this.totalGoods = d.totalGoods
          this.totalOrder = d.totalOrder
          this.waitAudit = d.waitAudit
        }
      })
    },
    loadGoods() {
      this.$axios.get('/api/admin/goods/list').then(res => {
        if (res.data.code === 200) this.goodsList = res.data.data || []
      })
    }
  }
}
</script>
<style scoped>
.page { background: #f4f6fb; min-height: 100vh; padding-bottom: 40px; }
.container { padding: 28px 30px; max-width: 1440px; margin: 0 auto; }

.board-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 22px; }
.board-title { font-size: 26px; font-weight: 800; margin: 0 0 6px; color: #1f2d3d; }
.board-sub { font-size: 13px; color: #909399; margin: 0; }
.board-date { font-size: 13px; color: #909399; background: #fff; padding: 8px 16px; border-radius: 20px; box-shadow: 0 2px 10px rgba(0,0,0,.04); }

.stat-row { margin-bottom: 18px; }
.stat-card {
  position: relative; display: flex; align-items: center; gap: 16px;
  padding: 22px 20px; border-radius: 16px; overflow: hidden; height: 116px;
  box-shadow: 0 4px 18px rgba(64,120,240,.08);
}
.stat-icon {
  width: 58px; height: 58px; border-radius: 14px; flex-shrink: 0;
  display: flex; align-items: center; justify-content: center; font-size: 28px;
  box-shadow: 0 4px 12px rgba(0,0,0,.1);
}
.stat-body { position: relative; z-index: 2; }
.stat-label { font-size: 14px; color: #606266; margin-bottom: 4px; }
.stat-num { font-size: 32px; font-weight: 800; color: #1f2d3d; line-height: 1.1; }
.stat-unit { font-size: 14px; font-weight: 500; color: #909399; margin-left: 3px; }
.stat-foot { font-size: 11px; color: #a0a4ac; margin-top: 4px; }
.stat-deco { position: absolute; right: -20px; bottom: -30px; width: 90px; height: 90px; border-radius: 50%; background: rgba(255,255,255,.35); }

.chart-row, .bottom-row { margin-bottom: 18px; }
.panel { background: #fff; border-radius: 16px; padding: 22px; height: 100%; box-shadow: 0 4px 18px rgba(64,120,240,.06); }
.panel-title { font-size: 16px; font-weight: 700; color: #1f2d3d; margin-bottom: 18px; padding-left: 12px; border-left: 4px solid #409EFF; }

/* 环形图 */
.donut-wrap { position: relative; width: 200px; height: 200px; margin: 0 auto 10px; }
.donut { width: 100%; height: 100%; }
.donut-center { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; }
.donut-total { font-size: 38px; font-weight: 800; color: #1f2d3d; }
.donut-label { font-size: 12px; color: #909399; }
.legend { display: flex; justify-content: center; gap: 18px; flex-wrap: wrap; margin-top: 6px; }
.legend-item { display: flex; align-items: center; gap: 6px; font-size: 12px; color: #606266; }
.legend-dot { width: 10px; height: 10px; border-radius: 50%; }
.legend-val { font-weight: 700; color: #1f2d3d; }

/* 柱状图 */
.bar-chart { display: flex; flex-direction: column; gap: 14px; padding-top: 4px; }
.bar-item { display: flex; align-items: center; gap: 10px; }
.bar-name { width: 48px; font-size: 12px; color: #606266; flex-shrink: 0; text-align: right; }
.bar-track { flex: 1; height: 18px; background: #f0f2f8; border-radius: 10px; overflow: hidden; }
.bar-fill { height: 100%; border-radius: 10px; transition: width .5s ease; }
.bar-val { width: 22px; font-size: 12px; color: #606266; font-weight: 700; }
.empty-hint { text-align: center; color: #c0c4cc; font-size: 13px; padding: 40px 0; }

/* 平台概况 */
.overview { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.overview-item { display: flex; align-items: center; gap: 8px; background: #f8faff; border-radius: 12px; padding: 14px 12px; }
.ov-icon { font-size: 20px; }
.ov-label { font-size: 12px; color: #909399; flex: 1; }
.ov-value { font-size: 20px; font-weight: 800; color: #1f2d3d; }
/* 半圆仪表盘 */
.gauge-block { margin-top: 14px; text-align: center; }
.gauge-svg { width: 190px; height: 105px; }
.gauge-num { font-size: 30px; font-weight: 800; fill: #1f2d3d; }
.gauge-label { font-size: 12px; color: #909399; margin-top: -4px; }

/* 价格区间垂直柱状图 */
.vbar-chart { display: flex; align-items: flex-end; justify-content: space-around; height: 180px; padding-top: 8px; }
.vbar-item { display: flex; flex-direction: column; align-items: center; flex: 1; height: 100%; }
.vbar-track { position: relative; width: 32px; flex: 1; display: flex; align-items: flex-end; }
.vbar-fill { width: 100%; border-radius: 8px 8px 0 0; transition: height .5s ease; min-height: 0; }
.vbar-num { position: absolute; top: -20px; width: 100%; text-align: center; font-size: 12px; font-weight: 700; color: #606266; }
.vbar-label { font-size: 11px; color: #909399; margin-top: 8px; white-space: nowrap; }
.chart-foot { text-align: center; font-size: 11px; color: #c0c4cc; margin-top: 12px; }

/* 发布趋势折线图 */
.line-chart { height: 180px; position: relative; }
.line-svg { width: 100%; height: 140px; }
.line-labels { display: flex; justify-content: space-between; padding: 0 4px; }
.line-labels span { font-size: 10px; color: #a0a4ac; }

/* 发布达人榜 */
.rank-list { display: flex; flex-direction: column; gap: 14px; padding-top: 2px; }
.rank-item { display: flex; align-items: center; gap: 10px; }
.rank-no { width: 20px; height: 20px; line-height: 20px; text-align: center; border-radius: 50%; font-size: 11px; font-weight: 700; color: #fff; background: #c0c4cc; flex-shrink: 0; }
.rank-no.no1 { background: linear-gradient(135deg,#f6d365,#fda085); }
.rank-no.no2 { background: linear-gradient(135deg,#a1c4fd,#c2e9fb); color:#409EFF; }
.rank-no.no3 { background: linear-gradient(135deg,#fbc2eb,#a6c1ee); }
.rank-main { flex: 1; min-width: 0; }
.rank-top { display: flex; justify-content: space-between; margin-bottom: 5px; }
.rank-name { font-size: 12px; color: #606266; }
.rank-val { font-size: 12px; color: #909399; font-weight: 700; }
.rank-track { height: 8px; background: #f0f2f8; border-radius: 8px; overflow: hidden; }
.rank-fill { height: 100%; border-radius: 8px; transition: width .5s ease; }

/* 最近发布表格 */
.tbl-price { color: #f56c6c; font-weight: 700; }

/* 快捷管理 */
.quick-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.quick-btn {
  position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center;
  gap: 8px; padding: 18px 8px; border-radius: 12px; cursor: pointer;
  font-size: 13px; font-weight: 600; color: #606266; transition: transform .15s;
}
.quick-btn:hover { transform: translateY(-3px); }
.q-icon { font-size: 26px; }
.q1 { background: #ecf5ff; } .q2 { background: #f0f9eb; }
.q3 { background: #fdf6ec; } .q4 { background: #fef0f0; }
.q-badge { position: absolute; top: 8px; right: 10px; background: #f56c6c; color: #fff; font-size: 11px; padding: 1px 7px; border-radius: 10px; }

@media (max-width: 1100px) {
  .stat-row .el-col { margin-bottom: 16px; }
  .chart-row .el-col, .bottom-row .el-col { margin-bottom: 16px; }
}
</style>

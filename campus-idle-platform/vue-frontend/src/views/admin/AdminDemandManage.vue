<template>
  <div class="page">
    <NavBar />
    <div class="container">
      <el-card>
        <div class="head">
          <h2>求购信息管理</h2>
          <el-tag type="info">共 {{ allList.length }} 条求购</el-tag>
        </div>
        <el-table :data="allList" border stripe v-loading="loading">
          <el-table-column prop="id" label="ID" width="80"></el-table-column>
          <el-table-column prop="title" label="求购物品" min-width="200">
            <template slot-scope="scope">
              {{ scope.row.title || scope.row.goodsName || scope.row.content }}
            </template>
          </el-table-column>
          <el-table-column label="期望价格" width="120">
            <template slot-scope="scope">
              <span class="price">¥{{ scope.row.price || scope.row.expectPrice || scope.row.budget || '面议' }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="publisher" label="发布人" width="120"></el-table-column>
          <el-table-column prop="hopeQuality" label="成色要求" width="110"></el-table-column>
          <el-table-column label="来源" width="100">
            <template slot-scope="scope">
              <el-tag size="mini" :type="scope.row._source === 'buyneed' ? 'warning' : ''">
                {{ scope.row._source === 'buyneed' ? '求购广场' : '需求' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="240">
            <template slot-scope="scope">
              <el-button size="mini" type="primary" plain @click="openEdit(scope.row)">改价</el-button>
              <el-button size="mini" type="danger" @click="del(scope.row)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-card>

      <el-dialog title="修改求购价格" :visible.sync="editVisible" width="400px" :close-on-click-modal="false">
        <div v-if="editing">
          <p style="color:#909399;margin:0 0 12px">求购：{{ editing.title || editing.goodsName }}</p>
          <el-input v-model="newPrice" placeholder="输入期望价格（元）" type="number" min="0">
            <template slot="prepend">¥</template>
          </el-input>
        </div>
        <span slot="footer">
          <el-button @click="editVisible = false">取消</el-button>
          <el-button type="primary" @click="savePrice">确定</el-button>
        </span>
      </el-dialog>
    </div>
  </div>
</template>

<script>
import NavBar from '@/components/NavBar.vue'
export default {
  name: 'AdminDemandManage',
  components: { NavBar },
  data() {
    return {
      allList: [],
      loading: false,
      editVisible: false,
      editing: null,
      newPrice: ''
    }
  },
  mounted() { this.load() },
  methods: {
    load() {
      this.loading = true
      const p1 = this.$axios.get('/api/demand/list').then(res => {
        const list = Array.isArray(res.data) ? res.data : (res.data.data || [])
        return list.map(x => Object.assign({}, x, { _source: 'demand' }))
      }).catch(() => [])
      const p2 = this.$axios.get('/api/buyneed/list').then(res => {
        const list = Array.isArray(res.data) ? res.data : (res.data.data || [])
        return list.map(x => Object.assign({}, x, { _source: 'buyneed' }))
      }).catch(() => [])
      Promise.all([p1, p2]).then(([a, b]) => {
        this.allList = a.concat(b)
        this.loading = false
      })
    },
    openEdit(row) {
      this.editing = row
      const p = row.price || row.expectPrice || row.budget || ''
      this.newPrice = String(p).replace(/[^\d.]/g, '')
      this.editVisible = true
    },
    savePrice() {
      const price = String(this.newPrice || '').trim()
      if (!price || isNaN(Number(price)) || Number(price) < 0) {
        this.$message.warning('请输入有效价格')
        return
      }
      const isBuyNeed = this.editing._source === 'buyneed'
      const url = isBuyNeed ? '/api/buyneed/update' : '/api/demand/updatePrice'
      const payload = isBuyNeed
        ? Object.assign({}, this.editing, { budget: price })
        : { id: this.editing.id, price: price }
      const req = isBuyNeed
        ? this.$axios.post(url, payload)
        : this.$axios.post(url, null, { params: payload })
      req.then(res => {
        if (res.data && res.data.code === 200) {
          this.$message.success('修改成功')
          this.editVisible = false
          this.load()
        } else {
          this.$message.error((res.data && res.data.msg) || '修改失败')
        }
      }).catch(() => this.$message.error('修改失败'))
    },
    del(row) {
      this.$confirm('确定删除这条求购？', '提示', { type: 'warning' }).then(() => {
        const url = row._source === 'buyneed'
          ? '/api/buyneed/delete/' + row.id
          : '/api/demand/delete/' + row.id
        this.$axios.delete(url).then(res => {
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
.page { background: #f5f7fa; min-height: 100vh; }
.container { padding: 30px; max-width: 1400px; margin: 0 auto; }
.head { display: flex; align-items: center; justify-content: center; gap: 16px; margin-bottom: 20px; }
.head h2 { margin: 0; }
.price { color: #f56c6c; font-weight: bold; }
</style>

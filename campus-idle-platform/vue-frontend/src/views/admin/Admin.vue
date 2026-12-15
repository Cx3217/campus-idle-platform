<template>
  <div>
    <NavBar/>
    <div class="container">
      <el-card>
        <h3>闲置审核管理</h3>
        <el-table :data="allGoods">
          <el-table-column prop="title" label="名称"></el-table-column>
          <el-table-column prop="price" label="价格"></el-table-column>
          <el-table-column prop="status" label="状态"></el-table-column>
          <el-table-column label="审核">
            <template slot-scope="scope">
              <el-button type="success" size="mini" @click="pass(scope.row)">通过</el-button>
              <el-button type="danger" size="mini" @click="reject(scope.row)">驳回</el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-card>
    </div>
  </div>
</template>
<script>
import NavBar from '@/components/NavBar.vue'
export default {
  components:{NavBar},
  data(){
    return {
      allGoods:[]
    }
  },
  mounted(){
    this.loadAll()
  },
  methods:{
    loadAll(){
      this.$axios.get('/goods/admin/list').then(res=>{
        this.allGoods = res.data
      })
    },
    pass(row){
      this.$axios.put('/goods/pass/'+row.id).then(()=>{
        this.$message.success('已通过')
        this.loadAll()
      })
    },
    reject(row){
      this.$axios.put('/goods/reject/'+row.id).then(()=>{
        this.$message.success('已驳回')
        this.loadAll()
      })
    }
  }
}
</script>
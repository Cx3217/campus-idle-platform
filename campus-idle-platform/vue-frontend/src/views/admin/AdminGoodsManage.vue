<template>
  <div class="page">
    <NavBar />
    <div class="container">
      <el-card>
        <h2>全部商品管理</h2>
        <el-table :data="goodsList" border stripe>
          <el-table-column prop="id" label="ID" width="70"></el-table-column>
          <el-table-column prop="title" label="标题"></el-table-column>
          <el-table-column prop="price" label="价格" width="90"></el-table-column>
          <el-table-column label="审核状态" width="100">
            <template slot-scope="scope">
              <el-tag :type="auditTag(scope.row.auditStatus)" size="mini">{{ auditText(scope.row.auditStatus) }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="createTime" label="发布时间"></el-table-column>
          <el-table-column prop="reason" label="驳回/下架原因"></el-table-column>
          <el-table-column label="操作" width="220">
            <template slot-scope="scope">
              <el-button v-if="scope.row.auditStatus!==1" size="mini" type="success" @click="on(scope.row.id)">上架</el-button>
              <el-button v-if="scope.row.auditStatus===1" size="mini" type="warning" @click="off(scope.row)">下架</el-button>
              <el-button size="mini" type="danger" @click="del(scope.row.id)">删除</el-button>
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
      goodsList:[]
    }
  },
  mounted(){
    this.load()
  },
  methods:{
    load(){
      this.$axios.get('/api/admin/goods/list').then(res=>{
        if(res.data.code===200){
          this.goodsList = res.data.data
        }
      })
    },
    auditText(s){
      if(s===1) return '已上架'
      if(s===2) return '已驳回/下架'
      return '待审核'
    },
    auditTag(s){
      if(s===1) return 'success'
      if(s===2) return 'danger'
      return 'warning'
    },
    on(id){
      this.$axios.post('/api/admin/goods/on',{id}).then(res=>{
        if(res.data.code===200){
          this.$message.success("已上架")
          this.load()
        }
      })
    },
    off(row){
      this.$prompt('请输入下架原因','下架商品',{inputPlaceholder:'如：违禁品、违规宣传'}).then(({value})=>{
        this.$axios.post('/api/admin/goods/off',{id:row.id,reason:value||'管理员下架'}).then(res=>{
          if(res.data.code===200){
            this.$message.success("已下架")
            this.load()
          }
        })
      }).catch(()=>{})
    },
    del(id){
      this.$confirm('确定删除？此操作不可恢复','提示',{type:'warning'}).then(()=>{
        this.$axios.post('/api/admin/goods/del',{id}).then(res=>{
          if(res.data.code===200){
            this.$message.success("删除成功")
            this.load()
          }
        })
      }).catch(()=>{})
    }
  }
}
</script>
<style scoped>
.page{
  background:#f5f7fa;
  min-height:100vh;
}
.container{
  padding:30px;
}
h2{
  text-align:center;
  margin-bottom:20px;
}
</style>
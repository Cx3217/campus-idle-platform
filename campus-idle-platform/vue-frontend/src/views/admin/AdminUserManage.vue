<template>
  <div class="page">
    <NavBar />
    <div class="container">
      <el-card>
        <h2>用户管理</h2>
        <el-table :data="userList" border stripe>
          <el-table-column prop="id" label="ID"></el-table-column>
          <el-table-column prop="username" label="用户名"></el-table-column>
          <el-table-column prop="stuId" label="学号"></el-table-column>
          <el-table-column prop="department" label="院系"></el-table-column>
          <el-table-column prop="role" label="角色"></el-table-column>
          <el-table-column label="操作">
            <template slot-scope="scope">
              <el-button size="mini" type="danger" @click="ban(scope.row.id)">禁用</el-button>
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
      userList:[]
    }
  },
  mounted(){
    this.load()
  },
  methods:{
    load(){
      this.$axios.get('/api/admin/user/list').then(res=>{
        if(res.data.code===200){
          this.userList = res.data.data
        }
      })
    },
    ban(id){
      this.$confirm('确定禁用该用户？','提示').then(()=>{
        this.$axios.post('/api/admin/user/ban',{id}).then(res=>{
          if(res.data.code===200){
            this.$message.success("操作成功")
            this.load()
          }
        })
      })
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
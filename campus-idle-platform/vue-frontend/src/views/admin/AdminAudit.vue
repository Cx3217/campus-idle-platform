<template>
  <div class="page">
    <NavBar/>
    <div class="container">
      <el-card>
        <h2>物品审核管理</h2>
        <el-table :data="auditList" border stripe>
          <el-table-column prop="title" label="物品名称"/>
          <el-table-column prop="category" label="AI识别分类"/>
          <el-table-column prop="imgUrl" label="图片">
            <template slot-scope="scope">
              <img :src="scope.row.imgUrl" width="80" v-if="scope.row.imgUrl">
            </template>
          </el-table-column>
          <el-table-column prop="publishUser" label="发布学生"/>
          <el-table-column prop="createTime" label="提交时间"/>
          <el-table-column label="操作">
            <template slot-scope="scope">
              <el-button type="success" size="mini" @click="pass(scope.row.id)">通过上架</el-button>
              <el-button type="danger" size="mini" @click="openReject(scope.row)">驳回</el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-card>
      <!-- 驳回弹窗 -->
      <el-dialog title="填写驳回理由" :visible.sync="rejectDialog">
        <el-input v-model="rejectReason" type="textarea" placeholder="如：违禁品、图片和描述不符"></el-input>
        <div slot="footer">
          <el-button @click="rejectDialog=false">取消</el-button>
          <el-button type="danger" @click="doReject">确认驳回</el-button>
        </div>
      </el-dialog>
    </div>
  </div>
</template>
<script>
import NavBar from '@/components/NavBar.vue'
export default {
  components:{NavBar},
  data(){
    return{
      auditList:[],
      rejectDialog:false,
      currentId:null,
      rejectReason:''
    }
  },
  mounted(){
    this.loadData()
  },
  methods:{
    loadData(){
      this.$axios.get("/api/admin/audit/list").then(res=>{
        this.auditList = res.data.data
      })
    },
    pass(id){
      this.$axios.put("/api/admin/audit/pass",{id}).then(res=>{
        if(res.data.code===200){
          this.$message.success("审核通过，商品上架")
          this.loadData()
        }
      })
    },
    openReject(row){
      this.currentId = row.id
      this.rejectReason = ''
      this.rejectDialog = true
    },
    doReject(){
      if(!this.rejectReason) return this.$message.warning("请填写驳回理由")
      this.$axios.put("/api/admin/audit/reject",{id:this.currentId,reason:this.rejectReason}).then(res=>{
        if(res.data.code===200){
          this.$message.success("驳回成功，已通知用户")
          this.rejectDialog = false
          this.loadData()
        }
      })
    }
  }
}
</script>
<style scoped>
.page{background:#f5f7fa;min-height:100vh}
.container{padding:30px}
h2{text-align:center;margin-bottom:20px}
</style>
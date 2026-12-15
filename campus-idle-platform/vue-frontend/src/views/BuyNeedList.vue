<template>
  <div style="padding:20px">
    <el-button type="primary" @click="$router.push('/publishBuy')">发布求购</el-button>
    <el-row gutter="20" style="margin-top:20px">
      <el-col :span="8" v-for="item in needList" :key="item.id">
        <el-card shadow="hover">
          <div slot="header">{{item.title}}</div>
          <p>求购物品：{{item.goodsName}}</p>
          <p>预算：{{item.budget}}</p>
          <p>想要成色：{{item.hopeQuality}}</p>
          <p>期望地点：{{item.hopeAddress}}</p>
          <p>备注：{{item.remark}}</p>
          <p>联系：{{item.contact}}</p>
          <p>
            审核：
            <span v-if="item.auditStatus===0">待审核</span>
            <span v-if="item.auditStatus===1">审核通过</span>
            <span v-if="item.auditStatus===2">驳回</span>
            | 状态：
            <span v-if="item.status===0">有效</span>
            <span v-if="item.status===1">已找到</span>
            <span v-if="item.status===2">关闭</span>
          </p>
          <el-button size="mini" type="warning" @click="edit(item)">编辑</el-button>
          <el-button size="mini" type="danger" @click="del(item.id)">删除</el-button>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>
<script>
export default {
  data(){
    return {
      needList:[]
    }
  },
  mounted(){
    this.load()
  },
  methods:{
    load(){
      this.$axios.get("/api/buyneed/list").then(res=>{
        if(res.data.code === 200){
          this.needList = res.data.data
        }
      })
    },
    edit(row){
      this.$router.push({path:"/publishBuy",query:{data:JSON.stringify(row)}})
    },
    del(id){
      this.$confirm("确定删除这条求购？").then(()=>{
        this.$axios.delete(`/api/buyneed/delete/${id}`).then(()=>{
          this.$message.success("删除成功")
          this.load()
        })
      })
    }
  }
}
</script>
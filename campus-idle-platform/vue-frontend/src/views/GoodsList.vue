<template>
  <div style="padding:20px">
    <el-button type="primary" @click="$router.push('/publish')">发布闲置</el-button>
    <el-row gutter="20" style="margin-top:20px">
      <el-col :span="8" v-for="item in goodsList" :key="item.id">
        <el-card shadow="hover">
          <div slot="header">{{item.name}}</div>
          <p>价格：{{item.price}}</p>
          <p>成色：{{item.quality}}</p>
          <p>
            审核：
            <span v-if="item.auditStatus===0">待审核</span>
            <span v-if="item.auditStatus===1">审核通过</span>
            <span v-if="item.auditStatus===2">驳回</span>
          </p>
          <p>状态：
            <span v-if="item.status===0">上架</span>
            <span v-if="item.status===1">预约</span>
            <span v-if="item.status===2">已成交</span>
          </p>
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
      goodsList:[]
    }
  },
  mounted(){
    this.loadList()
  },
  methods:{
    loadList(){
      this.$axios.get('/api/goods/list').then(res=>{
        if(res.data.code===200){
          this.goodsList = res.data.data
        }
      })
    },
    del(id){
      this.$confirm('确定删除？').then(()=>{
        this.$axios.delete(`/api/goods/delete/${id}`).then(()=>{
          this.$message.success("删除成功")
          this.loadList()
        })
      })
    }
  }
}
</script>
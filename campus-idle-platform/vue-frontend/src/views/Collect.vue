<template>
  <div class="page">
    <NavBar />
    <div class="container">
      <el-card>
        <h2>我的收藏</h2>
        <el-row :gutter="20">
          <el-col :span="6" v-for="item in collectList" :key="item.id">
            <GoodsCard :goods="item" />
            <el-button type="danger" size="mini" style="width:100%;margin-top:8px" @click="cancelCollect(item.id)">取消收藏</el-button>
          </el-col>
        </el-row>
        <el-empty v-if="collectList.length === 0" description="还没有收藏任何闲置"></el-empty>
      </el-card>
    </div>
  </div>
</template>
<script>
import NavBar from '@/components/NavBar.vue'
import GoodsCard from '@/components/GoodsCard.vue'
export default {
  components:{NavBar,GoodsCard},
  data(){
    return {
      collectList:[]
    }
  },
  mounted(){
    this.loadCollect()
  },
  methods:{
    loadCollect(){
      this.$axios.get('/api/collect/list').then(res=>{
        if(res.data.code === 200){
          this.collectList = res.data.data
        }
      })
    },
    cancelCollect(id){
      this.$axios.post('/api/collect/cancel',{goodsId:id}).then(res=>{
        if(res.data.code === 200){
          this.$message.success("已取消收藏")
          this.loadCollect()
        }
      })
    }
  }
}
</script>
<style scoped>
.page{
  background: #f5f7fa;
  min-height: 100vh;
}
.container{
  padding: 30px;
}
h2{
  text-align:center;
  margin-bottom:20px;
}
</style>
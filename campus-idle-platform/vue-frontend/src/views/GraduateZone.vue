<template>
  <div class="page">
    <NavBar />
    <div class="container">
      <el-card>
        <h2>毕业季闲置专区</h2>
        <el-row :gutter="20">
          <el-col :span="6" v-for="item in list" :key="item.id">
            <GoodsCard :goods="item"/>
          </el-col>
        </el-row>
        <el-empty v-if="list.length===0" description="暂无毕业闲置"></el-empty>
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
      list:[]
    }
  },
  mounted(){
    this.loadData()
  },
  methods:{
    loadData(){
      this.$axios.get('/api/goods/graduate').then(res=>{
        if(res.data.code===200){
          this.list = res.data.data
        }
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
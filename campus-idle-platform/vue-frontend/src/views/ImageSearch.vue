<template>
  <div class="page">
    <NavBar/>
    <div class="container">
      <el-card>
        <h2>📷 以图搜闲置物品</h2>
        <el-upload
          action=""
          :auto-upload="false"
          :file-list="fileList"
          list-type="picture"
          :on-change="handleChange"
        >
          <el-button>选择图片</el-button>
        </el-upload>
        <el-button type="primary" @click="searchByImage" :loading="searchLoading">开始识图搜索</el-button>
        <div class="result-grid" v-if="resultList.length>0">
          <div class="goods-card" v-for="g in resultList" :key="g.id" @click="$router.push('/goodsDetail/' + g.id)">
            <img v-if="g.imgUrl" :src="g.imgUrl">
            <h4>{{g.title}}</h4>
            <p class="price">¥{{g.price}}</p>
          </div>
        </div>
        <el-empty v-else-if="searched" description="没有找到相似闲置"></el-empty>
      </el-card>
    </div>
  </div>
</template>
<script>
import NavBar from '@/components/NavBar.vue'
export default {
  components:{NavBar},
  data(){
    return{
      fileList:[],
      searchLoading:false,
      searched:false,
      resultList:[]
    }
  },
  methods:{
    handleChange(file){
      this.fileList = [file]
    },
    searchByImage(){
      if(this.fileList.length===0){
        this.$message.warning("请上传图片！")
        return
      }
      this.searchLoading = true
      const formData = new FormData()
      formData.append("img",this.fileList[0].raw)
      this.$axios.post("/api/ai/image-search",formData,{headers:{'Content-Type':'multipart/form-data'}}).then(res=>{
        this.searched = true
        if(res.data.code===200){
          this.resultList = res.data.data
        }
      }).catch(()=>{
        this.$message.error("以图搜图服务异常")
      }).finally(()=>{
        this.searchLoading = false
      })
    }
  }
}
</script>
<style scoped>
.page{background:#f5f7fa;min-height:100vh}
.container{padding:30px}
.result-grid{display:grid;grid-template-columns: repeat(auto-fill, 200px);gap:16px;margin-top:20px}
.goods-card{border:1px solid #eee;border-radius:8px;padding:10px;cursor:pointer}
.goods-card img{width:100%;height:140px;object-fit:cover}
.price{color:#f56c6c;font-weight:bold}
</style>
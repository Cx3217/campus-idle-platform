<template>
  <div class="page">
    <NavBar />
    <div class="container">
      <el-card>
        <h2>敏感词管理</h2>
        <el-row style="margin-bottom:15px">
          <el-input v-model="newWord" placeholder="输入敏感词" style="width:250px;margin-right:10px"></el-input>
          <el-button type="primary" @click="addWord">新增</el-button>
        </el-row>
        <el-table :data="wordList" border stripe>
          <el-table-column prop="id" label="ID"></el-table-column>
          <el-table-column prop="word" label="敏感词"></el-table-column>
          <el-table-column label="操作">
            <template slot-scope="scope">
              <el-button size="mini" type="danger" @click="delWord(scope.row.id)">删除</el-button>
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
      wordList:[],
      newWord:''
    }
  },
  mounted(){
    this.load()
  },
  methods:{
    load(){
      this.$axios.get('/api/admin/word/list').then(res=>{
        if(res.data.code===200){
          this.wordList = res.data.data
        }
      })
    },
    addWord(){
      if(!this.newWord){
        this.$message.warning("请输入敏感词")
        return
      }
      this.$axios.post('/api/admin/word/add',{word:this.newWord}).then(res=>{
        if(res.data.code===200){
          this.$message.success("添加成功")
          this.newWord=''
          this.load()
        }
      })
    },
    delWord(id){
      this.$confirm('删除该敏感词？','提示').then(()=>{
        this.$axios.post('/api/admin/word/del',{id}).then(res=>{
          if(res.data.code===200){
            this.$message.success("已删除")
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
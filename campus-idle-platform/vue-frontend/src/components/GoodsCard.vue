<template>
  <el-card shadow="hover" @click.native="goDetail" style="cursor:pointer;margin-bottom:20px">
    <img :src="goods.imgUrl||'https://via.placeholder.com/200'" style="width:100%;height:180px;object-fit:cover"/>
    <div style="margin-top:10px">
      <h4>{{goods.title}}</h4>
      <p style="color:red;font-size:18px">¥{{goods.price}}</p>
      <p style="color:#666;font-size:12px">{{goods.category}}</p>
    </div>
  </el-card>
</template>
<script>
export default {
  // 父组件统一传 :goods="item"，prop 名必须与之一致，否则卡片数据为 undefined 渲染不出来
  props: ['goods'],
  methods: {
    goDetail() {
      this.$router.push('/goodsDetail/' + this.goods.id)
    }
  }
}
</script>

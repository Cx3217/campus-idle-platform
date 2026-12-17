<template>
  <div class="navbar">
    <div class="navbar-left">
      <!-- 二级页面显示"返回上一页"，顶层页面不显示，避免返回到登录页 -->
      <span v-if="showBack" class="back-btn" @click="goBack" title="返回上一页">
        <i class="el-icon-back"></i> 返回
      </span>
      <div class="logo">校园闲置平台</div>
    </div>
    <div class="nav-right">
      <template v-if="isAdmin">
        <router-link to="/admin/index" class="nav-item" active-class="active">后台首页</router-link>
        <router-link to="/admin/audit" class="nav-item" active-class="active">物品审核</router-link>
        <router-link to="/admin/goodsManage" class="nav-item" active-class="active">商品管理</router-link>
        <router-link to="/admin/demandManage" class="nav-item" active-class="active">求购管理</router-link>
        <router-link to="/admin/userManage" class="nav-item" active-class="active">用户管理</router-link>
        <router-link to="/admin/illegalWord" class="nav-item" active-class="active">违禁词库</router-link>
      </template>
      <template v-else>
        <router-link to="/home" class="nav-item" active-class="active">首页</router-link>
        <router-link to="/demand" class="nav-item" active-class="active">求购信息</router-link>
        <router-link to="/publish" class="nav-item" active-class="active">发布闲置</router-link>
        <router-link to="/my" class="nav-item" active-class="active">个人中心</router-link>
      </template>
      <span v-if="nickname" class="user-info">
        👤 {{ nickname }}
        <router-link to="/login" class="switch-user">切换账号</router-link>
        <span class="logout" @click="logout">退出登录</span>
      </span>
      <router-link v-else to="/login" class="nav-item" active-class="active">登录</router-link>
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      nickname: localStorage.getItem('nickname') || '',
      isAdmin: Number(localStorage.getItem('role') || 1) === 2
    }
  },
  computed: {
    // 顶层主页面不需要返回按钮；其余二级页面统一显示
    showBack() {
      const topLevel = ['/home', '/my', '/publish', '/demand',
        '/admin/index', '/login', '/register']
      return !topLevel.includes(this.$route.path)
    }
  },
  methods: {
    goBack() {
      // 优先返回浏览器历史上一页；没有历史记录时回退到首页，避免停留在空白/出错
      if (window.history.length > 1) {
        this.$router.back()
      } else {
        this.$router.push(this.isAdmin ? '/admin/index' : '/home')
      }
    },
    logout() {
      localStorage.clear()
      this.$message.success('已退出登录')
      this.$router.push('/login')
    }
  }
}
</script>

<style scoped>
.navbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #409eff;
  padding: 0 30px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.12);
  height: 50px;
}
.navbar-left {
  display: flex;
  align-items: center;
  gap: 16px;
}
.logo {
  color: #ffffff;
  font-size: 18px;
  font-weight: bold;
}
.back-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: #fff;
  font-size: 14px;
  cursor: pointer;
  padding: 4px 10px;
  border-radius: 6px;
  transition: background .2s;
  user-select: none;
}
.back-btn:hover {
  background: #337ecc;
}
.nav-right {
  display: flex;
  align-items: center;
}
.nav-item {
  color: #fff;
  text-decoration: none;
  padding: 0 18px;
  line-height: 50px;
  font-size: 14px;
  transition: 0.2s;
}
.nav-item:hover,
.nav-item.active {
  background: #337ecc;
}
.user-info {
  color: #fff;
  font-size: 14px;
  margin-left: 16px;
}
.switch-user {
  cursor: pointer;
  margin-left: 8px;
  color: #fff;
  text-decoration: underline;
}
.logout {
  cursor: pointer;
  margin-left: 8px;
  text-decoration: underline;
}
</style>
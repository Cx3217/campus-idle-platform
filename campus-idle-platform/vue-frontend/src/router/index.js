import Vue from 'vue'
import VueRouter from 'vue-router'
import Login from '../views/Login.vue'
import Home from '../views/Home.vue'
import Register from '../views/Register.vue'
import My from '../views/My.vue'
import MyGoods from '../views/MyGoods.vue'
import Publish from '../views/Publish.vue'
import Demand from '../views/Demand.vue'
import Collect from '../views/Collect.vue'
import Order from '../views/Order.vue'
import GoodsDetail from '../views/GoodsDetail.vue'
import Message from '../views/Message.vue'
import BookZone from '../views/BookZone.vue'
import RentZone from '../views/RentZone.vue'
import GraduateZone from '../views/GraduateZone.vue'
import ExchangeZone from '../views/ExchangeZone.vue'
// 后台
import AdminIndex from '../views/admin/AdminIndex.vue'
import AdminAudit from '../views/admin/AdminAudit.vue'
import AdminGoodsManage from '../views/admin/AdminGoodsManage.vue'
import AdminDemandManage from '../views/admin/AdminDemandManage.vue'
import AdminIllegalWord from '../views/admin/AdminIllegalWord.vue'
import AdminUserManage from '../views/admin/AdminUserManage.vue'

Vue.use(VueRouter)

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: Login
  },
  {
    path: '/register',
    name: 'Register',
    component: Register
  },
  {
    path: '/home',
    name: 'Home',
    component: Home
  },
  {
    path: '/my',
    name: 'My',
    component: My
  },
  {
    path: '/myGoods',
    name: 'MyGoods',
    component: MyGoods
  },
  {
    path: '/publish',
    name: 'Publish',
    component: Publish
  },
  {
    path: '/demand',
    name: 'Demand',
    component: Demand
  },
  {
    path: '/collect',
    name: 'Collect',
    component: Collect
  },
  {
    path: '/order',
    name: 'Order',
    component: Order
  },
  {
    path: '/goodsDetail/:id',
    name: 'GoodsDetail',
    component: GoodsDetail
  },
  {
    path: '/message',
    name: 'Message',
    component: Message
  },
  {
    path: '/bookZone',
    name: 'BookZone',
    component: BookZone
  },
  {
    path: '/rentZone',
    name: 'RentZone',
    component: RentZone
  },
  {
    path: '/graduateZone',
    name: 'GraduateZone',
    component: GraduateZone
  },
  {
    path: '/exchangeZone',
    name: 'ExchangeZone',
    component: ExchangeZone
  },
  // 后台页面：改为平铺路由（原来用 children 嵌套但父组件 Admin.vue 没有 router-view，
  // 导致点导航时子页面渲染不出来，按钮看起来"没用"）
  { path: '/admin', redirect: '/admin/index' },
  {
    path: '/admin/index',
    name: 'AdminIndex',
    component: AdminIndex
  },
  {
    path: '/admin/audit',
    name: 'AdminAudit',
    component: AdminAudit
  },
  {
    path: '/admin/goodsManage',
    name: 'AdminGoodsManage',
    component: AdminGoodsManage
  },
  {
    path: '/admin/demandManage',
    name: 'AdminDemandManage',
    component: AdminDemandManage
  },
  {
    path: '/admin/illegalWord',
    name: 'AdminIllegalWord',
    component: AdminIllegalWord
  },
  {
    path: '/admin/userManage',
    name: 'AdminUserManage',
    component: AdminUserManage
  },
  {
    path: '/',
    redirect: '/login'
  }
]

const router = new VueRouter({
  mode: 'history',
  base: process.env.BASE_URL,
  routes
})

router.beforeEach((to, from, next) => {
  const isLogin = localStorage.getItem("isLogin") === "true"
  const role = Number(localStorage.getItem("role") || 1)
  // 登录页 / 注册页始终放行：允许重新登录、切换账号
  // （之前已登录会被重定向到首页，导致登录页进不去、登录按钮点了没反应）
  if (to.path === '/login' || to.path === '/register') {
    next()
    return
  }
  // 其他页面必须先登录
  if (!isLogin) {
    next('/login')
    return
  }
  // 后台页面仅管理员（role=2）可访问
  if (to.path.startsWith('/admin') && role !== 2) {
    next('/home')
    return
  }
  next()
})

export default router
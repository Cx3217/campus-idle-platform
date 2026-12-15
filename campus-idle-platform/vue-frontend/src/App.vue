<template>
  <div id="app">
    <router-view />
    <AiAssistant />
  </div>
</template>

<script>
import AiAssistant from './components/AiAssistant.vue'
export default {
  name: "App",
  components: { AiAssistant }
}
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}
body {
  font-family: "Microsoft YaHei", sans-serif;
  /* 校园闲置主题背景图：固定在视口，滚动时保持不动 */
  background-image: url('/campus-bg.png');
  background-size: cover;
  background-position: center;
  background-attachment: fixed;
  background-repeat: no-repeat;
}
/* 各页面根容器改为半透明白色，让底层背景图隐约透出；
   页面内的白色卡片保持不透明，保证内容清晰可读 */
.home-page,
.detail-page,
.demand-page,
.my-page,
.publish-page,
.page {
  background-color: rgba(255, 255, 255, 0.8) !important;
}

/* 登录/注册页也透出底层背景图：
   左侧品牌区用半透明蓝紫渐变叠加（白字仍清晰），右侧表单区半透明白，
   表单卡片本身保持纯白不透明，保证输入内容可读 */
.auth-page {
  background: transparent !important;
}
.auth-page .brand-side {
  background: linear-gradient(135deg,
    rgba(64, 158, 255, .88) 0%,
    rgba(107, 92, 255, .86) 55%,
    rgba(139, 92, 246, .88) 100%) !important;
}
.auth-page .form-side {
  background: rgba(248, 250, 255, .72) !important;
}
</style>
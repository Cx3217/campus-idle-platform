<template>
  <div class="auth-page">
    <!-- 左侧品牌展示区 -->
    <div class="brand-side">
      <div class="brand-decor decor-1">📚</div>
      <div class="brand-decor decor-2">🎧</div>
      <div class="brand-decor decor-3">🚲</div>
      <div class="brand-decor decor-4">🧸</div>
      <div class="brand-decor decor-5">💡</div>

      <div class="brand-content">
        <div class="brand-logo">🛍️</div>
        <h1 class="brand-title">校园闲置</h1>
        <p class="brand-slogan">好物不闲置 · 循环校园生活</p>
        <div class="brand-features">
          <div class="feature"><span class="feature-icon">💰</span><span>低价淘好物</span></div>
          <div class="feature"><span class="feature-icon">🌱</span><span>环保又省心</span></div>
          <div class="feature"><span class="feature-icon">🤝</span><span>同学更放心</span></div>
        </div>
      </div>
      <div class="brand-footer">让每一件好物，遇见下一个主人</div>
    </div>

    <!-- 右侧表单区 -->
    <div class="form-side">
      <div class="form-card">
        <div class="mobile-logo">🛍️ 校园闲置</div>
        <h2 class="form-title">欢迎回来 👋</h2>
        <p class="form-subtitle">登录账号，继续淘好物</p>

        <el-form ref="loginFormRef" :model="loginForm" :rules="rules" @keyup.enter.native="submitLogin">
          <el-form-item prop="username">
            <el-input
              v-model="loginForm.username"
              prefix-icon="el-icon-user"
              placeholder="请输入用户名"
              size="medium"
              clearable>
            </el-input>
          </el-form-item>
          <el-form-item prop="password">
            <el-input
              v-model="loginForm.password"
              prefix-icon="el-icon-lock"
              placeholder="请输入密码"
              show-password
              size="medium">
            </el-input>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" class="submit-btn" :loading="loading" @click="submitLogin">
              登 录
            </el-button>
          </el-form-item>
        </el-form>

        <div class="divider"><span>还没有账号？</span></div>
        <el-button class="register-btn" @click="$router.push('/register')">立即注册</el-button>
        <p class="form-hint">管理员账号请使用管理员身份入口登录</p>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: "Login",
  data() {
    return {
      loading: false,
      loginForm: {
        username: "",
        password: ""
      },
      rules: {
        username: [{ required: true, message: "请输入用户名", trigger: "blur" }],
        password: [{ required: true, message: "请输入密码", trigger: "blur" }]
      }
    };
  },
  methods: {
    submitLogin() {
      this.$refs.loginFormRef.validate(valid => {
        if (!valid) return;
        this.loading = true;
        this.$axios.post("/api/user/login", {
          username: this.loginForm.username,
          password: this.loginForm.password
        }).then(res => {
          if (res.data.code === 200) {
            const user = res.data.data;
            // 封禁用户禁止登录
            if (user.status === 0) {
              this.$message.error("该账号已被封禁，请联系管理员");
              return;
            }
            this.$message.success("登录成功");
            // 保存登录标识、用户信息和角色
            localStorage.setItem("isLogin", "true");
            localStorage.setItem("user", JSON.stringify(user));
            localStorage.setItem("role", String(user.role));
            localStorage.setItem("nickname", user.nickname || user.username);
            // 管理员进后台，普通用户进首页
            if (user.role === 2) {
              this.$router.push("/admin/index");
            } else {
              this.$router.push("/home");
            }
          } else {
            this.$message.error(res.data.msg);
          }
        }).catch(() => {
          this.$message.error("连接后端失败，请先启动后端服务");
        }).finally(() => {
          this.loading = false;
        });
      });
    }
  }
};
</script>

<style scoped>
.auth-page {
  min-height: 100vh;
  display: flex;
  background: #fff;
  font-family: "Helvetica Neue", Helvetica, "PingFang SC", "Microsoft YaHei", sans-serif;
}

/* ---------- 左侧品牌区 ---------- */
.brand-side {
  position: relative;
  flex: 1 1 55%;
  min-height: 100vh;
  overflow: hidden;
  background: linear-gradient(135deg, #409eff 0%, #6b5cff 55%, #8b5cf6 100%);
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  color: #fff;
}
.brand-side::before,
.brand-side::after {
  content: "";
  position: absolute;
  border-radius: 50%;
  background: rgba(255, 255, 255, .08);
}
.brand-side::before {
  width: 420px;
  height: 420px;
  top: -140px;
  left: -120px;
}
.brand-side::after {
  width: 320px;
  height: 320px;
  bottom: -100px;
  right: -80px;
}
.brand-content {
  position: relative;
  z-index: 2;
  text-align: center;
  padding: 20px;
}
.brand-logo {
  width: 96px;
  height: 96px;
  margin: 0 auto 22px;
  border-radius: 28px;
  background: rgba(255, 255, 255, .18);
  border: 2px solid rgba(255, 255, 255, .45);
  box-shadow: 0 10px 30px rgba(0, 0, 0, .15);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 50px;
  backdrop-filter: blur(6px);
}
.brand-title {
  margin: 0 0 10px;
  font-size: 42px;
  letter-spacing: 4px;
  font-weight: 700;
  text-shadow: 0 3px 12px rgba(0, 0, 0, .12);
}
.brand-slogan {
  margin: 0;
  font-size: 17px;
  letter-spacing: 2px;
  opacity: .92;
}
.brand-features {
  margin-top: 46px;
  display: flex;
  gap: 18px;
  justify-content: center;
  flex-wrap: wrap;
}
.feature {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 18px;
  border-radius: 30px;
  background: rgba(255, 255, 255, .15);
  border: 1px solid rgba(255, 255, 255, .25);
  font-size: 14px;
  backdrop-filter: blur(4px);
}
.feature-icon {
  font-size: 18px;
}
.brand-footer {
  position: absolute;
  bottom: 30px;
  z-index: 2;
  font-size: 13px;
  opacity: .75;
  letter-spacing: 1px;
}
/* 漂浮装饰图标 */
.brand-decor {
  position: absolute;
  z-index: 1;
  font-size: 34px;
  opacity: .28;
  animation: float 5s ease-in-out infinite;
}
.decor-1 { top: 14%; left: 14%; animation-delay: 0s; }
.decor-2 { top: 22%; right: 16%; animation-delay: .8s; font-size: 40px; }
.decor-3 { bottom: 26%; left: 18%; animation-delay: 1.6s; font-size: 44px; }
.decor-4 { bottom: 18%; right: 20%; animation-delay: 2.2s; }
.decor-5 { top: 46%; right: 12%; animation-delay: 3s; font-size: 28px; }
@keyframes float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-16px); }
}

/* ---------- 右侧表单区 ---------- */
.form-side {
  flex: 1 1 45%;
  min-width: 380px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px 30px;
  background: #f8faff;
}
.form-card {
  width: 100%;
  max-width: 380px;
  padding: 42px 38px;
  background: #fff;
  border-radius: 20px;
  box-shadow: 0 12px 40px rgba(64, 120, 240, .10);
}
.mobile-logo { display: none; }
.form-title {
  margin: 0 0 6px;
  font-size: 26px;
  color: #1f2d3d;
  font-weight: 700;
}
.form-subtitle {
  margin: 0 0 30px;
  font-size: 14px;
  color: #909399;
}
.submit-btn {
  width: 100%;
  height: 44px;
  font-size: 16px;
  letter-spacing: 4px;
  border: none;
  background: linear-gradient(135deg, #409eff, #7b5cff);
  box-shadow: 0 6px 16px rgba(64, 120, 240, .28);
}
.submit-btn:hover {
  background: linear-gradient(135deg, #5292ff, #8a6dff);
}
.divider {
  position: relative;
  text-align: center;
  margin: 26px 0 18px;
  color: #c0c4cc;
  font-size: 13px;
}
.divider::before {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  top: 50%;
  border-top: 1px solid #ebeef5;
}
.divider span {
  position: relative;
  background: #fff;
  padding: 0 14px;
}
.register-btn {
  width: 100%;
  height: 42px;
  color: #5b5cff;
  border-color: #d6d9ff;
  background: #f5f5ff;
  font-size: 15px;
}
.register-btn:hover {
  color: #fff;
  background: linear-gradient(135deg, #409eff, #7b5cff);
  border-color: transparent;
}
.form-hint {
  margin: 20px 0 0;
  text-align: center;
  font-size: 12px;
  color: #c0c4cc;
}

/* ---------- 响应式 ---------- */
@media (max-width: 900px) {
  .brand-side { display: none; }
  .form-side { width: 100%; min-width: 0; background: linear-gradient(135deg, #f0f5ff, #f5f0ff); }
  .mobile-logo {
    display: block;
    text-align: center;
    font-size: 22px;
    font-weight: 700;
    color: #5b5cff;
    margin-bottom: 24px;
  }
}
</style>

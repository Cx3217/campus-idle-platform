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
        <h2 class="form-title">创建账号 ✨</h2>
        <p class="form-subtitle">加入校园闲置，开启淘物之旅</p>

        <el-form ref="registerFormRef" :model="form" :rules="rules" label-position="top" @keyup.enter.native="register">
          <!-- 头像选择 -->
          <el-form-item label="选择头像">
            <div class="avatar-picker">
              <div
                v-for="(a, i) in presets"
                :key="i"
                class="avatar-option"
                :class="{ active: form.avatar === a.value }"
                :style="{ background: a.bg }"
                @click="form.avatar = a.value">
                {{ a.emoji }}
              </div>
              <!-- 自定义上传入口 -->
              <div class="avatar-upload-wrap">
                <div
                  class="avatar-option avatar-upload"
                  :class="{ active: isCustomAvatar }"
                  @click="$refs.avatarInput.click()">
                  <img v-if="customAvatar" :src="customAvatar" class="avatar-upload-img" alt="自定义头像" />
                  <i v-else class="el-icon-plus"></i>
                </div>
                <span class="upload-label">自定义</span>
                <input ref="avatarInput" type="file" accept="image/*" @change="handleAvatarFile" hidden />
              </div>
            </div>
            <div class="avatar-hint" v-if="avatarUploading">
              <i class="el-icon-loading"></i> 图片上传中...
            </div>
            <div class="avatar-hint" v-else-if="isCustomAvatar">
              <i class="el-icon-circle-check"></i> 已使用自定义头像
            </div>
          </el-form-item>

          <el-row :gutter="12">
            <el-col :span="12">
              <el-form-item label="用户名" prop="username">
                <el-input v-model="form.username" prefix-icon="el-icon-user" placeholder="登录账号" clearable></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="昵称" prop="nickname">
                <el-input v-model="form.nickname" prefix-icon="el-icon-edit-outline" placeholder="别人看到的名字" clearable></el-input>
              </el-form-item>
            </el-col>
          </el-row>

          <el-row :gutter="12">
            <el-col :span="12">
              <el-form-item label="密码" prop="password">
                <el-input v-model="form.password" prefix-icon="el-icon-lock" placeholder="至少6位" show-password></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="确认密码" prop="confirmPwd">
                <el-input v-model="form.confirmPwd" prefix-icon="el-icon-lock" placeholder="再输一次密码" show-password></el-input>
              </el-form-item>
            </el-col>
          </el-row>

          <el-row :gutter="12">
            <el-col :span="12">
              <el-form-item label="学院" prop="department">
                <el-select v-model="form.department" placeholder="请选择学院" style="width:100%">
                  <el-option v-for="d in departments" :key="d" :label="d" :value="d"></el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="年级" prop="grade">
                <el-select v-model="form.grade" placeholder="请选择年级" style="width:100%">
                  <el-option v-for="g in grades" :key="g" :label="g" :value="g"></el-option>
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>

          <el-form-item label="个性签名">
            <el-input
              v-model="form.intro"
              type="textarea"
              :rows="2"
              maxlength="50"
              show-word-limit
              placeholder="简单介绍一下自己吧（选填）">
            </el-input>
          </el-form-item>

          <el-form-item>
            <el-button type="primary" class="submit-btn" :loading="loading" @click="register">
              注 册
            </el-button>
          </el-form-item>
        </el-form>

        <div class="divider"><span>已经有账号了？</span></div>
        <el-button class="login-btn" @click="$router.push('/login')">返回登录</el-button>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: "Register",
  data() {
    const checkConfirm = (rule, value, callback) => {
      if (!value) {
        callback(new Error('请再次输入密码'));
      } else if (value !== this.form.password) {
        callback(new Error('两次输入的密码不一致'));
      } else {
        callback();
      }
    };
    return {
      loading: false,
      customAvatar: '',      // 自定义上传成功后的图片 URL
      avatarUploading: false,
      presets: [
        { value: 'preset:linear-gradient(135deg,#409eff,#7b5cff)|🌟', bg: 'linear-gradient(135deg,#409eff,#7b5cff)', emoji: '🌟' },
        { value: 'preset:linear-gradient(135deg,#ff9a9e,#fad0c4)|😊', bg: 'linear-gradient(135deg,#ff9a9e,#fad0c4)', emoji: '😊' },
        { value: 'preset:linear-gradient(135deg,#a18cd1,#fbc2eb)|🦊', bg: 'linear-gradient(135deg,#a18cd1,#fbc2eb)', emoji: '🦊' },
        { value: 'preset:linear-gradient(135deg,#84fab0,#8fd3f4)|🐼', bg: 'linear-gradient(135deg,#84fab0,#8fd3f4)', emoji: '🐼' },
        { value: 'preset:linear-gradient(135deg,#fccb90,#d57eeb)|🐱', bg: 'linear-gradient(135deg,#fccb90,#d57eeb)', emoji: '🐱' },
        { value: 'preset:linear-gradient(135deg,#f6d365,#fda085)|🐶', bg: 'linear-gradient(135deg,#f6d365,#fda085)', emoji: '🐶' },
        { value: 'preset:linear-gradient(135deg,#30cfd0,#330867)|🚀', bg: 'linear-gradient(135deg,#30cfd0,#330867)', emoji: '🚀' },
        { value: 'preset:linear-gradient(135deg,#667eea,#764ba2)|📚', bg: 'linear-gradient(135deg,#667eea,#764ba2)', emoji: '📚' }
      ],
      departments: [
        '计算机学院', '软件学院', '电子信息学院', '机械工程学院', '经济管理学院',
        '文法学院', '外国语学院', '理学院', '材料学院', '艺术与设计学院', '其他'
      ],
      grades: ['2021级', '2022级', '2023级', '2024级', '2025级', '2026级', '研究生', '其他'],
      form: {
        username: '',
        password: '',
        confirmPwd: '',
        nickname: '',
        department: '',
        grade: '',
        intro: '',
        avatar: 'preset:linear-gradient(135deg,#409eff,#7b5cff)|🌟'
      },
      rules: {
        username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
        nickname: [{ required: true, message: '请输入昵称', trigger: 'blur' }],
        password: [
          { required: true, message: '请输入密码', trigger: 'blur' },
          { min: 6, message: '密码至少6位', trigger: 'blur' }
        ],
        confirmPwd: [{ validator: checkConfirm, trigger: 'blur' }]
      }
    };
  },
  computed: {
    // 当前是否选中了自定义上传的头像
    isCustomAvatar() {
      return !!this.customAvatar && this.form.avatar === this.customAvatar;
    }
  },
  watch: {
    // 修改密码后重新校验确认框
    'form.password'() {
      if (this.form.confirmPwd && this.$refs.registerFormRef) {
        this.$refs.registerFormRef.validateField('confirmPwd');
      }
    }
  },
  methods: {
    // 自定义头像上传
    handleAvatarFile(e) {
      const file = e.target.files[0];
      if (!file) return;
      if (!file.type.startsWith('image/')) {
        this.$message.warning('请选择图片文件');
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        this.$message.warning('图片不能超过 5MB');
        return;
      }
      this.avatarUploading = true;
      const formData = new FormData();
      formData.append('file', file);
      this.$axios.post('/api/upload', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
        .then(res => {
          const url = res.data && res.data.data;
          if (url) {
            this.customAvatar = url;
            this.form.avatar = url;   // 上传成功后自动选中自定义头像
            this.$message.success('头像上传成功');
          } else {
            this.$message.warning('上传未返回地址，请选预设头像');
          }
        })
        .catch(() => { this.$message.warning('上传失败，可选用预设头像'); })
        .finally(() => {
          this.avatarUploading = false;
          e.target.value = ''; // 允许重复选同一张图
        });
    },
    register() {
      this.$refs.registerFormRef.validate(valid => {
        if (!valid) return;
        this.loading = true;
        // 只提交后端认识的字段；确认密码不传；补默认 role/status 避免 null
        const payload = {
          username: this.form.username,
          password: this.form.password,
          nickname: this.form.nickname,
          department: this.form.department,
          grade: this.form.grade,
          intro: this.form.intro,
          avatar: this.form.avatar,
          role: 1,
          status: 1
        };
        this.$axios.post('/api/user/register', payload).then(res => {
          if (res.data.code === 200) {
            this.$message.success('注册成功，请登录');
            this.$router.push('/login');
          } else {
            this.$message.error(res.data.msg || '注册失败');
          }
        }).catch(() => {
          this.$message.error('连接后端失败，请先启动后端服务');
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

/* ---------- 左侧品牌区（与登录页一致） ---------- */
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
.brand-side::before { width: 420px; height: 420px; top: -140px; left: -120px; }
.brand-side::after { width: 320px; height: 320px; bottom: -100px; right: -80px; }
.brand-content { position: relative; z-index: 2; text-align: center; padding: 20px; }
.brand-logo {
  width: 96px; height: 96px; margin: 0 auto 22px;
  border-radius: 28px;
  background: rgba(255, 255, 255, .18);
  border: 2px solid rgba(255, 255, 255, .45);
  box-shadow: 0 10px 30px rgba(0, 0, 0, .15);
  display: flex; align-items: center; justify-content: center;
  font-size: 50px; backdrop-filter: blur(6px);
}
.brand-title {
  margin: 0 0 10px; font-size: 42px; letter-spacing: 4px;
  font-weight: 700; text-shadow: 0 3px 12px rgba(0, 0, 0, .12);
}
.brand-slogan { margin: 0; font-size: 17px; letter-spacing: 2px; opacity: .92; }
.brand-features { margin-top: 46px; display: flex; gap: 18px; justify-content: center; flex-wrap: wrap; }
.feature {
  display: flex; align-items: center; gap: 8px;
  padding: 12px 18px; border-radius: 30px;
  background: rgba(255, 255, 255, .15);
  border: 1px solid rgba(255, 255, 255, .25);
  font-size: 14px; backdrop-filter: blur(4px);
}
.feature-icon { font-size: 18px; }
.brand-footer { position: absolute; bottom: 30px; z-index: 2; font-size: 13px; opacity: .75; letter-spacing: 1px; }
.brand-decor {
  position: absolute; z-index: 1; font-size: 34px;
  opacity: .28; animation: float 5s ease-in-out infinite;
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
  flex: 1 1 45%; min-width: 420px;
  display: flex; align-items: center; justify-content: center;
  padding: 30px; background: #f8faff;
}
.form-card {
  width: 100%; max-width: 460px;
  padding: 32px 34px;
  background: #fff; border-radius: 20px;
  box-shadow: 0 12px 40px rgba(64, 120, 240, .10);
  max-height: calc(100vh - 40px);
  overflow-y: auto;
}
.mobile-logo { display: none; }
.form-title { margin: 0 0 6px; font-size: 26px; color: #1f2d3d; font-weight: 700; }
.form-subtitle { margin: 0 0 22px; font-size: 14px; color: #909399; }
.submit-btn {
  width: 100%; height: 44px; font-size: 16px; letter-spacing: 4px;
  border: none; background: linear-gradient(135deg, #409eff, #7b5cff);
  box-shadow: 0 6px 16px rgba(64, 120, 240, .28);
}
.submit-btn:hover { background: linear-gradient(135deg, #5292ff, #8a6dff); }
.divider {
  position: relative; text-align: center;
  margin: 22px 0 16px; color: #c0c4cc; font-size: 13px;
}
.divider::before {
  content: ""; position: absolute; left: 0; right: 0; top: 50%;
  border-top: 1px solid #ebeef5;
}
.divider span { position: relative; background: #fff; padding: 0 14px; }
.login-btn {
  width: 100%; height: 42px; color: #5b5cff;
  border-color: #d6d9ff; background: #f5f5ff; font-size: 15px;
}
.login-btn:hover { color: #fff; background: linear-gradient(135deg, #409eff, #7b5cff); border-color: transparent; }

/* 头像选择 */
.avatar-picker { display: flex; gap: 10px; flex-wrap: wrap; align-items: center; }
.avatar-option {
  width: 42px; height: 42px; border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  font-size: 20px; cursor: pointer;
  border: 3px solid transparent;
  transition: transform .2s, box-shadow .2s;
}
.avatar-option:hover { transform: translateY(-3px); box-shadow: 0 4px 12px rgba(0,0,0,.15); }
.avatar-option.active { border-color: #409eff; box-shadow: 0 0 0 3px rgba(64,158,255,.2); }
/* 自定义上传入口 */
.avatar-upload-wrap { display: flex; flex-direction: column; align-items: center; gap: 3px; }
.avatar-upload {
  background: #f5f7fa;
  border: 2px dashed #c0c4cc;
  color: #909399;
  font-size: 20px;
  overflow: hidden;
}
.avatar-upload.active { border-style: solid; }
.avatar-upload-img { width: 100%; height: 100%; object-fit: cover; border-radius: 50%; }
.upload-label { font-size: 11px; color: #909399; }
.avatar-hint { margin-top: 8px; font-size: 12px; color: #67c23a; }
.avatar-hint .el-icon-loading { color: #409eff; margin-right: 4px; }

/* 紧凑表单 */
.form-card >>> .el-form-item { margin-bottom: 16px; }
.form-card >>> .el-form-item__label { padding-bottom: 4px; line-height: 1.4; color: #606266; font-weight: 600; }

/* ---------- 响应式 ---------- */
@media (max-width: 900px) {
  .brand-side { display: none; }
  .form-side { width: 100%; min-width: 0; padding: 20px; background: linear-gradient(135deg, #f0f5ff, #f5f0ff); }
  .mobile-logo {
    display: block; text-align: center; font-size: 22px;
    font-weight: 700; color: #5b5cff; margin-bottom: 20px;
  }
  .form-card { max-width: 480px; padding: 26px 22px; }
}
</style>

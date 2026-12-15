<template>
  <div class="publish-page">
    <NavBar />

    <!-- 顶部标题区 -->
    <div class="publish-hero">
      <div class="hero-inner">
        <div class="hero-icon">📤</div>
        <div>
          <h1>发布闲置</h1>
          <p>上传一张照片，AI 帮你自动识别物品信息，轻松发布</p>
        </div>
      </div>
    </div>

    <div class="publish-card">
      <div class="publish-grid">
        <!-- 左栏：图片 + AI -->
        <div class="left-col">
          <div class="section-title"><span class="step">1</span> 物品图片</div>
          <div class="uploader">
            <div v-if="previewUrl" class="uploader-preview">
              <img :src="previewUrl" alt="预览图" />
              <span class="preview-tip">点击图片可重新选择</span>
            </div>
            <div v-else class="uploader-add" @click="triggerUpload">
              <div class="add-icon">＋</div>
              <div class="add-text">点击上传图片</div>
              <div class="add-sub">支持 JPG / PNG</div>
            </div>
            <input ref="fileInput" type="file" accept="image/*" @change="handleFileChange" hidden />
          </div>

          <button class="ai-button" @click="uploadAndAiRecognize" :disabled="!file || loading">
            <span class="ai-icon">{{ loading ? '⏳' : '✨' }}</span>
            {{ loading ? ' AI 识别中，请稍候...' : ' AI 一键识别填充' }}
          </button>
          <div class="ai-hint">识别后可自动填入名称、价格、成色、标签和描述</div>
        </div>

        <!-- 右栏：表单 -->
        <div class="right-col">
          <div class="section-title"><span class="step">2</span> 物品信息</div>

          <div class="form-section">
            <label class="form-label">发布类型</label>
            <div class="tag-group">
              <button type="button" class="tag-btn" :class="{ active: form.publishType === '出售' }" @click="form.publishType='出售'">💰 出售</button>
              <button type="button" class="tag-btn" :class="{ active: form.publishType === '租借' }" @click="form.publishType='租借'">🔁 租借</button>
              <button type="button" class="tag-btn" :class="{ active: form.publishType === '以物换物' }" @click="form.publishType='以物换物'">🔄 以物换物</button>
            </div>
          </div>

          <div class="form-section">
            <label class="form-label">物品名称 <span class="required">*</span></label>
            <input v-model="form.name" type="text" placeholder="AI 识别后自动填充，也可手动填写" />
          </div>

          <div class="form-row">
            <div class="form-section">
              <label class="form-label">价格 / 租金</label>
              <input v-model="form.price" type="text" placeholder="出租填日租金；互换可不填" />
            </div>
            <div class="form-section">
              <label class="form-label">成色</label>
              <select v-model="form.quality">
                <option value="">请选择</option>
                <option value="全新">全新</option>
                <option value="95新">95新</option>
                <option value="9成新">9成新</option>
                <option value="8成新">8成新</option>
                <option value="7成新及以下">7成新及以下</option>
              </select>
            </div>
          </div>

          <div class="form-section">
            <label class="form-label">是否可小刀</label>
            <div class="tag-group">
              <button type="button" class="tag-btn small" :class="{ active: form.bargain === '可以小刀' }" @click="form.bargain='可以小刀'">可以小刀</button>
              <button type="button" class="tag-btn small" :class="{ active: form.bargain === '不议价' }" @click="form.bargain='不议价'">不议价</button>
            </div>
          </div>

          <div class="form-section">
            <label class="form-label">交易方式</label>
            <div class="tag-group">
              <button type="button" class="tag-btn small" :class="{ active: form.tradeWay.indexOf('校内自提') >= 0 }" @click="toggleTradeWay('校内自提')">校内自提</button>
              <button type="button" class="tag-btn small" :class="{ active: form.tradeWay.indexOf('校内配送') >= 0 }" @click="toggleTradeWay('校内配送')">校内配送</button>
            </div>
          </div>

          <div class="form-section">
            <label class="form-label">交易地点 / 校区</label>
            <input v-model="form.address" type="text" placeholder="例如：一校区 3 号宿舍楼" />
          </div>

          <div class="form-section">
            <label class="form-label">标签</label>
            <input v-model="form.tags" type="text" placeholder="多个标签用逗号分隔：教材,键盘,毕业闲置" />
          </div>

          <div class="form-section">
            <label class="form-label">物品描述</label>
            <textarea v-model="form.description" rows="4" placeholder="AI 识别后自动生成描述，也可手动修改"></textarea>
          </div>
        </div>
      </div>

      <div class="submit-bar">
        <span class="submit-hint">💡 发布后需管理员审核通过才会展示在首页</span>
        <button class="submit-button" @click="submitForm">提交发布</button>
      </div>
    </div>
  </div>
</template>

<script>
import NavBar from '@/components/NavBar.vue'
export default {
  name: 'Publish',
  components: { NavBar },
  data() {
    return {
      file: null,
      previewUrl: '',
      imgUrl: '',
      loading: false,
      form: {
        publishType: '出售',
        name: '',
        price: '',
        quality: '',
        bargain: '可以小刀',
        tradeWay: [],
        address: '',
        tags: '',
        description: ''
      }
    };
  },
  methods: {
    toggleTradeWay(way) {
      const i = this.form.tradeWay.indexOf(way)
      if (i >= 0) this.form.tradeWay.splice(i, 1)
      else this.form.tradeWay.push(way)
    },
    triggerUpload() {
      this.$refs.fileInput.click();
    },
    handleFileChange(e) {
      this.file = e.target.files[0];
      if (!this.file) return;
      const reader = new FileReader();
      reader.readAsDataURL(this.file);
      reader.onload = res => {
        this.previewUrl = res.target.result;
      };
    },
    async uploadAndAiRecognize() {
      if (!this.file) {
        this.$message.warning('请先选择图片');
        return;
      }
      this.loading = true;
      try {
        const formData = new FormData();
        formData.append('file', this.file);
        const uploadRes = await this.$axios.post('/api/upload', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        this.imgUrl = uploadRes.data.data;
        if (!this.imgUrl) {
          this.$message.error("图片上传失败，未拿到图片地址");
          return;
        }
        const aiRes = await this.$axios.post('/api/ai/recognize', { imgUrl: this.imgUrl });
        let raw = aiRes.data.data;
        if (!raw) throw new Error('AI返回为空');

        // 后端返回形如 [{text={"goodsName":"...","suggestPrice":"...",...}}]
        // key 带引号，用通用提取函数兼容有无引号两种情况
        const pick = (key) => {
          const m = raw.match(new RegExp('["\']?' + key + '["\']?\\s*:\\s*["\']([^"\']*?)["\']'));
          return m ? m[1] : '';
        };
        const nameV = pick('goodsName');
        const priceV = pick('suggestPrice');
        const qualityV = pick('quality');
        const tagsV = pick('tags');
        const descV = pick('description');

        if (nameV) this.form.name = nameV;
        if (priceV) this.form.price = priceV;
        if (qualityV) {
          let q = qualityV;
          if(q.includes("全新")) this.form.quality = "全新";
          else if(q.includes("95")) this.form.quality = "95新";
          else if(q.includes("九成新") || q.includes("9成")) this.form.quality = "9成新";
          else if(q.includes("八成新") || q.includes("8成")) this.form.quality = "8成新";
          else if(q.includes("7成")) this.form.quality = "7成新及以下";
          else this.form.quality = "";
        }
        if (tagsV) this.form.tags = tagsV;
        if (descV) this.form.description = descV;

        this.$message.success('AI识别成功，信息已自动填入');
      } catch (err) {
        console.error('识别异常：', err);
        this.$message.error('AI识别失败，请重试或手动填写');
      } finally {
        this.loading = false;
      }
    },
    submitForm() {
      if (!this.form.name) {
        this.$message.warning('请输入物品名称');
        return;
      }
      let curUser = {};
      try { curUser = JSON.parse(localStorage.getItem('user') || '{}'); } catch (e) { curUser = {}; }
      const submitData = {
        ...this.form,
        imgUrl: this.imgUrl,
        tradeWay: this.form.tradeWay.join(','),
        sellerId: curUser.id || null,
        sellerName: curUser.nickname || curUser.username || '匿名同学',
        publishUser: curUser.nickname || curUser.username || '匿名同学'
      };
      this.$axios.post('/api/goods/add', submitData).then(() => {
        this.$message.success('发布成功，已提交审核，请等待管理员审核通过后上架');
        this.$router.push('/home');
      }).catch(() => {
        this.$message.error('发布失败，请重试');
      });
    }
  }
};
</script>

<style scoped>
.publish-page {
  background: #f5f7fa;
  min-height: 100vh;
  padding-bottom: 50px;
}
.publish-hero {
  background: linear-gradient(135deg, #409eff, #7b5cff);
  padding: 30px 20px;
  color: #fff;
}
.hero-inner {
  max-width: 1000px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  gap: 20px;
}
.hero-icon {
  font-size: 44px;
  background: rgba(255,255,255,.18);
  width: 76px;
  height: 76px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}
.hero-inner h1 {
  margin: 0 0 6px;
  font-size: 26px;
}
.hero-inner p {
  margin: 0;
  font-size: 14px;
  opacity: .9;
}
.publish-card {
  max-width: 1000px;
  margin: -20px auto 0;
  background: #fff;
  border-radius: 14px;
  box-shadow: 0 8px 30px rgba(0,0,0,.08);
  padding: 30px 34px;
  position: relative;
}
.publish-grid {
  display: grid;
  grid-template-columns: 300px 1fr;
  gap: 36px;
}
.section-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 18px;
  display: flex;
  align-items: center;
  gap: 8px;
}
.step {
  display: inline-flex;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: #409eff;
  color: #fff;
  font-size: 13px;
  align-items: center;
  justify-content: center;
}
.uploader-add, .uploader-preview {
  width: 100%;
  height: 230px;
  border: 2px dashed #c0c4cc;
  border-radius: 12px;
  background: #fafbfc;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: .2s;
  overflow: hidden;
  position: relative;
}
.uploader-add:hover {
  border-color: #409eff;
  background: #f0f7ff;
}
.add-icon {
  font-size: 56px;
  color: #409eff;
  line-height: 1;
}
.add-text {
  margin-top: 12px;
  font-size: 15px;
  color: #606266;
}
.add-sub {
  margin-top: 6px;
  font-size: 12px;
  color: #a8abb2;
}
.uploader-preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.preview-tip {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: rgba(0,0,0,.5);
  color: #fff;
  font-size: 12px;
  text-align: center;
  padding: 8px;
}
.ai-button {
  width: 100%;
  height: 46px;
  margin-top: 18px;
  background: linear-gradient(135deg, #67c23a, #409e5a);
  color: #fff;
  border: none;
  border-radius: 10px;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: .2s;
}
.ai-button:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(103,194,58,.4);
}
.ai-button:disabled {
  background: #c0c4cc;
  cursor: not-allowed;
}
.ai-icon { font-size: 17px; }
.ai-hint {
  margin-top: 10px;
  font-size: 12px;
  color: #909399;
  line-height: 1.6;
}
.form-section { margin-bottom: 18px; }
.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}
.form-label {
  display: block;
  font-size: 13px;
  color: #606266;
  margin-bottom: 8px;
  font-weight: 500;
}
.required { color: #f56c6c; }
.form-section input[type="text"],
.form-section select,
.form-section textarea {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #dcdfe6;
  border-radius: 8px;
  font-size: 14px;
  background: #fff;
  box-sizing: border-box;
  outline: none;
  transition: .2s;
  font-family: inherit;
}
.form-section input[type="text"]:focus,
.form-section select:focus,
.form-section textarea:focus {
  border-color: #409eff;
  box-shadow: 0 0 0 3px rgba(64,158,255,.12);
}
.form-section textarea {
  resize: vertical;
  line-height: 1.6;
}
.tag-group {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}
.tag-btn {
  padding: 9px 16px;
  border: 1px solid #dcdfe6;
  border-radius: 20px;
  background: #fff;
  color: #606266;
  font-size: 14px;
  cursor: pointer;
  transition: .2s;
}
.tag-btn.small {
  padding: 7px 16px;
  font-size: 13px;
}
.tag-btn:hover {
  border-color: #409eff;
  color: #409eff;
}
.tag-btn.active {
  background: #409eff;
  border-color: #409eff;
  color: #fff;
}
.submit-bar {
  margin-top: 20px;
  padding-top: 24px;
  border-top: 1px solid #ebeef5;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.submit-hint {
  font-size: 13px;
  color: #909399;
}
.submit-button {
  min-width: 180px;
  height: 44px;
  background: linear-gradient(135deg, #409eff, #337ecc);
  color: #fff;
  border: none;
  border-radius: 24px;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: .2s;
}
.submit-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(64,158,255,.4);
}
@media (max-width: 900px) {
  .publish-grid { grid-template-columns: 1fr; }
  .uploader-add, .uploader-preview { height: 200px; }
  .submit-bar { flex-direction: column; gap: 14px; }
}
</style>

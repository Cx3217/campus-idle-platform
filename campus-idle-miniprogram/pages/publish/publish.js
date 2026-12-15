const api = require('../../utils/api.js')
const ai = require('../../utils/ai.js')

Page({
    data: {
        form: {
            title: '', price: '', category: '', quality: '',
            tradeWay: '校内自提', address: '', desc: '', imgUrl: ''
        },
        categories: ['图书', '数码', '家电', '服饰', '生活用品', '运动', '其他'],
        catIndex: 0,
        qualities: ['全新', '95新', '9成新', '8成新', '7成新及以下'],
        qualityIndex: 2,
        recognizing: false
    },

    onInput(e) {
        const field = e.currentTarget.dataset.field
        this.setData({ ['form.' + field]: e.detail.value })
    },

    onCategoryChange(e) {
        const i = Number(e.detail.value)
        this.setData({ catIndex: i, 'form.category': this.data.categories[i] })
    },

    onQualityChange(e) {
        const i = Number(e.detail.value)
        this.setData({ qualityIndex: i, 'form.quality': this.data.qualities[i] })
    },

    chooseImage() {
        wx.chooseMedia({
            count: 1,
            mediaType: ['image'],
            sourceType: ['album', 'camera'],
            success: res => {
                this.setData({ 'form.imgUrl': res.tempFiles[0].tempFilePath })
            }
        })
    },

    removeImage() {
        this.setData({ 'form.imgUrl': '' })
    },

    /** AI 一键识别填充：真 AI 优先，连不上自动降级本地模拟 */
    aiRecognize() {
        const imgUrl = this.data.form.imgUrl
        if (!imgUrl) {
            wx.showToast({ title: '请先选择图片', icon: 'none' })
            return
        }
        if (this.data.recognizing) return
        this.setData({ recognizing: true })
        wx.showLoading({ title: 'AI 识别中...', mask: true })

        ai.aiRecognize(imgUrl).then(res => {
            wx.hideLoading()
            this.setData({ recognizing: false })
            // 识别失败且无可用推测：明确提示，不填入任何内容（避免冒用已发布商品信息）
            if (res.failed || !res.title) {
                wx.showToast({ title: '识别失败，请手动填写信息', icon: 'none', duration: 2500 })
                return
            }
            const patch = {}
            if (res.title) patch['form.title'] = res.title
            if (res.price) patch['form.price'] = res.price
            if (res.desc) patch['form.desc'] = res.desc
            if (res.imgUrl) patch['form.imgUrl'] = res.imgUrl
            if (res.quality) {
                const idx = this.data.qualities.indexOf(res.quality)
                if (idx >= 0) {
                    patch['form.quality'] = res.quality
                    patch.qualityIndex = idx
                }
            }
            if (res.category) {
                const ci = this.data.categories.indexOf(res.category)
                if (ci >= 0) {
                    patch['form.category'] = res.category
                    patch.catIndex = ci
                }
            }
            this.setData(patch)
            const tip = res.source === 'ai' ? 'AI 识别成功，已自动填入' : '已填入示例信息（演示模式）'
            wx.showToast({ title: tip, icon: 'success', duration: 2000 })
        })
    },

    submit() {
        const f = this.data.form
        if (!f.title.trim()) return wx.showToast({ title: '请填写物品名称', icon: 'none' })
        if (!f.price.trim()) return wx.showToast({ title: '请填写价格', icon: 'none' })
        if (!f.category) return wx.showToast({ title: '请选择分类', icon: 'none' })

        api.publishGoods(f).then(() => {
            wx.showModal({
                title: '发布成功',
                content: '你的闲置已提交，等待管理员审核通过后就会出现在首页。可在「我的 → 我发布的」查看审核状态。',
                showCancel: false,
                confirmText: '知道了'
            })
            // 重置表单
            this.setData({
                form: {
                    title: '', price: '', category: '', quality: '',
                    tradeWay: '校内自提', address: '', desc: '', imgUrl: ''
                }
            })
            setTimeout(() => {
                wx.switchTab({ url: '/pages/index/index' })
            }, 800)
        })
    }
})

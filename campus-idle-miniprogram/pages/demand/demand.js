const api = require('../../utils/api.js')

Page({
    data: {
        demandList: [],
        showPublish: false,
        showDetail: false,
        currentDemand: null,
        form: { title: '', price: '', desc: '' }
    },

    onLoad() { this.loadData() },
    onShow() { this.loadData() },

    loadData() {
        api.getAllDemand().then(res => this.setData({ demandList: res.data }))
    },

    openPublish() { this.setData({ showPublish: true }) },
    closePublish() { this.setData({ showPublish: false }) },

    /** 点击求购卡片：打开详情 */
    openDetail(e) {
        const id = e.currentTarget.dataset.id
        const item = this.data.demandList.find(d => String(d.id) === String(id))
        if (!item) return
        this.setData({ showDetail: true, currentDemand: item })
    },
    closeDetail() { this.setData({ showDetail: false, currentDemand: null }) },

    /** 联系求购发布人：按昵称找到用户ID，跳私信 */
    contactPublisher() {
        const d = this.data.currentDemand
        if (!d) return
        const publisher = d.publisher || '同学'
        api.getDemoUsers().then(res => {
            const u = (res.data || []).find(x => x.nickname === publisher || x.username === publisher)
            const otherId = u ? u.id : 2
            this.setData({ showDetail: false })
            wx.navigateTo({
                url: '/pages/chat/chat?otherId=' + otherId + '&name=' + encodeURIComponent(publisher)
            })
        })
    },

    onInput(e) {
        const field = e.currentTarget.dataset.field
        this.setData({ ['form.' + field]: e.detail.value })
    },

    submit() {
        const f = this.data.form
        if (!f.title.trim()) return wx.showToast({ title: '请填写求购内容', icon: 'none' })
        api.publishDemand(f).then(() => {
            this.setData({ showPublish: false, form: { title: '', price: '', desc: '' } })
            wx.showToast({ title: '发布成功', icon: 'success' })
            this.loadData()
        })
    }
})

const api = require('../../utils/api.js')
const app = getApp()

Page({
    data: {
        demandList: [],
        showPublish: false,
        showDetail: false,
        currentDemand: null,
        isMine: false,
        showEditPrice: false,
        editPrice: '',
        form: { title: '', price: '', desc: '' }
    },

    onLoad() { this.loadData() },
    onShow() { this.loadData() },

    loadData() {
        api.getAllDemand().then(res => this.setData({ demandList: res.data }))
    },

    /** 当前登录用户显示名 */
    myName() {
        const u = (app && app.globalData && app.globalData.user) || {}
        return u.nickname || u.username || ''
    },
    /** 求购是否本人发布：本地发布的 id 以 local- 开头，或发布人=我 */
    isMyDemand(d) {
        if (!d) return false
        if (String(d.id).indexOf('local-') === 0) return true
        const name = this.myName()
        return !!name && d.publisher === name
    },

    openPublish() { this.setData({ showPublish: true }) },
    closePublish() { this.setData({ showPublish: false }) },

    /** 点击求购卡片：打开详情 */
    openDetail(e) {
        const id = e.currentTarget.dataset.id
        const item = this.data.demandList.find(d => String(d.id) === String(id))
        if (!item) return
        this.setData({ showDetail: true, currentDemand: item, isMine: this.isMyDemand(item) })
    },
    closeDetail() { this.setData({ showDetail: false, currentDemand: null, isMine: false }) },

    /** 联系求购发布人：按昵称找到用户ID，跳私信（真实云端聊天） */
    contactPublisher() {
        const d = this.data.currentDemand
        if (!d) return
        const me = (app && app.globalData && app.globalData.user) || null
        if (!me || !me.id) {
            this.setData({ showDetail: false })
            wx.showToast({ title: '请先登录后再联系TA', icon: 'none' })
            return
        }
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

    /** 本人改价 */
    openEditPrice() {
        const d = this.data.currentDemand
        if (!d) return
        this.setData({ showEditPrice: true, editPrice: String(d.price || d.expectPrice || '') })
    },
    closeEditPrice() { this.setData({ showEditPrice: false }) },
    onPriceInput(e) { this.setData({ editPrice: e.detail.value }) },
    savePrice() {
        const d = this.data.currentDemand
        const p = String(this.data.editPrice || '').trim()
        if (!p || isNaN(Number(p)) || Number(p) < 0) {
            wx.showToast({ title: '请输入有效价格', icon: 'none' })
            return
        }
        api.editMyDemandPrice(d.id, p).then(res => {
            if (res.code === 200) {
                wx.showToast({ title: '改价成功', icon: 'success' })
                this.setData({ showEditPrice: false, showDetail: false })
                this.loadData()
            } else {
                wx.showToast({ title: res.msg || '改价失败', icon: 'none' })
            }
        })
    },
    /** 本人删除 */
    deleteDemand() {
        const d = this.data.currentDemand
        if (!d) return
        wx.showModal({
            title: '删除求购', content: '确定删除这条求购吗？',
            success: (r) => {
                if (!r.confirm) return
                api.deleteMyDemand(d.id).then(res => {
                    if (res.code === 200) {
                        wx.showToast({ title: '删除成功', icon: 'success' })
                        this.setData({ showDetail: false })
                        this.loadData()
                    } else {
                        wx.showToast({ title: res.msg || '删除失败', icon: 'none' })
                    }
                })
            }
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

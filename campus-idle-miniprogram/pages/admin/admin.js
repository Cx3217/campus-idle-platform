const api = require('../../utils/api.js')
const app = getApp()

Page({
    data: {
        tab: 'pending',      // pending=待审核 | all=全部闲置 | demand=求购管理
        list: [],
        pendingCount: 0,
        allCount: 0,
        demandList: [],
        showPriceModal: false,
        editDemandId: null,
        editDemandTitle: '',
        editDemandPrice: ''
    },

    onLoad(options) {
        // 仅管理员可进入
        const me = app.globalData.user
        if (!me || me.role !== 2) {
            wx.showToast({ title: '仅管理员可访问', icon: 'none' })
            setTimeout(() => wx.navigateBack(), 1200)
            return
        }
        if (options && options.tab === 'all') this.setData({ tab: 'all' })
    },

    onShow() { this.loadData() },

    switchTab(e) {
        this.setData({ tab: e.currentTarget.dataset.tab }, () => this.loadData())
    },

    loadData() {
        if (this.data.tab === 'demand') {
            api.getDemandList().then(res => this.setData({ demandList: res.data || [] }))
            return
        }
        Promise.all([api.getPendingGoods(), api.getAllGoodsForAdmin()]).then(([pending, all]) => {
            const isPending = this.data.tab === 'pending'
            const list = isPending
                ? pending.data
                : all.data.slice().sort((a, b) => {
                    const order = { pending: 0, rejected: 1, approved: 2, offline: 3 }
                    return (order[a.status] || 2) - (order[b.status] || 2)
                })
            this.setData({ list, pendingCount: pending.data.length, allCount: all.data.length })
        })
    },

    statusText(status) {
        return { pending: '待审核', approved: '已上架', rejected: '已驳回', offline: '已下架' }[status] || '已上架'
    },

    approve(e) {
        const id = e.currentTarget.dataset.id
        wx.showModal({
            title: '确认通过',
            content: '通过后这件闲置将出现在首页，确定吗？',
            success: r => {
                if (!r.confirm) return
                api.approveGoods(id).then(() => {
                    wx.showToast({ title: '已通过并上架', icon: 'success' })
                    this.loadData()
                })
            }
        })
    },

    reject(e) {
        const id = e.currentTarget.dataset.id
        wx.showModal({
            title: '填写驳回理由',
            content: ' ',
            editable: true,
            placeholderText: '如：违禁品、图片与描述不符',
            success: r => {
                if (!r.confirm) return
                const reason = (r.content || '').trim() || '不符合平台规范'
                api.rejectGoodsWithReason(id, reason).then(() => {
                    wx.showToast({ title: '已驳回', icon: 'success' })
                    this.loadData()
                })
            }
        })
    },

    /** 全部闲置页：删除商品 */
    deleteGoods(e) {
        const id = e.currentTarget.dataset.id
        wx.showModal({
            title: '删除商品',
            content: '删除后不可恢复，商品将从所有列表移除，确定吗？',
            success: r => {
                if (!r.confirm) return
                api.deleteGoods(id).then(() => {
                    wx.showToast({ title: '已删除', icon: 'success' })
                    this.loadData()
                })
            }
        })
    },

    /** 全部闲置页：下架 / 重新上架 */
    toggleOffline(e) {
        const id = e.currentTarget.dataset.id
        const cur = e.currentTarget.dataset.status
        const offline = cur === 'offline'
        wx.showModal({
            title: offline ? '确认上架' : '确认下架',
            content: offline ? '重新上架后这件闲置将出现在首页，确定吗？' : '下架后这件闲置将从首页移除，确定吗？',
            success: r => {
                if (!r.confirm) return
                api.setGoodsStatus(id, offline ? 'approved' : 'offline').then(() => {
                    wx.showToast({ title: offline ? '已上架' : '已下架', icon: 'success' })
                    this.loadData()
                })
            }
        })
    },

    // ===== 求购管理 =====
    editDemandPrice(e) {
        const { id, title, price } = e.currentTarget.dataset
        this.setData({
            showPriceModal: true,
            editDemandId: id,
            editDemandTitle: title || '',
            editDemandPrice: price == null ? '' : String(price).replace(/[^\d.]/g, '')
        })
    },
    onDemandPriceInput(e) { this.setData({ editDemandPrice: e.detail.value }) },
    closePriceModal() { this.setData({ showPriceModal: false }) },
    noop() {},
    saveDemandPrice() {
        const price = String(this.data.editDemandPrice || '').trim()
        if (!price || isNaN(Number(price)) || Number(price) < 0) {
            wx.showToast({ title: '请输入有效价格', icon: 'none' })
            return
        }
        api.editDemandPrice(this.data.editDemandId, price).then(res => {
            if (res.code === 200) {
                wx.showToast({ title: '改价成功' })
                this.setData({ showPriceModal: false })
                this.loadData()
            } else {
                wx.showToast({ title: res.msg || '改价失败', icon: 'none' })
            }
        })
    },
    deleteDemand(e) {
        const id = e.currentTarget.dataset.id
        wx.showModal({
            title: '删除求购',
            content: '确定删除这条求购信息吗？',
            success: r => {
                if (!r.confirm) return
                api.deleteDemand(id).then(res => {
                    if (res.code === 200) {
                        wx.showToast({ title: '已删除' })
                        this.loadData()
                    } else {
                        wx.showToast({ title: res.msg || '删除失败', icon: 'none' })
                    }
                })
            }
        })
    },

    goDetail(e) {
        const id = e.currentTarget.dataset.id
        if (id != null) wx.navigateTo({ url: '/pages/detail/detail?id=' + id })
    }
})

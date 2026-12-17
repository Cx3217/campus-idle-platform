const api = require('../../utils/api.js')

Page({
    data: {
        goodsList: [],
        categories: ['全部'],
        currentCategory: '全部',
        keyword: '',
        searchedKeyword: '',
        isAdmin: false,
        pendingCount: 0
    },

    onLoad() {
        this.loadCategories()
        this.loadGoods()
    },

    onShow() {
        // 从发布页返回时刷新，让新发布商品出现
        this.loadGoods()
        this.checkAdmin()
    },

    checkAdmin() {
        const app = getApp()
        const me = app.globalData.user
        const isAdmin = !!(me && me.role === 2)
        this.setData({ isAdmin: isAdmin })
        if (isAdmin) {
            api.getPendingGoods().then(res => this.setData({ pendingCount: (res.data || []).length }))
        }
    },

    goAdmin() {
        wx.navigateTo({ url: '/pages/admin/admin?tab=pending' })
    },
    goAdminDashboard() {
        wx.navigateTo({ url: '/pages/admin-dashboard/admin-dashboard' })
    },

    onPullDownRefresh() {
        this.loadGoods(() => wx.stopPullDownRefresh())
    },

    loadCategories() {
        api.getCategories().then(res => this.setData({ categories: res.data }))
    },

    loadGoods(done) {
        api.getGoodsList({ category: this.data.currentCategory }).then(res => {
            const kw = (this.data.searchedKeyword || '').trim()
            let list = res.data
            if (kw) {
                list = list.filter(g =>
                    (g.title && g.title.indexOf(kw) >= 0) ||
                    (g.desc && g.desc.indexOf(kw) >= 0) ||
                    (g.tag && g.tag.indexOf(kw) >= 0) ||
                    (g.category && g.category.indexOf(kw) >= 0)
                )
            }
            this.setData({ goodsList: list })
            if (done) done()
        })
    },

    onInput(e) {
        this.setData({ keyword: e.detail.value })
    },

    doSearch() {
        this.setData({ searchedKeyword: this.data.keyword })
        this.loadGoods()
    },

    clearSearch() {
        this.setData({ keyword: '', searchedKeyword: '' })
        this.loadGoods()
    },

    switchCategory(e) {
        this.setData({ currentCategory: e.currentTarget.dataset.name })
        this.loadGoods()
    },

    goDetail(e) {
        const id = e.currentTarget.dataset.id
        wx.navigateTo({ url: '/pages/detail/detail?id=' + id })
    }
})

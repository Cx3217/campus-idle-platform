const api = require('../../utils/api.js')
const app = getApp()

Page({
    data: {
        id: null,
        detail: null,
        collected: false
    },

    onLoad(options) {
        const id = options.id
        this.setData({ id })
        this.loadDetail(id)
        this.checkCollect(id)
    },

    loadDetail(id) {
        api.getGoodsDetail(id).then(res => {
            this.setData({ detail: res.data })
            if (res.data) wx.setNavigationBarTitle({ title: res.data.title })
        })
    },

    checkCollect(id) {
        api.isCollected(id).then(res => this.setData({ collected: res.data }))
    },

    toggleCollect() {
        api.toggleCollect(this.data.id).then(res => {
            this.setData({ collected: res.data })
            wx.showToast({ title: res.data ? '收藏成功' : '已取消收藏', icon: 'none' })
        })
    },

    goChat() {
        if (!this.data.detail) return
        const me = app.globalData.user
        if (!me) {
            wx.showModal({
                title: '登录后私聊',
                content: '私信卖家需要先登录账号，是否去登录？',
                success: r => { if (r.confirm) wx.navigateTo({ url: '/pages/login/login' }) }
            })
            return
        }
        const sellerId = this.data.detail.sellerId || 2
        const sellerName = this.data.detail.sellerName || '卖家'
        if (String(me.id) === String(sellerId)) {
            wx.showToast({ title: '这是你自己发布的商品', icon: 'none' })
            return
        }
        const title = this.data.detail.title || ''
        const img = this.data.detail.imgUrl || ''
        wx.navigateTo({
            url: '/pages/chat/chat?otherId=' + sellerId +
                 '&name=' + encodeURIComponent(sellerName) +
                 '&goods=' + encodeURIComponent(title) +
                 '&img=' + encodeURIComponent(img)
        })
    }
})

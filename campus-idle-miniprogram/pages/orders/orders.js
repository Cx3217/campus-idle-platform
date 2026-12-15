const api = require('../../utils/api.js')
const app = getApp()

Page({
    data: { orders: [], isAdmin: false, title: '交易记录', sub: '展示用演示数据' },

    onLoad() {
        const me = app.globalData.user
        const isAdmin = !!(me && me.role === 2)
        this.setData({
            isAdmin,
            title: isAdmin ? '全部交易记录' : '我的交易记录',
            sub: isAdmin ? '全部用户的成交记录 · 管理员视图' : '与我相关的成交记录'
        })
        api.getOrders().then(res => this.setData({ orders: res.data }))
    },

    goDetail(e) {
        const id = e.currentTarget.dataset.id
        if (id != null) wx.navigateTo({ url: '/pages/detail/detail?id=' + id })
    }
})

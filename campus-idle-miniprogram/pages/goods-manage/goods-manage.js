const api = require('../../utils/api.js')

Page({
    data: { list: [] },

    onShow() {
        api.getAllMyGoods().then(res => this.setData({ list: res.data }))
    },

    goPublish() {
        wx.switchTab({ url: '/pages/publish/publish' })
    },

    goDetail(e) {
        const id = e.currentTarget.dataset.id
        if (id != null) wx.navigateTo({ url: '/pages/detail/detail?id=' + id })
    }
})

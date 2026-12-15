const api = require('../../utils/api.js')

Page({
    data: { list: [] },

    onShow() {
        api.getCollectList().then(res => this.setData({ list: res.data }))
    },

    goDetail(e) {
        wx.navigateTo({ url: '/pages/detail/detail?id=' + e.currentTarget.dataset.id })
    }
})

const api = require('../../utils/api.js')

Page({
    data: { conversations: [] },

    onLoad() { this.loadData() },
    onShow() { this.loadData() },

    loadData() {
        api.getConversations().then(res => this.setData({ conversations: res.data }))
    },

    goChat(e) {
        const { id, name } = e.currentTarget.dataset
        wx.navigateTo({
            url: '/pages/chat/chat?otherId=' + id + '&name=' + encodeURIComponent(name)
        })
    }
})

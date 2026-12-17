const api = require('../../utils/api.js')

Page({
    data: { conversations: [], chatMode: '' },

    onLoad() { this.loadData() },
    onShow() {
        this.loadData()
        // 每 5 秒刷新会话列表：对方发来新消息时，未读数和最新消息自动更新
        this.stopPolling()
        this.pollTimer = setInterval(() => this.loadData(true), 5000)
    },
    onHide() { this.stopPolling() },
    onUnload() { this.stopPolling() },

    stopPolling() {
        if (this.pollTimer) { clearInterval(this.pollTimer); this.pollTimer = null }
    },

    loadData(silent) {
        api.getConversations().then(res => {
            const patch = { conversations: res.data || [] }
            if (res.source) patch.chatMode = res.source === 'cloud' ? '云端实时' : '本地'
            this.setData(patch)
        })
    },

    goChat(e) {
        const { id, name } = e.currentTarget.dataset
        wx.navigateTo({
            url: '/pages/chat/chat?otherId=' + id + '&name=' + encodeURIComponent(name)
        })
    }
})

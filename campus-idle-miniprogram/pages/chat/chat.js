const api = require('../../utils/api.js')
const app = getApp()

Page({
    data: {
        otherId: null,
        otherName: '卖家',
        myName: '我',
        messages: [],
        inputText: '',
        goodsTitle: '',
        goodsImg: '',
        scrollTop: 0
    },

    onLoad(options) {
        this.setData({
            otherId: options.otherId,
            otherName: options.name ? decodeURIComponent(options.name) : '卖家',
            goodsTitle: options.goods ? decodeURIComponent(options.goods) : '',
            goodsImg: options.img ? decodeURIComponent(options.img) : ''
        })
        wx.setNavigationBarTitle({ title: this.data.otherName })
    },

    onShow() { this.loadMessages() },

    loadMessages() {
        const me = app.globalData.user
        if (!me) {
            wx.showModal({
                title: '登录后聊天',
                content: '私信需要先登录账号，是否去登录？',
                success: r => { if (r.confirm) wx.navigateTo({ url: '/pages/login/login' }) }
            })
            return
        }
        // 不能和自己私聊
        if (String(me.id) === String(this.data.otherId)) {
            wx.showToast({ title: '不能和自己聊天', icon: 'none' })
            return
        }
        api.getChatMessages(this.data.otherId).then(res => {
            if (res.code === 200) {
                this.setData({
                    messages: res.data,
                    myName: res.myName,
                    otherName: this.data.otherName || res.otherName
                })
                this.scrollToBottom()
            }
        })
    },

    onInput(e) { this.setData({ inputText: e.detail.value }) },

    send() {
        const text = (this.data.inputText || '').trim()
        if (!text) return
        const me = app.globalData.user
        if (!me) { wx.showToast({ title: '请先登录', icon: 'none' }); return }
        if (String(me.id) === String(this.data.otherId)) { wx.showToast({ title: '不能和自己聊天', icon: 'none' }); return }

        // 真实发送：写入会话存储，对方登录后即可看到
        api.sendChatMessage(this.data.otherId, text).then(res => {
            if (res.code === 200) {
                this.setData({ inputText: '' })
                this.loadMessages()
            } else {
                wx.showToast({ title: res.msg || '发送失败', icon: 'none' })
            }
        })
    },

    nowTime() {
        const d = new Date()
        const p = n => (n < 10 ? '0' + n : '' + n)
        return p(d.getHours()) + ':' + p(d.getMinutes())
    },

    scrollToBottom() {
        this.setData({ scrollTop: this.data.scrollTop === 99999 ? 100000 : 99999 })
    }
})

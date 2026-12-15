const api = require('../../utils/api.js')
const app = getApp()

Page({
    data: {
        words: [],
        newWord: ''
    },

    onLoad() {
        const me = app.globalData.user
        if (!me || me.role !== 2) {
            wx.showToast({ title: '仅管理员可访问', icon: 'none' })
            setTimeout(() => wx.navigateBack(), 1200)
        }
    },

    onShow() { this.loadWords() },

    loadWords() {
        api.getSensitiveWords().then(res => this.setData({ words: res.data }))
    },

    onInput(e) { this.setData({ newWord: e.detail.value }) },

    add() {
        const word = (this.data.newWord || '').trim()
        if (!word) return wx.showToast({ title: '请输入敏感词', icon: 'none' })
        api.addSensitiveWord(word).then(res => {
            if (res.code === 200) {
                this.setData({ newWord: '' })
                wx.showToast({ title: '已添加', icon: 'success' })
                this.loadWords()
            } else {
                wx.showToast({ title: res.msg, icon: 'none' })
            }
        })
    },

    remove(e) {
        const word = e.currentTarget.dataset.word
        wx.showModal({
            title: '删除敏感词',
            content: '删除后不再拦截该词，确定吗？',
            success: r => {
                if (!r.confirm) return
                api.deleteSensitiveWord(word).then(() => {
                    wx.showToast({ title: '已删除', icon: 'success' })
                    this.loadWords()
                })
            }
        })
    }
})

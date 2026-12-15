const api = require('../../utils/api.js')
const app = getApp()

const PRESET_AVATARS = [
    { emoji: '🎓', bg: '#409EFF' },
    { emoji: '📚', bg: '#7B5CFF' },
    { emoji: '😀', bg: '#F56C6C' },
    { emoji: '🐱', bg: '#E6A23C' },
    { emoji: '🚲', bg: '#67C23A' },
    { emoji: '🎧', bg: '#909399' },
    { emoji: '🌟', bg: '#ff9a44' },
    { emoji: '🍀', bg: '#1ABC9C' }
]

Page({
    data: {
        nickname: '',
        presets: PRESET_AVATARS,
        avatarEmoji: '🎓',
        avatarBg: '#409EFF',
        avatarUrl: ''
    },

    onLoad() {
        const me = app.globalData.user
        if (!me) {
            wx.showToast({ title: '请先登录', icon: 'none' })
            setTimeout(() => wx.navigateBack(), 800)
            return
        }
        const a = api.parseAvatar(me.avatar, me.nickname)
        this.setData({
            nickname: me.nickname || '',
            avatarEmoji: a.emoji,
            avatarBg: a.bg,
            avatarUrl: a.url
        })
    },

    onNickname(e) { this.setData({ nickname: e.detail.value }) },

    choosePreset(e) {
        const p = PRESET_AVATARS[e.currentTarget.dataset.i]
        this.setData({ avatarEmoji: p.emoji, avatarBg: p.bg, avatarUrl: '' })
    },

    uploadAvatar() {
        wx.chooseImage({
            count: 1,
            sizeType: ['compressed'],
            sourceType: ['album', 'camera'],
            success: res => {
                wx.getFileSystemManager().readFile({
                    filePath: res.tempFilePaths[0],
                    encoding: 'base64',
                    success: r => this.setData({ avatarUrl: 'data:image/jpeg;base64,' + r.data }),
                    fail: () => wx.showToast({ title: '图片读取失败', icon: 'none' })
                })
            }
        })
    },

    save() {
        const nickname = (this.data.nickname || '').trim()
        if (!nickname) return wx.showToast({ title: '昵称不能为空', icon: 'none' })
        const { avatarUrl, avatarEmoji, avatarBg } = this.data
        const avatar = avatarUrl ? { url: avatarUrl } : { emoji: avatarEmoji, bg: avatarBg }
        api.updateProfile(null, { nickname: nickname, avatar: JSON.stringify(avatar) }).then(res => {
            if (res.code === 200) {
                wx.showToast({ title: '已保存', icon: 'success' })
                setTimeout(() => wx.navigateBack(), 800)
            } else {
                wx.showToast({ title: res.msg || '保存失败', icon: 'none' })
            }
        })
    }
})

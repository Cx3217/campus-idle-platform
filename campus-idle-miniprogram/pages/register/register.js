const api = require('../../utils/api.js')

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
        username: '',
        password: '',
        confirmPwd: '',
        nickname: '',
        presets: PRESET_AVATARS,
        avatarEmoji: '🎓',
        avatarBg: '#409EFF',
        avatarUrl: ''
    },

    onInput(e) {
        const field = e.currentTarget.dataset.field
        this.setData({ [field]: e.detail.value })
    },

    choosePreset(e) {
        const i = e.currentTarget.dataset.i
        const p = PRESET_AVATARS[i]
        this.setData({ avatarEmoji: p.emoji, avatarBg: p.bg, avatarUrl: '' })
    },

    // 上传图片转 base64 持久化（本地演示版）
    uploadAvatar() {
        wx.chooseImage({
            count: 1,
            sizeType: ['compressed'],
            sourceType: ['album', 'camera'],
            success: res => {
                const path = res.tempFilePaths[0]
                wx.getFileSystemManager().readFile({
                    filePath: path,
                    encoding: 'base64',
                    success: r => {
                        this.setData({ avatarUrl: 'data:image/jpeg;base64,' + r.data })
                    },
                    fail: () => wx.showToast({ title: '图片读取失败', icon: 'none' })
                })
            }
        })
    },

    doRegister() {
        const { username, password, confirmPwd, nickname, avatarUrl, avatarEmoji, avatarBg } = this.data
        if (!username || !password || !nickname) {
            return wx.showToast({ title: '请填写账号、密码和昵称', icon: 'none' })
        }
        if (password !== confirmPwd) {
            return wx.showToast({ title: '两次密码不一致', icon: 'none' })
        }
        const avatar = avatarUrl ? { url: avatarUrl } : { emoji: avatarEmoji, bg: avatarBg }
        api.register({ username, password, nickname, avatar: JSON.stringify(avatar) }).then(res => {
            if (res.code === 200) {
                wx.showToast({ title: '注册成功', icon: 'success' })
                setTimeout(() => wx.navigateBack(), 900)
            } else {
                wx.showToast({ title: res.msg || '注册失败', icon: 'none' })
            }
        })
    },

    goLogin() {
        wx.navigateTo({ url: '/pages/login/login' })
    }
})

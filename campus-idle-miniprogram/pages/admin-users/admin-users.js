const api = require('../../utils/api.js')
const app = getApp()

Page({
    data: {
        users: [],
        meId: null
    },

    onLoad() {
        const me = app.globalData.user
        if (!me || me.role !== 2) {
            wx.showToast({ title: '仅管理员可访问', icon: 'none' })
            setTimeout(() => wx.navigateBack(), 1200)
            return
        }
        this.setData({ meId: me.id })
    },

    onShow() { this.loadUsers() },

    loadUsers() {
        api.getAllUsers().then(res => {
            if (res.code === 200) {
                const users = res.data.map(u => {
                    const a = api.parseAvatar(u.avatar, u.nickname)
                    return Object.assign({}, u, { _emoji: a.emoji, _bg: a.bg, _url: a.url })
                })
                this.setData({ users })
            }
        })
    },

    toggleBan(e) {
        const id = e.currentTarget.dataset.id
        const banned = e.currentTarget.dataset.banned
        wx.showModal({
            title: banned ? '确认解封' : '确认封禁',
            content: banned ? '解封后该账户可正常登录，确定吗？' : '封禁后该账户将无法登录，确定吗？',
            success: r => {
                if (!r.confirm) return
                api.setUserStatus(id, banned ? 1 : 0).then(res => {
                    wx.showToast({ title: res.msg, icon: 'success' })
                    this.loadUsers()
                })
            }
        })
    },

    toggleRole(e) {
        const id = e.currentTarget.dataset.id
        const role = e.currentTarget.dataset.role
        wx.showModal({
            title: role === 2 ? '取消管理员' : '设为管理员',
            content: role === 2 ? '取消后该账户变为普通用户，确定吗？' : '设为管理员后该账户可管理全平台，确定吗？',
            success: r => {
                if (!r.confirm) return
                api.setUserRole(id, role === 2 ? 1 : 2).then(res => {
                    wx.showToast({ title: res.msg, icon: 'success' })
                    this.loadUsers()
                })
            }
        })
    },

    removeUser(e) {
        const id = e.currentTarget.dataset.id
        wx.showModal({
            title: '删除账户',
            content: '删除后该账户无法登录，确定删除吗？',
            success: r => {
                if (!r.confirm) return
                api.deleteUser(id).then(res => {
                    if (res.code === 200) {
                        wx.showToast({ title: '已删除', icon: 'success' })
                        this.loadUsers()
                    } else {
                        wx.showToast({ title: res.msg, icon: 'none' })
                    }
                })
            }
        })
    }
})

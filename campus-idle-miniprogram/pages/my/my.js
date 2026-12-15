const api = require('../../utils/api.js')
const app = getApp()

Page({
    data: {
        isLogin: false,
        userInfo: {},
        isAdmin: false,
        avatarEmoji: '?',
        avatarBg: '#409EFF',
        avatarUrl: '',
        stats: { collect: 0, publish: 0, order: 0, demand: 0 }
    },

    onShow() {
        const user = app.globalData.user
        const a = user ? api.parseAvatar(user.avatar, user.nickname) : { emoji: '?', bg: '#409EFF', url: '' }
        this.setData({
            isLogin: !!user,
            userInfo: user || {},
            isAdmin: !!(user && user.role === 2),
            avatarEmoji: a.emoji,
            avatarBg: a.bg,
            avatarUrl: a.url
        })
        this.loadStats()
    },

    loadStats() {
        const me = app.globalData.user
        const admin = !!(me && me.role === 2)
        if (admin) {
            // 管理员：待审核 / 全部闲置 / 全部交易 / 求购
            Promise.all([
                api.getPendingGoods(),
                api.getAllGoodsForAdmin(),
                api.getOrders(),
                api.getAllDemand()
            ]).then(([pending, goods, orders, demand]) => {
                this.setData({
                    stats: {
                        collect: pending.data.length,
                        publish: goods.data.length,
                        order: orders.data.length,
                        demand: demand.data.length
                    }
                })
            })
        } else {
            // 普通用户：收藏 / 我发布的 / 我的交易 / 求购
            Promise.all([
                api.getCollectList(),
                api.getAllMyGoods(),
                api.getOrders(),
                api.getAllDemand()
            ]).then(([collect, goods, orders, demand]) => {
                this.setData({
                    stats: {
                        collect: collect.data.length,
                        publish: goods.data.length,
                        order: orders.data.length,
                        demand: demand.data.length
                    }
                })
            })
        }
    },

    goLogin() { wx.navigateTo({ url: '/pages/login/login' }) },
    goProfileEdit() { wx.navigateTo({ url: '/pages/profile-edit/profile-edit' }) },
    goAdminDashboard() { wx.navigateTo({ url: '/pages/admin-dashboard/admin-dashboard' }) },
    goAdminUsers() { wx.navigateTo({ url: '/pages/admin-users/admin-users' }) },
    goAdminWords() { wx.navigateTo({ url: '/pages/admin-words/admin-words' }) },
    goCollect() { wx.navigateTo({ url: '/pages/collect/collect' }) },
    goMyGoods() { wx.navigateTo({ url: '/pages/goods-manage/goods-manage' }) },
    goOrders() { wx.navigateTo({ url: '/pages/orders/orders' }) },
    goDemand() { wx.switchTab({ url: '/pages/demand/demand' }) },
    goMessage() { wx.switchTab({ url: '/pages/message/message' }) },
    goAdmin() { wx.navigateTo({ url: '/pages/admin/admin?tab=pending' }) },
    goAllGoods() { wx.navigateTo({ url: '/pages/admin/admin?tab=all' }) },

    about() {
        wx.showModal({
            title: '关于平台',
            content: '校闲小栈 - 展示版。好物不闲置，循环校园生活。',
            showCancel: false
        })
    },

    logout() {
        wx.showModal({
            title: '确认退出',
            content: '退出后将清除登录状态',
            success: res => {
                if (res.confirm) {
                    app.logout()
                    this.setData({ isLogin: false, userInfo: {} })
                    wx.showToast({ title: '已退出', icon: 'success' })
                }
            }
        })
    }
})

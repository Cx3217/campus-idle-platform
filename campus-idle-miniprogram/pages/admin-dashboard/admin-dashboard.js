const api = require('../../utils/api.js')
const app = getApp()

const PALETTE = ['#409EFF', '#7B68EE', '#67C23A', '#E6A23C', '#F56C6C', '#17A2B8']

Page({
    data: {
        stats: { userCount: 0, goodsCount: 0, orderCount: 0, pendingCount: 0, auditRate: 0 },
        audit: [],
        categories: [],
        prices: [],
        sellers: [],
        donutSegments: [],
        donutBg: '#eef1f8',
        gaugeDash: '0 251'
    },

    onLoad() {
        const me = app.globalData.user
        if (!me || me.role !== 2) {
            wx.showToast({ title: '仅管理员可访问', icon: 'none' })
            setTimeout(() => wx.navigateBack(), 1200)
            return
        }
    },

    onShow() {
        api.getDashboard().then(res => {
            if (res.code === 200) {
                const d = res.data
                this.setData({
                    stats: d,
                    audit: d.audit || [],
                    categories: d.categories || [],
                    prices: d.prices || [],
                    sellers: d.sellers || [],
                    donutSegments: this.buildDonut(d.audit || [], d.goodsCount || 0),
                    donutBg: this.buildDonutBg(d.audit || []),
                    gaugeDash: Math.round((d.auditRate || 0) / 100 * 251) + ' 251'
                })
            }
        })
    },

    /** 生成环形图 conic-gradient 背景（WXML 不能直接算数组下标和百分比） */
    buildDonutBg(audit) {
        const total = audit.reduce((s, a) => s + a.value, 0)
        if (!total) return '#eef1f8'
        let acc = 0
        const stops = audit.map(a => {
            const start = (acc / total * 100).toFixed(2)
            acc += a.value
            const end = (acc / total * 100).toFixed(2)
            return a.color + ' ' + start + '% ' + end + '%'
        })
        return 'conic-gradient(' + stops.join(',') + ')'
    },

    /** 计算环形图各段 dash/offset（半径 72，周长≈452） */
    buildDonut(audit, total) {
        const C = 2 * Math.PI * 72
        let acc = 0
        return audit.map(item => {
            const frac = total ? item.value / total : 0
            const len = frac * C
            const seg = {
                color: item.color,
                dash: len.toFixed(1) + ' ' + (C - len).toFixed(1),
                offset: (-acc * C).toFixed(1)
            }
            acc += frac
            return seg
        })
    },

    goAudit() { wx.navigateTo({ url: '/pages/admin/admin?tab=pending' }) },
    goUsers() { wx.navigateTo({ url: '/pages/admin-users/admin-users' }) },
    goGoods() { wx.navigateTo({ url: '/pages/admin/admin?tab=all' }) },
    goWords() { wx.navigateTo({ url: '/pages/admin-words/admin-words' }) }
})

const api = require('../../utils/api.js')

Page({
    data: {
        list: [],
        showPriceModal: false,
        editId: null,
        editTitle: '',
        editPrice: ''
    },

    onShow() {
        this.loadList()
    },

    loadList() {
        api.getAllMyGoods().then(res => this.setData({ list: res.data }))
    },

    goPublish() {
        wx.switchTab({ url: '/pages/publish/publish' })
    },

    goDetail(e) {
        const id = e.currentTarget.dataset.id
        if (id != null) wx.navigateTo({ url: '/pages/detail/detail?id=' + id })
    },

    // ===== 本人改价 =====
    editPrice(e) {
        const { id, title, price } = e.currentTarget.dataset
        this.setData({
            showPriceModal: true,
            editId: id,
            editTitle: title || '',
            editPrice: price == null ? '' : String(price).replace(/[^\d.]/g, '')
        })
    },
    onPriceInput(e) { this.setData({ editPrice: e.detail.value }) },
    closePriceModal() { this.setData({ showPriceModal: false }) },
    noop() {},
    savePrice() {
        const price = String(this.data.editPrice || '').trim()
        if (!price || isNaN(Number(price)) || Number(price) < 0) {
            wx.showToast({ title: '请输入有效价格', icon: 'none' })
            return
        }
        api.editMyGoodsPrice(this.data.editId, price).then(res => {
            if (res.code === 200) {
                wx.showToast({ title: '改价成功' })
                this.setData({ showPriceModal: false })
                this.loadList()
            } else {
                wx.showToast({ title: res.msg || '改价失败', icon: 'none' })
            }
        })
    },

    // ===== 本人删除 =====
    removeGoods(e) {
        const id = e.currentTarget.dataset.id
        wx.showModal({
            title: '确认删除',
            content: '确定删除这件闲置吗？删除后不可恢复',
            success: r => {
                if (!r.confirm) return
                api.deleteMyGoods(id).then(res => {
                    if (res.code === 200) {
                        wx.showToast({ title: '已删除' })
                        this.loadList()
                    } else {
                        wx.showToast({ title: res.msg || '删除失败', icon: 'none' })
                    }
                })
            }
        })
    }
})

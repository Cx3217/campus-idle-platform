const api = require('../../utils/api.js')

Page({
    data: {
        username: '',
        password: ''
    },

    onInput(e) {
        const field = e.currentTarget.dataset.field
        this.setData({ [field]: e.detail.value })
    },

    doLogin() {
        const { username, password } = this.data
        if (!username) return wx.showToast({ title: '请输入账号', icon: 'none' })
        if (!password) return wx.showToast({ title: '请输入密码', icon: 'none' })
        api.login(username, password).then(res => {
            if (res.code === 200) {
                wx.showToast({ title: '登录成功', icon: 'success' })
                setTimeout(() => wx.navigateBack(), 800)
            } else {
                wx.showToast({ title: res.msg || '登录失败', icon: 'none' })
            }
        })
    },

    goRegister() {
        wx.navigateTo({ url: '/pages/register/register' })
    }
})

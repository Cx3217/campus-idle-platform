/**
 * 启动页：Logo 弹入 → 整页像 PPT 翻页一样向上翻走 → 进入首页
 * 总时长约 2.2 秒，可轻触跳过。只在冷启动进入一次。
 */
const ENTER_MS = 1600 // 停留时长（含入场动画）
const FLIP_MS = 620   // 翻页动画时长，与 wxss 的 pageFlip 保持一致

Page({
    data: {
        leaving: false
    },

    onLoad() {
        this._enterTimer = setTimeout(() => this.leave(), ENTER_MS)
    },

    onUnload() {
        if (this._enterTimer) clearTimeout(this._enterTimer)
        if (this._goTimer) clearTimeout(this._goTimer)
    },

    /** 轻触跳过 */
    skip() {
        if (this.data.leaving) return
        if (this._enterTimer) clearTimeout(this._enterTimer)
        this.leave()
    },

    /** 触发翻页退场，动画结束后进入首页 */
    leave() {
        if (this.data.leaving) return
        this.setData({ leaving: true })
        this._goTimer = setTimeout(() => {
            wx.reLaunch({ url: '/pages/index/index' })
        }, FLIP_MS)
    }
})

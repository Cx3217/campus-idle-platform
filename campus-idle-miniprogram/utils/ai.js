/**
 * AI 能力层（微信云开发版）
 *
 * 策略：调用云函数 aiAssistant（真 AI，部署在微信云开发），朋友扫码即可用，
 * 不依赖开发者电脑。密钥只在云端，小程序前端拿不到。
 * 云函数未开通/未部署/调用失败时，自动降级到本地模拟，保证界面不白屏。
 * - AI 助手：云函数 action=chat      → 失败用本地知识库
 * - AI 识图：本地图片转 base64 → 云函数 action=recognize → 失败用本地推测
 */

const CLOUD_FN = 'aiAssistant'

/** 云函数是否可用（wx.cloud 是否已初始化） */
function cloudReady() {
    try {
        return !!(wx.cloud && typeof wx.cloud.callFunction === 'function')
    } catch (e) {
        return false
    }
}

/**
 * 探测云函数是否可用（供面板显示「AI 在线 / 演示模式」）
 * 用一个最小的 chat 请求探测；成功即在线。
 * 返回 { online, reason }
 */
function checkBackend() {
    if (!cloudReady()) {
        return Promise.resolve({ online: false, reason: 'cloud' })
    }
    return new Promise(resolve => {
        wx.cloud.callFunction({
            name: CLOUD_FN,
            data: { action: 'chat', messages: [{ role: 'user', content: '你好' }] },
            success(res) {
                const r = (res && res.result) || {}
                resolve({ online: r.code === 200, reason: r.code === 200 ? '' : 'cloud' })
            },
            fail() { resolve({ online: false, reason: 'cloud' }) }
        })
    })
}

/* ==================== AI 智能助手 ==================== */

/**
 * 发送对话，返回 Promise<string>（助手回复文本）
 * @param {Array} messages [{role:'user'|'assistant', content:'...'}]
 */
function aiChat(messages) {
    return new Promise(resolve => {
        const history = (messages || []).slice(-10)
        const fallback = () => resolve({ text: localChat(history), source: 'local' })
        if (!cloudReady()) { fallback(); return }
        wx.cloud.callFunction({
            name: CLOUD_FN,
            data: { action: 'chat', messages: history },
            success(res) {
                const r = (res && res.result) || {}
                if (r.code === 200 && r.data) {
                    resolve({ text: String(r.data), source: 'ai' })
                } else {
                    fallback()
                }
            },
            fail() { fallback() }
        })
    })
}

/** 本地知识库问答（无后端时的降级） */
function localChat(messages) {
    const q = String((messages[messages.length - 1] || {}).content || '')
    const rules = [
        { k: ['发布', '上架', '怎么卖', '怎么发', '卖东西'], a: '发布很简单～点底部「发布」进入，选好图片、填名称价格、选分类和成色，最后点「发布闲置」就提交啦。你还可以点「AI 一键识别填充」，让小闲帮你自动填好信息。记得物品要管理员审核通过后才会在首页展示哦。' },
        { k: ['识图', '识别', 'ai', '自动填'], a: '在「发布」页先选一张物品图片，再点下面的「✨ AI 一键识别填充」按钮，小闲会自动帮你填入名称、价格、成色、标签和描述。识别很快的，填完确认一下就能发布啦～' },
        { k: ['私信', '聊天', '联系卖家', '留言', ' msg'], a: '想联系卖家？点开商品详情，滑到最下面点「💬 私信卖家」或「我想要」，就能进入和卖家的聊天窗口，直接对话啦。' },
        { k: ['审核', '多久', '通过', '上架时间'], a: '发布后的物品需要管理员审核，通过后才会出现在首页。一般管理员在线时很快就能通过，耐心等一下下～' },
        { k: ['收藏', '喜欢', '关注'], a: '看到喜欢的物品，点开详情页，底部有个「☆ 收藏」按钮，点一下就收藏啦。之后在「我的 → 收藏」里能找到它。' },
        { k: ['求购', '想要什么', '找', '需求'], a: '没找到想要的？去底部「求购」页看看大家的需求，也可以点「发布求购」写下你想找的东西，说不定就有同学联系你～' },
        { k: ['订单', '交易记录', '买', '卖'], a: '在「我的 → 交易记录」里可以查看你的交易订单，包括买到和卖出的物品信息。' },
        { k: ['价格', '便宜', '小刀', '讲价', '议价'], a: '价格可以和卖家商量哦，详情页点「私信卖家」问问能不能小刀。学生之间交易，友好协商就好～' },
        { k: ['登录', '注册', '账号', '密码'], a: '点底部「我的」再点头像进入登录页。没有账号先点「立即注册」填资料；已有账号直接输入账号和密码登录就行～账号密码要自己保管好哦。' },
        { k: ['头像', '资料', '编辑'], a: '在「我的」页面点头像进入登录/个人中心，可以管理你的账号信息。演示版主要展示发布、收藏、私信这些核心流程哦。' },
        { k: ['你好', 'hi', 'hello', '在吗', '嗨'], a: '你好呀！我是小闲 🤖 校闲小栈的智能助手。关于发布、识图、收藏、私信、求购、订单这些都可以问我～' },
        { k: ['谢谢', '感谢', 'thanks'], a: '不客气呀～有什么问题随时找我，祝你在校闲小栈里淘到好物！🎁' }
    ]
    for (const rule of rules) {
        if (rule.k.some(key => q.indexOf(key) >= 0)) return rule.a
    }
    return '我是小闲 🤖 校闲小栈的智能助手，主要帮你解答平台使用问题，比如：怎么发布闲置、AI 识图怎么用、怎么私信卖家、怎么收藏、求购和订单怎么看。你可以直接问我这些哦～'
}

/* ==================== AI 识图 ==================== */

/**
 * 压缩图片到适合 AI 识别的尺寸（长边 800px，JPEG 质量 0.7）
 * 手机原图动辄 3~5MB，base64 后更大，会让云函数 3s 超时 / 调用超限。
 * 压缩后通常 <200KB，识别又快又准。失败则退回原图。
 */
function compressForAI(filePath) {
    return new Promise(resolve => {
        // 兜底：离屏画布压缩失败时改用 wx.compressImage（兼容性不同的另一套 API）
        const fallback = () => {
            if (wx.compressImage) {
                wx.compressImage({
                    src: filePath,
                    quality: 60,
                    success: r => resolve(r.tempFilePath || filePath),
                    fail: () => resolve(filePath)
                })
            } else {
                resolve(filePath)
            }
        }
        wx.getImageInfo({
            src: filePath,
            success(info) {
                const maxSide = 800
                const scale = Math.min(1, maxSide / Math.max(info.width || 800, info.height || 800))
                const w = Math.max(1, Math.round((info.width || 800) * scale))
                const h = Math.max(1, Math.round((info.height || 800) * scale))
                try {
                    const canvas = wx.createOffscreenCanvas({ type: '2d', width: w, height: h })
                    const ctx = canvas.getContext('2d')
                    const img = canvas.createImage()
                    img.onload = () => {
                        try {
                            ctx.drawImage(img, 0, 0, w, h)
                            wx.canvasToTempFilePath({
                                canvas: canvas,
                                fileType: 'jpg',
                                quality: 0.7,
                                destWidth: w,
                                destHeight: h,
                                success: r => resolve(r.tempFilePath || filePath),
                                fail: fallback
                            })
                        } catch (e) { fallback() }
                    }
                    img.onerror = fallback
                    img.src = filePath
                } catch (e) {
                    fallback()
                }
            },
            fail: fallback
        })
    })
}

/**
 * 识图填充：图片先压缩 → 转 base64 → 云函数识别；失败返回空结果（不冒充已发布商品）
 * 返回 Promise<{ title, price, quality, category, desc, source }>
 * @param {string} filePath 本地图片临时路径
 */
function aiRecognize(filePath) {
    return new Promise(resolve => {
        if (!filePath) { resolve(localRecognize()); return }
        // 失败时只做基于路径关键词的推测，不再随机取商品库（避免冒用已发布商品）
        const localFallback = () => localRecognize(filePath)
        if (!cloudReady()) { resolve(localFallback()); return }

        // 第一步：压缩图片（关键！手机原图太大必然超时）
        compressForAI(filePath).then(smallPath => {
            // 第二步：压缩后的图片读成 base64
            wx.getFileSystemManager().readFile({
                filePath: smallPath,
                encoding: 'base64',
                success(fileRes) {
                    const b64 = fileRes.data || ''
                    if (!b64) { resolve(localFallback()); return }
                    // 第三步：调用云函数识别
                    wx.cloud.callFunction({
                        name: CLOUD_FN,
                        data: { action: 'recognize', imageBase64: b64 },
                        success(res) {
                            const r = (res && res.result) || {}
                            if (r.code === 200 && r.data) {
                                const parsed = parseRecognize(r.data)
                                if (parsed.title) {
                                    parsed.source = 'ai'
                                    parsed.imgUrl = filePath // 回填仍用原图，保证清晰
                                    resolve(parsed)
                                } else {
                                    resolve(localFallback())
                                }
                            } else {
                                resolve(localFallback())
                            }
                        },
                        fail() { resolve(localFallback()) }
                    })
                },
                fail() { resolve(localFallback()) }
            })
        })
    })
}

/** 解析后端返回的识别文本（兼容带引号 key） */
function parseRecognize(raw) {
    const s = String(raw)
    const pick = key => {
        const m = s.match(new RegExp('["\']?' + key + '["\']?\\s*:\\s*["\']([^"\']*?)["\']'))
        return m ? m[1] : ''
    }
    let quality = pick('quality')
    if (quality.indexOf('全新') >= 0) quality = '全新'
    else if (quality.indexOf('95') >= 0) quality = '95新'
    else if (quality.indexOf('9成') >= 0 || quality.indexOf('九成') >= 0) quality = '9成新'
    else if (quality.indexOf('8成') >= 0 || quality.indexOf('八成') >= 0) quality = '8成新'
    else if (quality.indexOf('7成') >= 0) quality = '7成新及以下'
    else quality = ''
    const title = pick('goodsName')
    const tags = pick('tags')
    // 后端 prompt 未要求返回 category，这里根据名称/标签推断，保证真 AI 也能自动选分类
    const catRules = [
        { c: '图书', k: ['书', '教材', '课本', '笔记', '考研', '资料'] },
        { c: '数码', k: ['手机', '壳', '键盘', '鼠标', '电脑', '耳机', '平板', '充电', '数码', '相机'] },
        { c: '家电', k: ['冰箱', '洗衣机', '台灯', '风扇', '吹风机', '电饭锅', '电器'] },
        { c: '服饰', k: ['衣', '鞋', '裤', '外套', '裙', '包', '服饰'] },
        { c: '运动', k: ['球', '拍', '自行车', '单车', '健身', '运动', '瑜伽'] },
        { c: '生活用品', k: ['杯', '盆', '收纳', '桌', '椅', '床', '生活'] }
    ]
    const hay = (title + ' ' + tags)
    let category = ''
    for (const r of catRules) {
        if (r.k.some(k => hay.indexOf(k) >= 0)) { category = r.c; break }
    }
    return {
        title,
        price: pick('suggestPrice'),
        quality: quality,
        category: category,
        tags: tags,
        desc: pick('description')
    }
}

/** 本地识图降级：只根据图片文件名关键词推测；识别不出就返回空，不再乱填已发布商品 */
function localRecognize(imgUrl) {
    const p = String(imgUrl || '')
    let title = '', category = '', price = '', desc = ''
    const hints = [
        { k: ['book', '教材', '书'], t: '二手教材', c: '图书', p: '30', d: '九成新教材，笔记少，适合在校同学。' },
        { k: ['keyboard', '键盘'], t: '机械键盘', c: '数码', p: '120', d: '机械键盘，手感好，无磕碰，正常使用痕迹。' },
        { k: ['bike', '自行车', '单车'], t: '山地自行车', c: '运动', p: '280', d: '校园代步自行车，车况良好，可小刀。' },
        { k: ['fridge', '冰箱'], t: '宿舍小冰箱', c: '家电', p: '150', d: '宿舍用小冰箱，制冷正常，搬离低价出。' },
        { k: ['racket', '球拍', '乒乓'], t: '乒乓球拍', c: '运动', p: '45', d: '专业训练球拍，双面反胶，带原厂包装。' }
    ]
    for (const h of hints) {
        if (h.k.some(key => p.toLowerCase().indexOf(key.toLowerCase()) >= 0)) {
            title = h.t; category = h.c; price = h.p; desc = h.d; break
        }
    }
    // 关键词没命中：返回空结果，交由页面提示「识别失败请手动填写」，不再冒用商品库里的已发布商品
    return {
        title, price, quality: '9成新', category, desc,
        tags: '', source: 'local', imgUrl: imgUrl || '', failed: !title
    }
}

module.exports = { aiChat, aiRecognize, checkBackend }
